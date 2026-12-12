// Compare actual built ER02 baseline and ER03 pages at five widths and two themes.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';
import { presentationPilots } from '../src/lib/article-presentation.mjs';
const output=resolve('qa-er03'); await mkdir(output,{recursive:true});
const base='/Galatonia/';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'};
async function serve(dir){
 const root=resolve(dir);
 const server=createServer(async(req,res)=>{
  try{const u=new URL(req.url,'http://localhost');if(!u.pathname.startsWith(base))return res.writeHead(404).end();
   let file=resolve(root,decodeURIComponent(u.pathname.slice(base.length)));
   if(file!==root&&!file.startsWith(root+sep))return res.writeHead(403).end();
   if((await stat(file)).isDirectory())file=resolve(file,'index.html');
   res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(await readFile(file));
  }catch{res.writeHead(404).end();}
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 return {server,origin:'http://127.0.0.1:'+server.address().port};
}
const baseline=await serve(process.argv[2]);const candidate=await serve('dist');
const browser=await chromium.launch({headless:true});
const rows=[];
const widths=[{width:1440,height:1000},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:320,height:720}];
const state=page=>page.evaluate(()=>{
 const norm=s=>(s||'').replace(/\s+/g,' ').trim();
 const q=s=>document.querySelector(s);
 const prose=q('.prose'), lead=q('.article-lead');
 const hrefs=s=>[...document.querySelectorAll(s)].map(a=>a.getAttribute('href')).sort();
 const box=n=>n?.getBoundingClientRect();
 return {mode:q('.article-layout')?.dataset.leadMode||'baseline',lead:norm(lead.textContent),
  opening:norm(q('.article-opening')?.textContent),firstParagraph:norm(prose.querySelector(':scope > p:first-child')?.textContent),
  prose:norm(prose.textContent),headings:[...prose.querySelectorAll('h2,h3,h4,h5,h6')].map(n=>[n.id,n.textContent]),
  facts:[...document.querySelectorAll('.article-side dl div')].map(n=>norm(n.textContent)),
  tables:[...prose.querySelectorAll('table')].map(n=>norm(n.textContent)),
  related:hrefs('[aria-labelledby="related-heading"] a'),toc:hrefs('.article-contents a'),
  originalOpeningHidden:prose.querySelector(':scope > p:first-child')?getComputedStyle(prose.querySelector(':scope > p:first-child')).display==='none':false,
  width:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,viewport:innerWidth,theme:document.documentElement.dataset.theme||'default',
  leadVisible:!!lead.getClientRects().length,mainLeft:box(q('main')).left,mainRight:box(q('main')).right,
  h1:document.querySelectorAll('h1').length};
});
try{
 // No-JavaScript semantic comparison: identical original body, facts, tables,
 // headings, TOC and relationship destinations; both versions render their lead.
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:widths[0]});
 for(const id of presentationPilots){
  const a=await nojs.newPage(),b=await nojs.newPage();
  await a.goto(baseline.origin+base+'articles/'+id+'/');await b.goto(candidate.origin+base+'articles/'+id+'/');
  const x=await state(a),y=await state(b);
  for(const key of ['prose','headings','facts','tables','related','toc'])assert.deepEqual(y[key],x[key],id+' '+key+' changed');
  assert.ok(y.leadVisible&&y.lead.includes(x.lead),id+' summary lost');
  if(y.mode!=='summary'){assert.equal(y.opening,x.firstParagraph,id+' opening changed');assert.ok(y.originalOpeningHidden,id+' duplicate opening visible');}
  else assert.equal(y.originalOpeningHidden,false,id+' original paragraph hidden');
  await a.close();await b.close();
 }
 await nojs.close();
 for(const viewport of widths)for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport,colorScheme:theme,deviceScaleFactor:1});
  await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const id of presentationPilots)for(const [version,site] of [['before',baseline],['after',candidate]]){
   errors.length=0;const response=await page.goto(site.origin+base+'articles/'+id+'/');assert.equal(response.status(),200);
   await page.locator('.article-layout[data-references-ready="true"]').waitFor();
   await page.evaluate(()=>document.fonts.ready);
   const s=await state(page);
   assert.equal(s.theme,theme);assert.equal(s.h1,1);assert.ok(s.leadVisible);
   assert.ok(s.width<=viewport.width+2&&s.bodyWidth<=viewport.width+2,id+' horizontal overflow '+viewport.width);
   assert.ok(s.mainLeft>=0&&s.mainRight<=viewport.width+1,id+' sheet outside viewport');
   assert.deepEqual(errors,[],id+' browser errors');
   const file=version+'-'+viewport.width+'-'+theme+'-'+id+'.png';
   await page.screenshot({path:resolve(output,file),animations:'disabled'});
   rows.push({id,version,viewport:viewport.width,theme,mode:s.mode,file});
  }
  await context.close();
 }
 await writeFile(resolve(output,'manifest.json'),JSON.stringify({pilotCount:presentationPilots.length,viewportCount:5,themeCount:2,screenshotCount:rows.length,semanticChecks:'passed',rows},null,2));
 console.log('ER03 visual pilots: '+JSON.stringify({articles:presentationPilots.length,screenshots:rows.length,viewports:5,themes:2,noJavaScriptSemanticComparison:'passed'}));

 // Phase VII: capture individually edited cohort pages in both reading themes
 // at desktop and mobile widths. The original comparative pilot checks above
 // remain mandatory and unchanged.
 const progress=JSON.parse(await readFile(resolve('sources/editorial/phase-7-progress.json'),'utf8'));
 const inventory=JSON.parse(await readFile(resolve('sources/editorial/phase-7-inventory.json'),'utf8'));
 const pending=inventory.articles.filter(a=>a.reviewStatus==='edited-awaiting-rendered-review-and-ci');
 const cohortRows=[];
 for(const viewport of [widths[0],widths[3]])for(const theme of ['light','dark']){
   const context=await browser.newContext({viewport,colorScheme:theme,deviceScaleFactor:1});
   await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
   const page=await context.newPage();
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   for(const article of pending){
     errors.length=0;
     const id=article.id,response=await page.goto(candidate.origin+base+'articles/'+id+'/');
     assert.equal(response.status(),200);
     await page.locator('.article-layout[data-references-ready="true"]').waitFor();
     await page.evaluate(()=>document.fonts.ready);
     const s=await state(page);
     assert.equal(s.h1,1);assert.equal(s.theme,theme);assert.ok(s.leadVisible);
     assert.ok(s.width<=viewport.width+2&&s.bodyWidth<=viewport.width+2,id+' cohort overflow '+viewport.width);
     assert.ok(s.mainLeft>=0&&s.mainRight<=viewport.width+1,id+' cohort sheet outside viewport');
     assert.deepEqual(errors,[],id+' cohort browser errors');
     const file='cohort-'+viewport.width+'-'+theme+'-'+id+'.png';
     await page.screenshot({path:resolve(output,file),animations:'disabled'});
     // Capture the expanded reading surface too, including sections and tables.
     await page.locator('details.article-section,details.article-long-table,details.article-facts-more').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
     const fullFile='cohort-expanded-'+viewport.width+'-'+theme+'-'+id+'.png';
     await page.screenshot({path:resolve(output,fullFile),animations:'disabled',fullPage:true});
     cohortRows.push({id,viewport:viewport.width,theme,file,fullFile,headings:s.headings.length,tables:s.tables.length});
   }
   await context.close();
 }
 assert.equal(cohortRows.length,pending.length*4);
 await writeFile(resolve(output,'cohort-manifest.json'),JSON.stringify({articleCount:pending.length,screenshotCount:cohortRows.length*2,rows:cohortRows,phase:progress.phase},null,2));
 console.log('Phase VII cohort visual evidence: '+JSON.stringify({articleCount:pending.length,screenshotCount:cohortRows.length*2}));
}finally{await browser.close();await Promise.all([baseline,candidate].map(x=>new Promise(ok=>x.server.close(ok))));}
