// ER11.4: additive navigation tests. No source markup or native destinations changed.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const routes=['archon-armed-forces','archonian-manufacturing-enterprises','fa-97-pattern-landship'];
const viewports=[{width:320,height:720},{width:390,height:844},{width:768,height:1024},{width:1440,height:1000}];
// Supplementary artwork links are validated separately against the exact frozen and restored roster.
// Compare every original link in order regardless of the artwork's progressive relocation.
const semantic=page=>page.locator('.article-layout').evaluate(article=>({
  headings:Array.from(article.querySelectorAll('.prose h2,.prose h3,.prose h4,.prose h5,.prose h6'),n=>[n.tagName,n.id,n.textContent]),
  contents:Array.from(article.querySelectorAll('.article-contents a'),n=>[n.textContent,n.getAttribute('href')]),
  bodyLinks:Array.from([...article.querySelectorAll('.article-body a')].filter(n=>!n.closest('figure.contextual-artwork[data-artwork-id]')),n=>[n.textContent,n.getAttribute('href')])
}));
export async function checkER11Navigation(browser,origin,base) {
  const directory=resolve('qa-reading','er11-navigation');
  await mkdir(directory,{recursive:true});
  const baseline=new Map();
  const plain=await browser.newContext({javaScriptEnabled:false,viewport:viewports[0]});
  try {
    const page=await plain.newPage();
    for(const id of routes) {
      assert.equal((await page.goto(origin+base+'articles/'+id+'/')).status(),200);
      const data=await semantic(page);
      assert.ok(data.headings.length&&data.contents.length,id+' original destinations');
      baseline.set(id,data);
      const nav=page.locator('.article-contents');
      if(!await nav.locator('details').evaluate(n=>n.open)) await nav.locator('summary').click();
      const link=nav.locator('a').first(),href=await link.getAttribute('href');
      await link.click();
      assert.equal(new URL(page.url()).hash,href,id+' native no-JS anchor');
      assert.ok(await page.locator('.prose [id]').evaluateAll((nodes,id)=>nodes.some(n=>n.id===id),decodeURIComponent(href.slice(1))));
      assert.equal(await page.locator('.article-contents-jump,.article-contents-return').count(),0);
    }
  } finally {await plain.close();}
  const results=[];
  for(const viewport of viewports) for(const theme of ['light','dark']) {
    const context=await browser.newContext({viewport,colorScheme:theme,deviceScaleFactor:1});
    await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
    try {
      const page=await context.newPage();
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      for(const id of routes) {
        const prefix=viewport.width+'-'+theme+'-'+id;errors.length=0;
        assert.equal((await page.goto(origin+base+'articles/'+id+'/')).status(),200);
        const nav=page.locator('.article-contents[data-navigation-ready="true"]');
        await nav.waitFor();
        await page.locator('.article-layout[data-references-ready="true"]').waitFor();
        await page.evaluate(()=>document.fonts.ready);
        assert.deepEqual(await semantic(page),baseline.get(id),prefix+' all original headings and destinations');
        const panels=page.locator('.prose details.article-section');
        const jump=page.getByRole('button',{name:'Return to article contents',exact:true});
        assert.equal(await jump.count(),1,prefix+' single article-end return');
        assert.equal(await page.locator('.article-contents-return').count(),await panels.count(),prefix+' one in-flow return per major section');
        const controls=await page.locator('.article-contents-jump,.article-contents-return').evaluateAll(nodes=>nodes.map(n=>({position:getComputedStyle(n).position,ignored:n.getAttribute('data-pagefind-ignore')})));
        assert.ok(controls.every(n=>n.position==='static'&&n.ignored==='all'),prefix+' no overlay or indexed navigation chrome');
        const details=nav.locator('details'),summary=nav.locator('summary');
        if(!await details.evaluate(n=>n.open)) await summary.click();
        const link=nav.locator('a').first(),href=await link.getAttribute('href'),targetId=decodeURIComponent(href.slice(1));
        await link.focus();await page.keyboard.press('Enter');
        await page.waitForFunction(targetId=>document.activeElement?.id===targetId,targetId);
        assert.equal(new URL(page.url()).hash,href,prefix+' original fragment');
        if(viewport.width<900) assert.equal(await details.evaluate(n=>n.open),false,prefix+' compact contents close after navigation');
        const panel=panels.first();
        assert.ok(await panel.evaluate(n=>n.open),prefix+' section opened');
        const back=panel.getByRole('button',{name:'Back to contents',exact:true});
        const placement=await back.evaluate(n=>{
          const r=n.getBoundingClientRect(),body=n.previousElementSibling.getBoundingClientRect();
          return {top:r.top,bodyBottom:body.bottom,left:r.left,right:r.right,height:r.height};
        });
        assert.ok(placement.top>=placement.bodyBottom-1&&placement.height>=44&&placement.left>=-1&&placement.right<=viewport.width+1,prefix+' return follows section without obscuring content');
        await back.scrollIntoViewIfNeeded();
        await page.screenshot({path:resolve(directory,prefix+'-section-return.png'),animations:'disabled'});
        await back.focus();await page.keyboard.press('Enter');
        assert.ok(await details.evaluate(n=>n.open),prefix+' return expands contents');
        assert.ok(await summary.evaluate(n=>n===document.activeElement),prefix+' return restores summary focus');
        await page.screenshot({path:resolve(directory,prefix+'-contents.png'),animations:'disabled'});
        await jump.click();
        assert.ok(await summary.evaluate(n=>n===document.activeElement),prefix+' article-end return focus');
        assert.ok(await nav.locator('a[aria-current="location"]').count()<=1,prefix+' single active contents link');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2&&document.body.scrollWidth<=innerWidth+2),prefix+' no page overflow');
        assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),theme);
        assert.deepEqual(errors,[],prefix+' browser errors');
        results.push({id,viewport,theme,semanticMatch:true,position:'static',inlineReturns:controls.length-1,keyboardReturn:true,originalFragment:href,placement});
      }
    } finally {await context.close();}
  }
  await writeFile(resolve(directory,'report.json'),JSON.stringify({results,semanticChecks:'passed'},null,2)+'\n');
  console.log('ER11.4: 24 navigation configurations; native destinations, keyboard focus and non-overlay return controls passed.');
}
