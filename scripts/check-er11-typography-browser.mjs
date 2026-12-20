// ER11.2: additive reading-rhythm, hierarchy and source-order regression tests.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const routes = ['archon-sphere','age-of-catastrophe','aux-computer'];
const viewports = [{width:320,height:720},{width:390,height:844},{width:768,height:1024},{width:1440,height:1000}];
import { artworkByArticle } from '../src/lib/em06-public-artwork.mjs';
import { visualCaption } from '../src/lib/visual-captions.mjs';
const semantic = async (page,id) => {
 const expected=(artworkByArticle[id]??[]).map(f=>({id:f.id,target:f.target,caption:visualCaption('/Galatonia/em06/'+f.derivatives[0].path.split('/').at(-1),f.caption),alt:f.alt,large:'/Galatonia/em06/'+f.derivatives[1].path.split('/').at(-1)}));
 const actual=await page.locator('.article-body .prose figure.contextual-artwork[data-artwork-id]').evaluateAll(nodes=>nodes.map(f=>({
  id:f.dataset.artworkId,target:f.dataset.artworkTarget,caption:f.querySelector('figcaption')?.childNodes[0]?.textContent?.trim(),alt:f.querySelector('img')?.alt,large:f.querySelector(':scope > a')?.getAttribute('href'),
  nestedOriginalContent:!!f.querySelector('p,h1,h2,h3,h4,h5,h6,table'),links:[...f.querySelectorAll('a')].map(a=>a.getAttribute('href'))
 })));
 if(await page.locator('.article-layout[data-artwork-ready="true"]').count()){
  assert.deepEqual(actual.map(({nestedOriginalContent,links,...f})=>f).sort((x,y)=>x.id.localeCompare(y.id)),expected.sort((x,y)=>x.id.localeCompare(y.id)),id+' exact supplemental figure roster');
  for(const f of actual){
   assert.equal(f.nestedOriginalContent,false,id+' no original content inside supplement');
   assert.deepEqual(f.links,[f.large,'#'+f.target],id+' exact additional figure links');
  }
 }else assert.deepEqual(actual,[],id+' no supplemental figures in original prose without enhancement');
 return page.locator('.article-body .prose').evaluate((original,approvedIds) => {
  // EM05 preserves source semantics independently of its supplemental references.
  const prose=original.cloneNode(true);
  if(original.closest('[data-national-profile="archon-sphere"]'))prose.querySelectorAll('.national-exhibit[data-exhibit-id]').forEach(n=>n.remove());
  // Only independently verified EM06 figures are outside the original semantic comparison.
  for(const f of prose.querySelectorAll('figure.contextual-artwork[data-artwork-id]'))if(approvedIds.includes(f.dataset.artworkId))f.remove();
  return ({
  paragraphs: Array.from(prose.querySelectorAll('p:not(.article-table-hint)'), n=>n.textContent),
  headings: Array.from(prose.querySelectorAll('h2,h3,h4,h5,h6'), n=>[n.tagName,n.id,n.textContent]),
  tables: Array.from(prose.querySelectorAll('table'), n=>n.textContent),
  links: Array.from(prose.querySelectorAll('a'), n=>[n.textContent,n.getAttribute('href')]),
});},expected.map(f=>f.id));
};
export async function checkER11Typography(browser,origin,base) {
  const dir = resolve('qa-reading','er11-typography');
  await mkdir(dir,{recursive:true});
  const baseline = new Map();
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:viewports[3]});
  try {
    const page=await nojs.newPage();
    for(const id of routes) {
      assert.equal((await page.goto(origin+base+'articles/'+id+'/')).status(),200);
      const original=await semantic(page,id);
      assert.ok(original.paragraphs.length>0&&original.headings.length>0,id+' no-JS content');
      baseline.set(id,original);
    }
  } finally { await nojs.close(); }
  const results=[];
  for(const viewport of viewports) for(const theme of ['light','dark']) {
    const context=await browser.newContext({viewport,deviceScaleFactor:1,colorScheme:theme});
    await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
    try {
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      for(const id of routes) {
        errors.length=0;
        const prefix=viewport.width+'-'+theme+'-'+id;
        assert.equal((await page.goto(origin+base+'articles/'+id+'/')).status(),200);
        await page.locator('.article-layout[data-references-ready="true"]').waitFor();
        await page.evaluate(()=>document.fonts.ready);
        await page.locator('details.article-section,details.article-long-table').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
        assert.deepEqual(await semantic(page,id),baseline.get(id),prefix+' original paragraphs, headings, links and tables retained');
        const metrics=await page.evaluate(()=>{
          const prose=document.querySelector('.article-body .prose'),ps=getComputedStyle(prose);
          const paragraphs=Array.from(prose.querySelectorAll(':scope > p:not(.article-hatnote):not(.article-table-hint), .article-section-content > p:not(.article-hatnote):not(.article-table-hint)')).filter(n=>n.getClientRects().length);
          const headings=Array.from(prose.querySelectorAll('h2,h3,h4')).filter(n=>n.getClientRects().length);
          const lead=document.querySelector('.article-lead'),ls=getComputedStyle(lead);
          return {
            theme:document.documentElement.dataset.theme,
            font:parseFloat(ps.fontSize),line:parseFloat(ps.lineHeight),leadRatio:parseFloat(ls.lineHeight)/parseFloat(ls.fontSize),
            width:innerWidth,docWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,
            paragraphs:paragraphs.map(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect();return {width:r.width,max:parseFloat(s.maxInlineSize),font:parseFloat(s.fontSize),marginStart:parseFloat(s.marginBlockStart),marginEnd:parseFloat(s.marginBlockEnd)};}),
            headings:headings.map(n=>{const s=getComputedStyle(n);return {tag:n.tagName,size:parseFloat(s.fontSize),weight:parseInt(s.fontWeight),ratio:parseFloat(s.lineHeight)/parseFloat(s.fontSize)};}),
          };
        });
        assert.equal(metrics.theme,theme);
        assert.ok(metrics.font>=17&&metrics.line/metrics.font>=1.69,prefix+' readable body rhythm');
        assert.ok(metrics.leadRatio>=1.64,prefix+' lead rhythm');
        assert.ok(metrics.docWidth<=metrics.width+2&&metrics.bodyWidth<=metrics.width+2,prefix+' no horizontal page overflow');
        assert.ok(metrics.paragraphs.length>0,prefix+' visible reading content');
        for(const p of metrics.paragraphs) {
          assert.ok(Number.isFinite(p.max)&&p.width<=p.max+1,prefix+' paragraph measure');
          assert.ok(p.font>=17,prefix+' paragraph font');
        }
        assert.ok(metrics.paragraphs.some(p=>p.marginStart>=p.font*.9||p.marginEnd>=p.font*.9),prefix+' paragraph separation');
        assert.ok(metrics.headings.length>0,prefix+' visible heading hierarchy');
        assert.ok(metrics.headings.every(h=>h.weight>=600&&h.ratio>=1.25),prefix+' heading hierarchy');
        const levels=Object.fromEntries(metrics.headings.map(h=>[h.tag,h.size]));
        if(levels.H2&&levels.H3) assert.ok(levels.H2>levels.H3,prefix+' H2/H3 scale');
        if(levels.H3&&levels.H4) assert.ok(levels.H3>levels.H4,prefix+' H3/H4 scale');
        await page.screenshot({path:resolve(dir,prefix+'-opening.png'),animations:'disabled'});
        const paragraph=page.locator('.article-section-content > p:not(.article-hatnote):not(.article-table-hint)').filter({visible:true}).first();
        if(await paragraph.count()) {
          await paragraph.scrollIntoViewIfNeeded();
          await page.screenshot({path:resolve(dir,prefix+'-body.png'),animations:'disabled'});
        }
        assert.deepEqual(errors,[],prefix+' browser errors');
        results.push({id,viewport,theme,metrics,semanticMatch:true});
      }
    } finally { await context.close(); }
  }
  await writeFile(resolve(dir,'report.json'),JSON.stringify({results,semanticChecks:'passed'},null,2)+'\n');
  console.log('ER11.2: 24 typography configurations and no-JavaScript semantic comparisons passed.');
}
