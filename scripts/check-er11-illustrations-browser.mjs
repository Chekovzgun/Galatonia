// ER11.3: additive checks of original assets, captions, attribution and fact panels.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { artworkByArticle } from '../src/lib/em06-public-artwork.mjs';
import { visualCaption } from '../src/lib/visual-captions.mjs';

const routes=['archon-armed-forces','lorraine-voltrune','fa-97-pattern-landship'];
const viewports=[{width:320,height:720},{width:390,height:844},{width:768,height:1024},{width:1440,height:1000}];
const semantic=async(page,id,enhanced)=>{
  // CI #452: validate approved EM06 supplements independently, then preserve the exact original-figure comparison.
  const expected=(artworkByArticle[id]??[]).map(f=>({id:f.id,target:f.target,caption:visualCaption('/Galatonia/em06/'+f.derivatives[0].path.split('/').at(-1),f.caption),alt:f.alt,small:'/Galatonia/em06/'+f.derivatives[0].path.split('/').at(-1),large:'/Galatonia/em06/'+f.derivatives[1].path.split('/').at(-1),width:String(f.derivatives[1].width),height:String(f.derivatives[1].height)}));
  const actual=await page.locator('.article-layout figure.contextual-artwork').evaluateAll(nodes=>nodes.map(f=>({id:f.dataset.artworkId,target:f.dataset.artworkTarget,caption:f.querySelector('figcaption')?.childNodes[0]?.textContent?.trim(),alt:f.querySelector('img')?.getAttribute('alt'),small:f.querySelector('img')?.getAttribute('src'),large:f.querySelector(':scope > a')?.getAttribute('href'),width:f.querySelector('img')?.getAttribute('width'),height:f.querySelector('img')?.getAttribute('height'),links:[...f.querySelectorAll('a')].map(a=>a.getAttribute('href')),nestedOriginalContent:!!f.querySelector('p,h1,h2,h3,h4,h5,h6,table,blockquote,figure'),imageCount:f.querySelectorAll('img').length,captionCount:f.querySelectorAll('figcaption').length,inFallback:!!f.closest('.contextual-artwork-collection'),inProse:!!f.closest('.article-body .prose')})));
  if(enhanced&&expected.length)await page.locator('.article-layout[data-artwork-ready="true"]').waitFor();
  {
    assert.deepEqual(actual.map(({links,nestedOriginalContent,imageCount,captionCount,inFallback,inProse,...f})=>f).sort((x,y)=>x.id.localeCompare(y.id)),expected.sort((x,y)=>x.id.localeCompare(y.id)),id+' exact supplementary illustration roster and semantics');
    for(const f of actual){
      assert.deepEqual(f.links,[f.large,'#'+f.target],id+' exact supplementary links');
      assert.equal(f.nestedOriginalContent,false,id+' no original content inside supplementary figure');
      assert.equal(f.imageCount,1);assert.equal(f.captionCount,1);
      assert.equal(f.inFallback,!enhanced,id+' exact supplemental fallback location');
      assert.equal(f.inProse,enhanced,id+' exact supplemental prose placement');
    }
  }
  return page.locator('.article-layout').evaluate((article,approvedIds)=>({
  facts:Array.from(article.querySelectorAll('.article-side dl > div'),row=>[row.querySelector('dt').textContent,row.querySelector('dd').textContent]),
  figures:Array.from([...article.querySelectorAll('.article-side figure,.prose figure')].filter(f=>!(f.matches('figure.contextual-artwork[data-artwork-id]')&&approvedIds.includes(f.dataset.artworkId))),figure=>({
    id:figure.id,kind:figure.className,
    images:Array.from(figure.querySelectorAll('img'),img=>[img.getAttribute('src'),img.getAttribute('alt'),img.getAttribute('width'),img.getAttribute('height')]),
    captions:Array.from(figure.querySelectorAll('figcaption'),caption=>[caption.textContent,Array.from(caption.querySelectorAll('a'),a=>[a.textContent,a.getAttribute('href')])]),
    quotation:figure.querySelector('blockquote')?.textContent??null
  }))
}),expected.map(f=>f.id));
};
export async function checkER11Illustrations(browser,origin,base) {
  const directory=resolve('qa-reading','er11-illustrations');
  await mkdir(directory,{recursive:true});
  const baseline=new Map();
  const plain=await browser.newContext({javaScriptEnabled:false,viewport:viewports[0]});
  try {
    const page=await plain.newPage();
    for(const id of routes) {
      assert.equal((await page.goto(origin+base+'articles/'+id+'/')).status(),200);
      const data=await semantic(page,id,false);
      assert.ok(data.facts.length>6,id+' original fact panel');
      baseline.set(id,data);
    }
    assert.ok(baseline.get('archon-armed-forces').figures.some(f=>f.id==='figure-archon-national-defence'&&f.images.length&&f.captions.length),'original diagram and caption');
    assert.ok(baseline.get('lorraine-voltrune').figures.some(f=>f.quotation&&f.captions.length),'original attributed quotation');
  } finally {await plain.close();}
  const results=[];
  for(const viewport of viewports) for(const theme of ['light','dark']) {
    const context=await browser.newContext({viewport,colorScheme:theme,deviceScaleFactor:1});
    await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
    try {
      const page=await context.newPage();
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      for(const id of routes) {
        const prefix=viewport.width+'-'+theme+'-'+id;
        errors.length=0;
        assert.equal((await page.goto(origin+base+'articles/'+id+'/')).status(),200);
        await page.locator('.article-layout[data-references-ready="true"]').waitFor();
        await page.evaluate(()=>document.fonts.ready);
        assert.deepEqual(await semantic(page,id,true),baseline.get(id),prefix+' exact fact order, image sources, alt text, captions and attribution');
        const disclosure=page.locator('.article-facts-more');
        assert.equal(await disclosure.count(),1);
        assert.equal(await disclosure.evaluate(n=>n.open),viewport.width>=900,prefix+' default fact disclosure');
        if(viewport.width<900) {
          await disclosure.locator('summary').click();
          assert.ok(await disclosure.evaluate(n=>n.open),prefix+' additional facts reachable');
        }
        const aside=page.locator('.article-side');
        const facts=await aside.evaluate(node=>{
          const rect=n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
          return {box:rect(node),rows:Array.from(node.querySelectorAll('dl > div'),row=>{
            const dt=row.querySelector('dt'),dd=row.querySelector('dd'),a=getComputedStyle(dt),b=getComputedStyle(dd);
            return {row:rect(row),dt:rect(dt),dd:rect(dd),labelSize:parseFloat(a.fontSize),valueSize:parseFloat(b.fontSize),labelLine:parseFloat(a.lineHeight)/parseFloat(a.fontSize),valueLine:parseFloat(b.lineHeight)/parseFloat(b.fontSize),visible:dt.getClientRects().length>0&&dd.getClientRects().length>0};
          })};
        });
        assert.equal(facts.rows.length,baseline.get(id).facts.length);
        assert.ok(facts.box.left>=-1&&facts.box.right<=viewport.width+1,prefix+' fact panel contained');
        for(const row of facts.rows) {
          assert.ok(row.visible&&row.dt.width>0&&row.dd.width>0,prefix+' visible fact');
          assert.ok(row.dt.left>=row.row.left-1&&row.dt.right<=row.row.right+1&&row.dd.left>=row.row.left-1&&row.dd.right<=row.row.right+1,prefix+' both fact fields contained');
          if(viewport.width<=360) assert.ok(row.dt.bottom<=row.dd.top+1,prefix+' stacked fact fields do not overlap');
          else assert.ok(row.dt.right<=row.dd.left+1,prefix+' side-by-side fact fields do not overlap');
          assert.ok(row.labelSize>=14&&row.valueSize>=14&&row.labelLine>=1.45&&row.valueLine>=1.45,prefix+' readable facts');
        }
        await aside.screenshot({path:resolve(directory,prefix+'-facts.png'),animations:'disabled'});
        await page.locator('details.article-section,details.article-long-table').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
        const figures=page.locator('.article-side figure,.prose figure.article-illustration,.prose figure.historical-quotation');
        const figureMetrics=[];
        for(let i=0;i<await figures.count();i++) {
          const figure=figures.nth(i);
          await figure.scrollIntoViewIfNeeded();
          for(const image of await figure.locator('img').all()) {
            await image.evaluate(img=>img.decode());
          }
          const m=await figure.evaluate(node=>{
            const f=node.getBoundingClientRect(),c=node.querySelector('figcaption'),cr=c?.getBoundingClientRect(),s=c&&getComputedStyle(c);
            return {id:node.id,kind:node.className,left:f.left,right:f.right,width:f.width,caption:cr?{left:cr.left,right:cr.right,top:cr.top,height:cr.height,font:parseFloat(s.fontSize),ratio:parseFloat(s.lineHeight)/parseFloat(s.fontSize)}:null,
              images:Array.from(node.querySelectorAll('img'),img=>{const r=img.getBoundingClientRect();return {left:r.left,right:r.right,bottom:r.bottom,width:r.width,height:r.height,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight};})};
          });
          assert.ok(m.left>=-1&&m.right<=viewport.width+1&&m.width>0,prefix+' figure contained');
          assert.ok(m.caption&&m.caption.height>0&&m.caption.left>=m.left-1&&m.caption.right<=m.right+1,prefix+' caption contained');
          assert.ok(m.caption.font>=14&&m.caption.ratio>=1.45,prefix+' readable caption');
          for(const img of m.images) {
            assert.ok(img.naturalWidth>0&&img.naturalHeight>0&&img.width>0&&img.height>0,prefix+' original image loaded');
            assert.ok(img.left>=m.left-1&&img.right<=m.right+1&&img.bottom<=m.caption.top+1,prefix+' image and caption do not overlap');
            assert.ok(Math.abs(img.height-img.width*img.naturalHeight/img.naturalWidth)<=2,prefix+' intrinsic aspect ratio preserved');
          }
          await figure.screenshot({path:resolve(directory,prefix+'-figure-'+i+'.png'),animations:'disabled'});
          figureMetrics.push(m);
        }
        assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),theme);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2&&document.body.scrollWidth<=innerWidth+2),prefix+' no page overflow');
        assert.deepEqual(errors,[],prefix+' browser errors');
        results.push({id,viewport,theme,facts,figures:figureMetrics,semanticMatch:true});
      }
    } finally {await context.close();}
  }
  await writeFile(resolve(directory,'report.json'),JSON.stringify({results,semanticChecks:'passed'},null,2)+'\n');
  console.log('ER11.3: 24 illustration and fact-panel configurations; original assets, captions, quotations, fact order and responsive containment preserved.');
}
