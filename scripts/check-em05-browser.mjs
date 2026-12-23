import { exhibitReferencePresentation as presentation } from '../src/lib/archon-reference-presentation.mjs';
import { nationalExhibits } from '../src/lib/national-exhibits.mjs';
import {verifyAndRestoreStageBParagraphs} from './archon-flagship-stage-b-render.mjs';
// EM05 adds independent rendered checks and screenshots, without replacing ER03.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
const root=resolve('dist'),output=resolve('qa-em05'),base='/Galatonia/';
await mkdir(output,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(base))return res.writeHead(404).end();
  let file=resolve(root,decodeURIComponent(url.pathname.slice(base.length)));
  if(file!==root&&!file.startsWith(root+sep))return res.writeHead(403).end();
  if((await stat(file)).isDirectory())file=resolve(file,'index.html');
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
// Validate the one author-approved AS07.1 flagship insertion independently of the frozen EM07 corpus.
const as07Record=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as07-1-foreign-policy.json'),'utf8'));
const as07Flagship=as07Record.edits.find(e=>e.id==='archon-sphere');
assert.equal(as07Flagship.changes.length,1);
const as07Edit=as07Flagship.changes[0];
assert.equal(as07Edit.before,'## International relations\n');
assert.ok(as07Edit.after.startsWith(as07Edit.before));
const as07Paragraph=as07Edit.after.slice(as07Edit.before.length).trim();
assert.ok(as07Paragraph&&!as07Paragraph.includes('\n'),'one authorised paragraph');
const as07Links=[...as07Paragraph.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
assert.deepEqual(as07Links.map(l=>l[1]).sort(),as07Flagship.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
const as07Text=as07Paragraph.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
// Astro's Markdown smart punctuation can render the single source apostrophe as U+2019.
// Accept only that exact typographic substitution at the start of the approved paragraph;
// do not normalise historical paragraphs or any other character, wording or link.
assert.ok(as07Text.startsWith("The Sphere's foreign policy "));
const approvedRenderedText=as07Text.replace("The Sphere's foreign policy ","The Sphere’s foreign policy ");
const isAs07Text=text=>text===as07Text||text===approvedRenderedText;
const secondRecord=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as07-2-algonian-relations.json'),'utf8'));
const secondFlagship=secondRecord.edits.find(e=>e.id==='archon-sphere');
assert.equal(secondFlagship.changes.length,1);
const secondEdit=secondFlagship.changes[0];
assert.equal(secondEdit.before,'### Algonian Tri-City Kingdom\n');
assert.ok(secondEdit.after.startsWith(secondEdit.before));
const secondParagraph=secondEdit.after.slice(secondEdit.before.length).trim();
assert.ok(secondParagraph&&!secondParagraph.includes('\n'));
const secondLinks=[...secondParagraph.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
assert.deepEqual(secondLinks.map(l=>l[1]).sort(),secondFlagship.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
const secondText=secondParagraph.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
const thirdRecord=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as07-3-loretician-rivalry.json'),'utf8'));
const thirdFlagship=thirdRecord.edits.find(e=>e.id==='archon-sphere');
assert.equal(thirdFlagship.changes.length,1);
const thirdEdit=thirdFlagship.changes[0];
assert.equal(thirdEdit.before,'### Loretician Empire\n');
assert.ok(thirdEdit.after.startsWith(thirdEdit.before));
const thirdParagraph=thirdEdit.after.slice(thirdEdit.before.length).trim();
assert.ok(thirdParagraph&&!thirdParagraph.includes('\n'));
const thirdLinks=[...thirdParagraph.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
assert.deepEqual(thirdLinks.map(l=>l[1]).sort(),thirdFlagship.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
const thirdText=thirdParagraph.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
const fourthRecord=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as07-4-first-loretician-archon-war.json'),'utf8'));
const fourthFlagship=fourthRecord.edits.find(e=>e.id==='archon-sphere');
assert.equal(fourthFlagship.changes.length,1);
const fourthEdit=fourthFlagship.changes[0];
assert.equal(fourthEdit.before,'### First Loretician–Archon War\n');
assert.ok(fourthEdit.after.startsWith(fourthEdit.before));
const fourthParagraph=fourthEdit.after.slice(fourthEdit.before.length).trim();
assert.ok(fourthParagraph&&!fourthParagraph.includes('\n'));
const fourthLinks=[...fourthParagraph.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
assert.deepEqual(fourthLinks.map(l=>l[1]).sort(),fourthFlagship.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
const fourthText=fourthParagraph.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
const fifthRecord=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as07-5-second-loretician-archon-war.json'),'utf8'));
const fifthFlagship=fifthRecord.edits.find(e=>e.id==='archon-sphere');
assert.equal(fifthFlagship.changes.length,1);
const fifthEdit=fifthFlagship.changes[0];
assert.equal(fifthEdit.before,'### Second Loretician–Archon War\n');
assert.ok(fifthEdit.after.startsWith(fifthEdit.before));
const fifthParagraph=fifthEdit.after.slice(fifthEdit.before.length).trim();
assert.ok(fifthParagraph&&!fifthParagraph.includes('\n'));
const fifthLinks=[...fifthParagraph.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
assert.deepEqual(fifthLinks.map(l=>l[1]).sort(),fifthFlagship.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
const fifthText=fifthParagraph.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
const sixthRecord=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as07-6-misan-gnomish-dwarven-relations.json'),'utf8'));
const sixthFlagship=sixthRecord.edits.find(e=>e.id==='archon-sphere');
assert.equal(sixthFlagship.changes.length,1);
const sixthEdit=sixthFlagship.changes[0];
assert.equal(sixthEdit.before,'## International relations\n');
assert.ok(sixthEdit.after.startsWith(sixthEdit.before));
const sixthParagraph=sixthEdit.after.slice(sixthEdit.before.length).trim();
assert.ok(sixthParagraph&&!sixthParagraph.includes('\n'));
const sixthLinks=[...sixthParagraph.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
assert.deepEqual(sixthLinks.map(l=>l[1]).sort(),sixthFlagship.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
const sixthText=sixthParagraph.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
const seventhRecord=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as07-7-mesomaic-relations.json'),'utf8'));
const seventhFlagship=seventhRecord.edits.find(e=>e.id==='archon-sphere');
assert.equal(seventhFlagship.changes.length,1);
const seventhEdit=seventhFlagship.changes[0];
assert.equal(seventhEdit.before,'### Misan Republic and Gnomish civilisation\n');
assert.ok(seventhEdit.after.startsWith(seventhEdit.before));
const seventhParagraph=seventhEdit.after.slice(seventhEdit.before.length).trim();
assert.ok(seventhParagraph&&!seventhParagraph.includes('\n'));
const seventhLinks=[...seventhParagraph.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
assert.deepEqual(seventhLinks.map(l=>l[1]).sort(),seventhFlagship.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
const seventhText=seventhParagraph.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
const eighthRecord=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as07-8-contemporary-geopolitics.json'),'utf8'));
const eighthFlagship=eighthRecord.edits.find(e=>e.id==='archon-sphere');
assert.equal(eighthFlagship.changes.length,1);
const eighthEdit=eighthFlagship.changes[0];
assert.equal(eighthEdit.before,'### Modern Age\n');
assert.ok(eighthEdit.after.startsWith(eighthEdit.before));
const eighthParagraph=eighthEdit.after.slice(eighthEdit.before.length).trim();
assert.ok(eighthParagraph&&!eighthParagraph.includes('\n'));
const eighthLinks=[...eighthParagraph.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
assert.deepEqual(eighthLinks.map(l=>l[1]).sort(),eighthFlagship.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
const eighthText=eighthParagraph.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
// AS07.8 has exactly one source apostrophe, which Astro may render as U+2019.
// Admit only this specific typographic substitution, never a general normalisation.
assert.equal((eighthText.match(/'/g)||[]).length,1);
assert.ok(eighthText.includes("The Sphere's military preparedness,"));
const eighthRenderedText=eighthText.replace("The Sphere's military preparedness,","The Sphere’s military preparedness,");
const isEighthText=text=>text===eighthText||text===eighthRenderedText;
const flagRecord=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as09-2-national-flag.json'),'utf8'));
const flagParagraph=flagRecord.edits.find(e=>e.id==='archon-sphere').insertion.trim();
assert.equal(flagParagraph,'The [national flag](/Galatonia/articles/flag-of-the-archon-sphere/), adopted in 852 A.Di., identifies the Sphere through a golden open arch set against midnight-blue and ivory bands. Its civic symbolism expresses common citizenship and constitutional continuity, distinct from the military emblem.');
const flagLinks=[['national flag','/Galatonia/articles/flag-of-the-archon-sphere/']];
const flagText=flagParagraph.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1');










const rows=[];const widths=[{width:320,height:720},{width:390,height:844},{width:768,height:1024},{width:1024,height:768},{width:1440,height:1000}];
const expected=['AS-IV01','AS-IV02','AS-IV03','AS-IV04','AS-IV05','AS-IV06','AS-IV07'];
// Stage E: lazy artwork can move a locator between scrolling and capture.
 // Settle image decoding and document geometry, then capture the exact document
 // rectangle. Preserve the original semantic, containment and screenshot roster.
async function settleExhibitImages(page){
 await page.bringToFront();
 await page.evaluate(async()=>{
  const images=[...document.querySelectorAll('img')];
  for(const image of images)image.loading='eager';
  await Promise.all(images.map(image=>image.decode()));
  await document.fonts.ready;
 });
}
async function captureExhibit(page,box,file){
 const position=()=>box.evaluate(n=>{const r=n.getBoundingClientRect();return [r.x+scrollX,r.y+scrollY,r.width,r.height];});
 async function geometry(){
  let previous=await position(),stable=0;
  for(let i=0;i<120;i++){
   await new Promise(resolve=>setTimeout(resolve,50));
   const current=await position();
   if(current.every((x,j)=>Math.abs(x-previous[j])<0.25)){stable++;if(stable>=5)return current;}
   else stable=0;
   previous=current;
  }
  throw new Error('national exhibit layout did not settle');
 }
 await box.scrollIntoViewIfNeeded();
 const before=await geometry();
 assert.ok(before[2]>0&&before[3]>0,'exhibit capture dimensions');
 const [x,y,w,h]=before;
 const clip={x:Math.floor(x),y:Math.floor(y),width:Math.ceil(x+w)-Math.floor(x),height:Math.ceil(y+h)-Math.floor(y)};
 const png=await page.screenshot({path:resolve(output,file),clip,fullPage:true,animations:'disabled'});
 assert.equal(png.readUInt32BE(16),clip.width,'exhibit screenshot width');
 assert.equal(png.readUInt32BE(20),clip.height,'exhibit screenshot height');
 const after=await geometry();
 assert.ok(after.every((x,i)=>Math.abs(x-before[i])<0.25),'exhibit geometry changed during capture');
 return {documentBox:before,clip};
}
const semantic=page=>page.locator('.prose').evaluate(original=>{const clone=original.cloneNode(true);clone.querySelectorAll('.national-exhibit,.article-section-controls,.article-table-hint,.article-contents-return').forEach(n=>n.remove());return [...clone.querySelectorAll('p,h2,h3,table')].map(n=>[n.tagName,n.id,n.textContent]);});
try{
 const plain=await browser.newContext({javaScriptEnabled:false,viewport:widths[0]});const page=await plain.newPage();
 assert.equal((await page.goto(origin+base+'articles/archon-sphere/')).status(),200);
 assert.equal(await page.locator('.national-exhibits-collection .national-exhibit').count(),7);
 const baseline=await semantic(page);
 let paragraphs=baseline.filter(x=>x[0]==='P');
 // Independently verify the exact Stage A source-to-render delta before
 // reconstituting the original historical paragraphs for the frozen checks.
 const stageA=JSON.parse(await readFile(resolve('sources/editorial/archon-flagship-stage-a.json'),'utf8'));
 assert.equal(stageA.edits.length,16);
 const rendered=md=>({text:md.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace("Tekan's","Tekan’s").replace("Sphere's","Sphere’s").replace("Archon's","Archon’s").replace(/\s+/g,' ').trim(),links:[...md.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]])});
 let actual=await page.locator('.prose p').evaluateAll(ns=>ns.filter(n=>!n.closest('.national-exhibit,.article-section-controls,.article-table-hint,.article-contents-return')).map(n=>({text:n.textContent.replace(/\s+/g,' ').trim(),links:[...n.querySelectorAll('a')].map(a=>[a.textContent.replace(/\s+/g,' ').trim(),a.getAttribute('href')])})));
 const stageB=JSON.parse(await readFile(resolve('sources/editorial/archon-flagship-stage-b.json'),'utf8'));
 assert.deepEqual(paragraphs.map(p=>p[2].replace(/\s+/g,' ').trim()),actual.map(p=>p.text),'semantic paragraph inventory matches actual rendered Stage B');
 actual=verifyAndRestoreStageBParagraphs(actual,stageB);
 paragraphs=actual.map(p=>['P','',p.text]);
 for(const edit of stageA.edits){
  const next=rendered(edit.after),prior=rendered(edit.before);
  const match=actual.filter(p=>p.text===next.text);
  assert.equal(match.length,1,edit.id+' exact revised paragraph');
  assert.deepEqual(match[0],next,edit.id+' revised text and links');
  const indices=paragraphs.map((p,i)=>p[2].replace(/\s+/g,' ').trim()===next.text?i:-1).filter(i=>i>=0);
  assert.equal(indices.length,1,edit.id+' semantic paragraph');
  paragraphs[indices[0]]=['P',paragraphs[indices[0]][1],prior.text];
 }
 assert.equal(paragraphs.length,120+8+1,'frozen EM07 paragraphs plus exact authorised AS07.1–8 and AS09.2 insertions');
 assert.equal(paragraphs.filter(x=>isAs07Text(x[2].replace(/\s+/g,' ').trim())).length,1,'exact authorised insertion present once');
 assert.equal(paragraphs.filter(x=>x[2].replace(/\s+/g,' ').trim()===secondText).length,1,'exact AS07.2 insertion present once');
 assert.equal(paragraphs.filter(x=>x[2].replace(/\s+/g,' ').trim()===thirdText).length,1,'exact AS07.3 insertion present once');
 assert.equal(paragraphs.filter(x=>x[2].replace(/\s+/g,' ').trim()===fourthText).length,1,'exact AS07.4 insertion present once');
 assert.equal(paragraphs.filter(x=>x[2].replace(/\s+/g,' ').trim()===fifthText).length,1,'exact AS07.5 insertion present once');
 assert.equal(paragraphs.filter(x=>x[2].replace(/\s+/g,' ').trim()===sixthText).length,1,'exact AS07.6 insertion present once');
 assert.equal(paragraphs.filter(x=>x[2].replace(/\s+/g,' ').trim()===seventhText).length,1,'exact AS07.7 insertion present once');
 assert.equal(paragraphs.filter(x=>isEighthText(x[2].replace(/\s+/g,' ').trim())).length,1,'exact AS07.8 insertion present once');
 assert.equal(paragraphs.filter(x=>x[2].replace(/\s+/g,' ').trim()===flagText).length,1,'exact AS09.2 rendered flag insertion present once');
 assert.equal(paragraphs.filter(x=>!isAs07Text(x[2].replace(/\s+/g,' ').trim())&&x[2].replace(/\s+/g,' ').trim()!==secondText&&x[2].replace(/\s+/g,' ').trim()!==thirdText&&x[2].replace(/\s+/g,' ').trim()!==fourthText&&x[2].replace(/\s+/g,' ').trim()!==fifthText&&x[2].replace(/\s+/g,' ').trim()!==sixthText&&x[2].replace(/\s+/g,' ').trim()!==seventhText&&!isEighthText(x[2].replace(/\s+/g,' ').trim())&&x[2].replace(/\s+/g,' ').trim()!==flagText).length,120,'frozen paragraph count');
 assert.equal(await page.locator('.national-exhibit .article-table-scroll > table').count(),6);
 const exhibits=await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>({id:n.dataset.exhibitId,text:n.textContent,links:[...n.querySelectorAll('a')].map(a=>a.getAttribute('href')),tables:[...n.querySelectorAll('table')].map(t=>t.textContent)})));
 for(const id of expected){
  assert.ok(exhibits.some(e=>e.id===id));
  const record=presentation[id],el=page.locator('[data-exhibit-id="'+id+'"]'),evidence=nationalExhibits['archon-sphere'].find(e=>e.id===id);
  assert.equal(await el.locator('.exhibit-note').textContent(),record.note);
  assert.equal(await el.locator('.exhibit-context a').textContent(),record.context);
  assert.equal(await el.locator('.exhibit-context a').getAttribute('href'),'#'+evidence.target);
  assert.deepEqual(await el.locator('.exhibit-sources a').evaluateAll(ns=>ns.map(n=>({label:n.textContent,href:n.getAttribute('href')}))),record.sources);
  assert.deepEqual(record.sources.map(s=>s.href),evidence.sourceLinks);
 }
 for(const link of [...new Set(exhibits.flatMap(x=>x.links))].filter(x=>x.startsWith('/Galatonia/'))){const response=await plain.request.get(origin+link.split('#')[0]);assert.equal(response.status(),200,link);}
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await settleExhibitImages(page);
 const noJavaScriptCapture=await captureExhibit(page,page.locator('.national-exhibits-collection'),'no-js-320.png');
 // EM09.2 author-approved Misan exhibits; retain the negative control on an untouched national article.
 await page.goto(origin+base+'articles/misan-republic/');assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['MR-IV01','MR-GOV','MR-IV02']);
 await page.goto(origin+base+'articles/algonian-tri-city-kingdom/');assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['ATK-IV01','ATK-CITIES','ATK-IV02']);await page.goto(origin+base+'articles/league-of-principalities/');assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['LP-IV01','LP-ORG','LP-TRANS']);await page.goto(origin+base+'articles/dwarven-city-states/');assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['DCS-IV01','DCS-ORG','DCS-IND','DCS-GEO']);await page.goto(origin+base+'articles/mesomaic-matriarchy/');assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['MM-IV01','MM-ORG','MM-GEO','MM-TECH']);await page.goto(origin+base+'articles/thalassian-concord/');assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['TC-IV01','TC-ORG','TC-GEO','TC-TECH']);await page.goto(origin+base+'articles/arkos-empire/');assert.equal(await page.locator('.national-exhibit').count(),0);await plain.close();
 for(const viewport of widths)for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport,colorScheme:theme,deviceScaleFactor:1});await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+base+'articles/archon-sphere/');await p.locator('[data-exhibits-ready="true"][data-references-ready="true"]').waitFor();await p.evaluate(()=>document.fonts.ready);await p.locator('details.article-section,details.article-long-table').evaluateAll(ns=>ns.forEach(n=>n.open=true));
  assert.deepEqual(await semantic(p),baseline,'accepted article DOM retained');assert.equal(await p.locator('html').getAttribute('data-theme'),theme);assert.equal(await p.locator('.prose .national-exhibit').count(),7);
  assert.equal(await p.locator('.prose .national-exhibit .article-table-scroll > table').count(),6);
  assert.equal(await p.locator('.prose .national-exhibit .article-long-table').count(),3);
  if([320,390,1440].includes(viewport.width))await settleExhibitImages(p);
  for(const e of exhibits){const el=p.locator('[data-exhibit-id="'+e.id+'"]');assert.equal(await el.count(),1);const sourceText=await el.evaluate(n=>{const c=n.cloneNode(true);c.querySelectorAll('.article-table-hint,.article-long-table > summary').forEach(x=>x.remove());return c.textContent;});assert.equal(sourceText,e.text);assert.deepEqual(await el.locator('a').evaluateAll(ns=>ns.map(n=>n.getAttribute('href'))),e.links);assert.deepEqual(await el.locator('table').evaluateAll(ns=>ns.map(n=>n.textContent)),e.tables);const metrics=await el.evaluate(n=>{const r=n.getBoundingClientRect(),target=document.getElementById(n.dataset.exhibitTarget);return {left:r.left,right:r.right,width:r.width,documentWidth:document.documentElement.scrollWidth,viewport:innerWidth,inside:target.closest('details.article-section')===n.closest('details.article-section'),tables:[...n.querySelectorAll('.exhibit-table-wrap')].map(t=>({width:t.clientWidth,scroll:t.scrollWidth,tab:t.tabIndex,wrapped:t.classList.contains('article-table-scroll'),natural:[...t.querySelectorAll('th,td')].every(c=>getComputedStyle(c).overflowWrap==='normal'&&getComputedStyle(c).wordBreak==='normal')}))};});assert.ok(metrics.left>=-1&&metrics.right<=viewport.width+1&&metrics.documentWidth<=viewport.width+2&&metrics.inside,e.id+' containment');assert.ok(metrics.tables.every(t=>t.width>0&&t.tab===0&&t.wrapped&&t.natural));
   if([320,390,1440].includes(viewport.width)){const file=viewport.width+'-'+theme+'-'+e.id+'.png';const capture=await captureExhibit(p,el,file);rows.push({id:e.id,viewport:viewport.width,theme,file,metrics,...capture});}
  }
  assert.deepEqual(errors,[]);await p.emulateMedia({media:'print'});assert.equal(await p.locator('.national-exhibit:visible').count(),7);await context.close();
 }
 assert.equal(rows.length,42);await writeFile(resolve(output,'manifest.json'),JSON.stringify({article:'archon-sphere',exhibits:7,configurations:10,screenshotCount:43,noJavaScript:'passed',semanticChecks:'passed',captureGeometry:'passed',noJavaScriptCapture,rows},null,2));
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
