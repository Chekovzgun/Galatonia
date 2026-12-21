import {verifyAndRestoreStageBParagraphs,verifyStageBHeadings} from './archon-flagship-stage-b-render.mjs';
import { visualCaption } from '../src/lib/visual-captions.mjs';
// Compare actual built ER02 baseline and ER03 pages at five widths and two themes.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';
import { historicalReferenceGroups, historicalReferenceNote } from '../src/lib/archon-reference-presentation.mjs';
import { guide, provenanceInventory } from './em08-provenance-inventory.mjs';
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
const as081Record=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as08-1-military-doctrine.json'),'utf8'));
const as082Record=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as08-2-recruitment-education.json'),'utf8'));
const as083Record=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as08-3-land-forces-culture.json'),'utf8'));
const as084Record=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as08-4-maritime-forces-culture.json'),'utf8'));
const as085Record=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as08-5-aerial-forces-culture.json'),'utf8'));
const as086Record=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as08-6-support-service-culture.json'),'utf8'));
const as087Record=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as08-7-traditions-service-life.json'),'utf8'));
const as088Record=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as08-8-veterans-civilian-relations.json'),'utf8'));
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










const rows=[];
const em08Rows=[];
const em08Inventory=provenanceInventory();
const guideExpected=historicalReferenceGroups.map(g=>({title:g.title,links:g.links.map(l=>[l.label,l.href])}));
assert.equal(guide.groups.length,4);assert.equal(em08Inventory.guideLinkCount,18);
assert.equal(guideExpected.length,5);assert.equal(guideExpected.flatMap(g=>g.links).length,32);
for(const l of guide.groups.flatMap(g=>g.links))assert.ok(guideExpected.flatMap(g=>g.links).some(x=>x[1]===l.href),l.href);
async function checkGuide(page,id){
 const box=page.locator('.article-body > #historical-reference-guide');
 assert.equal(await box.count(),id==='archon-sphere'?1:0,id+' guide scope');
 if(id!=='archon-sphere')return box;
 assert.equal(await page.locator('.prose #historical-reference-guide').count(),0,'supplemental guide outside original prose');
 assert.ok(await box.isVisible());
 assert.equal(await box.locator('.historical-reference-note').textContent(),historicalReferenceNote);
 assert.deepEqual(await box.locator('.historical-reference-group').evaluateAll(nodes=>nodes.map(n=>({title:n.querySelector('h3').textContent.trim(),links:[...n.querySelectorAll('a')].map(a=>[a.textContent.trim(),a.getAttribute('href')])}))),guideExpected);
 assert.ok(await box.evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&n.scrollWidth<=n.clientWidth+2&&[...n.querySelectorAll('a')].every(a=>{const q=a.getBoundingClientRect();return q.width>0&&q.left>=r.left-1&&q.right<=r.right+1;});}),'guide containment and visible destinations');
 return box;
}
// Settle the real page before capturing the guide. Lazy artwork above the
// guide can change document offsets when Playwright scrolls it into view.
async function captureGuide(page,box,file){
 await page.bringToFront();
 await page.evaluate(async()=>{
  const images=[...document.querySelectorAll('img')];
  for(const image of images)image.loading='eager';
  await Promise.all(images.map(image=>image.decode()));
  await document.fonts.ready;
 });
 // Host-side sampling works even when a comparison page disables JavaScript
 // and Chromium does not dispatch requestAnimationFrame callbacks in that tab.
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
  throw new Error('historical reference guide layout did not settle');
 }
 await box.scrollIntoViewIfNeeded();
 const before=await geometry();
 assert.ok(before[2]>0&&before[3]>0,'guide capture dimensions');
 // Capture the exact settled document rectangle rather than a locator
 // screenshot which can compute an obsolete scroll-relative offset.
 const [x,y,w,h]=before;
 const clip={x:Math.floor(x),y:Math.floor(y),width:Math.ceil(x+w)-Math.floor(x),height:Math.ceil(y+h)-Math.floor(y)};
 const png=await page.screenshot({path:resolve(output,file),clip,fullPage:true,animations:'disabled'});
 assert.equal(png.readUInt32BE(16),clip.width,'guide screenshot width');
 assert.equal(png.readUInt32BE(20),clip.height,'guide screenshot height');
 const after=await geometry();
 assert.ok(after.every((x,i)=>Math.abs(x-before[i])<0.25),'guide document geometry changed during capture');
 return {documentBox:before,clip};
}
const widths=[{width:1440,height:1000},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:320,height:720}];
const state=page=>page.evaluate(()=>{
 const norm=s=>(s||'').replace(/\s+/g,' ').trim();
 const q=s=>document.querySelector(s);
 const prose=q('.prose'), lead=q('.article-lead');
 const hrefs=s=>[...document.querySelectorAll(s)].map(a=>a.getAttribute('href')).sort();
 const box=n=>n?.getBoundingClientRect();
 return {mode:q('.article-layout')?.dataset.leadMode||'baseline',lead:norm(lead.textContent),
  opening:norm(q('.article-opening')?.textContent),firstParagraph:norm(prose.querySelector(':scope > p:first-child')?.textContent),
  prose:norm(prose.textContent),paragraphs:[...prose.querySelectorAll('p')].map(n=>({text:norm(n.textContent),links:[...n.querySelectorAll('a')].map(a=>[norm(a.textContent),a.getAttribute('href')])})),headings:[...prose.querySelectorAll('h2,h3,h4,h5,h6')].map(n=>[n.id,n.textContent]),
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
  if(id==='archon-sphere'){
   // EM03 replaces only order-sensitive equality for the specifically authorised flagship.
   // Preserve each old rendered paragraph and inline link, all anchors and all original facts.
   const m=JSON.parse(await readFile(resolve('phase-viii/archon-sphere-passage-map.json'),'utf8'));
   const stageB=JSON.parse(await readFile(resolve('sources/editorial/archon-flagship-stage-b.json'),'utf8'));
   assert.equal(stageB.edits.length,8);
   verifyStageBHeadings(y.headings,y.toc,stageB);
   const mesomaic=await b.evaluate(()=>{const h=document.querySelector('#mesomaic-matriarchy'),p=h?.nextElementSibling;return p?.tagName==='P'?p.textContent.replace(/\s+/g,' ').trim():null;});
   assert.equal(mesomaic,seventhText,'Mesomaic relationship paragraph belongs to its own approved heading');
   y.paragraphs=verifyAndRestoreStageBParagraphs(y.paragraphs,stageB);
   // The new heading is independently verified above. Continue exact historical
   // comparison against the original heading and TOC sequence.
   y.headings=y.headings.filter(h=>h[0]!==stageB.addedAnchor);
   y.toc=y.toc.filter(h=>h!=='#'+stageB.addedAnchor);
   assert.equal(x.paragraphs.length,87);assert.equal(y.headings.length,58);
   // Verify each exact revised rendered paragraph and every inline link before
   // comparing the original historical passage inventory, without normalising anything else.
   const stageA=JSON.parse(await readFile(resolve('sources/editorial/archon-flagship-stage-a.json'),'utf8'));
   assert.equal(stageA.edits.length,16);
   // Match the three exact possessives rendered by Astro smart punctuation.
   const renderedParagraph=md=>({text:md.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace("Tekan's","Tekan’s").replace("Sphere's","Sphere’s").replace("Archon's","Archon’s").replace(/\s+/g,' ').trim(),links:[...md.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]])});
   for(const edit of stageA.edits){
     const revised=renderedParagraph(edit.after),original=renderedParagraph(edit.before);
     const matches=y.paragraphs.map((p,i)=>p.text===revised.text?i:-1).filter(i=>i>=0);
     assert.equal(matches.length,1,edit.id+' revised paragraph');
     assert.deepEqual(y.paragraphs[matches[0]],revised,edit.id+' exact rendered links and prose');
     y.paragraphs[matches[0]]=original;
   }

   assert.equal(y.paragraphs.length,120+8+1,'frozen EM07 paragraphs plus exact authorised AS07.1–8 and AS09.2 insertions');
   const candidates=y.paragraphs.filter(p=>isAs07Text(p.text));
   assert.equal(candidates.length,1,'exact authorised rendered insertion; observed linked paragraphs: '+JSON.stringify(y.paragraphs.filter(p=>p.links.some(l=>as07Links.some(a=>a[1]===l[1])))));
   assert.deepEqual(candidates[0].links,as07Links,'exact authorised inline link text, destinations and order');
   assert.deepEqual(y.paragraphs.filter(p=>p.text===secondText),[{text:secondText,links:secondLinks}],'exact AS07.2 rendered paragraph and links');
   assert.deepEqual(y.paragraphs.filter(p=>p.text===thirdText),[{text:thirdText,links:thirdLinks}],'exact AS07.3 rendered paragraph and links');
   assert.deepEqual(y.paragraphs.filter(p=>p.text===fourthText),[{text:fourthText,links:fourthLinks}],'exact AS07.4 rendered paragraph and links');
   assert.deepEqual(y.paragraphs.filter(p=>p.text===fifthText),[{text:fifthText,links:fifthLinks}],'exact AS07.5 rendered paragraph and links');
   assert.deepEqual(y.paragraphs.filter(p=>p.text===sixthText),[{text:sixthText,links:sixthLinks}],'exact AS07.6 rendered paragraph and links');
   assert.deepEqual(y.paragraphs.filter(p=>p.text===seventhText),[{text:seventhText,links:seventhLinks}],'exact AS07.7 rendered paragraph and links');
   const eighthCandidates=y.paragraphs.filter(p=>isEighthText(p.text));
   assert.equal(eighthCandidates.length,1,'exact AS07.8 rendered paragraph');
   assert.deepEqual(eighthCandidates[0].links,eighthLinks,'exact AS07.8 inline link text, destinations and order');
   const eighthPlacement=await b.evaluate(()=>{
     const norm=s=>(s||'').replace(/\s+/g,' ').trim();
     const headings=[...document.querySelectorAll('.prose h3')].filter(h=>norm(h.textContent)==='Modern Age');
     if(headings.length!==1)return {error:'Modern Age heading count '+headings.length};
     const p=headings[0].nextElementSibling;
     if(!p||p.tagName!=='P')return {error:'expected paragraph immediately after Modern Age heading'};
     return {text:norm(p.textContent),links:[...p.querySelectorAll('a')].map(n=>[norm(n.textContent),n.getAttribute('href')])};
   });
   assert.deepEqual(eighthPlacement,eighthCandidates[0],'exact AS07.8 insertion placement');
   assert.deepEqual(y.paragraphs.filter(p=>p.text===flagText),[{text:flagText,links:flagLinks}],'exact AS09.2 rendered paragraph and link');
   const flagPlacement=await b.evaluate(()=>{const h=document.querySelector('#national-identity-and-heritage');const p=h?.nextElementSibling;return p?.tagName==='P'?{text:p.textContent.replace(/\s+/g,' ').trim(),links:[...p.querySelectorAll('a')].map(a=>[a.textContent,a.getAttribute('href')])}:null;});
   assert.deepEqual(flagPlacement,{text:flagText,links:flagLinks},'exact flag paragraph placement');
   const frozenParagraphs=y.paragraphs.filter(p=>!isAs07Text(p.text)&&p.text!==secondText&&p.text!==thirdText&&p.text!==fourthText&&p.text!==fifthText&&p.text!==sixthText&&p.text!==seventhText&&!isEighthText(p.text)&&p.text!==flagText);
   assert.equal(frozenParagraphs.length,120);
   const remaining=frozenParagraphs.map(p=>JSON.stringify(p));
   for(const p of x.paragraphs){const at=remaining.indexOf(JSON.stringify(p));assert.ok(at>=0,'original rendered passage and links retained: '+p.text.slice(0,80));remaining.splice(at,1);}
   assert.equal(remaining.length,120-x.paragraphs.length);
   const expected=(await readFile(resolve('phase-viii/em07-approved-article.md'),'utf8')).split('\n').filter(l=>/^#{2,4} /.test(l)).map(l=>l.replace(/^#+ /,''));
   assert.deepEqual(y.headings.map(h=>h[1]),expected);
   for(const h of m.newHeadings)assert.ok(expected.includes(h),'EM03 heading retained '+h);
   for(const h of x.headings)assert.ok(y.headings.some(j=>j[0]===h[0]&&j[1]===h[1]),'original heading and anchor '+h[0]);
   assert.equal(new Set(y.headings.map(h=>h[0])).size,58);
   for(const href of x.toc)assert.ok(y.toc.includes(href),'original TOC anchor '+href);
   assert.equal(y.toc.length,58);assert.equal(new Set(y.toc).size,58);
   const cultureRefs=y.paragraphs.filter(p=>p.text.startsWith('Further information:')&&p.links.some(l=>l[1]==='/Galatonia/articles/archonian-cultural-traditions/'));
   assert.deepEqual(cultureRefs,[{text:'Further information: Archonian Cultural Traditions.',links:[['Archonian Cultural Traditions','/Galatonia/articles/archonian-cultural-traditions/']]}],'single cultural reference with exact punctuation and destination');
   for(const id of ['education-and-professional-life','intergenerational-relationships','regional-cultural-identities'])assert.ok(y.headings.some(h=>h[0]===id),'EM07 anchor '+id);
   for(const key of ['facts','tables'])assert.deepEqual(y[key],x[key],id+' '+key+' changed');
   assert.deepEqual(y.related,[...x.related,...as07Links.map(l=>l[1]),...secondLinks.map(l=>l[1]),...thirdLinks.map(l=>l[1]),...fourthLinks.map(l=>l[1]),...fifthLinks.map(l=>l[1]),...sixthLinks.map(l=>l[1]),...seventhLinks.map(l=>l[1]),...eighthLinks.map(l=>l[1]),...flagLinks.map(l=>l[1])].sort(),id+' exact original and authorised relationship destinations');
  }else if(id==='third-arkos-civil-war'){
   // AS07.2 explicitly authorises a single paragraph and reciprocal link in this pilot.
   // Compare the entire original rendered body, original ordered paragraphs and all
   // original structural properties; admit only the exact approved insertion.
   const edit=secondRecord.edits.find(e=>e.id===id);
   assert.equal(edit.changes.length,1);
   const {before,after}=edit.changes[0];
   assert.equal(before,'## Political background\n');
   assert.ok(after.startsWith(before));
   const insertion=after.slice(before.length).trim();
   assert.ok(insertion&&!insertion.includes('\n'));
   const links=[...insertion.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
   assert.deepEqual(links.map(l=>l[1]).sort(),edit.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
   const text=insertion.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
   assert.deepEqual(y.paragraphs.filter(p=>p.text===text),[{text,links}]);
   assert.deepEqual(y.paragraphs.filter(p=>p.text!==text),x.paragraphs,'original ordered paragraphs and inline links');
   const heading='Political background';
   assert.equal(x.prose.split(heading).length,2);
   assert.equal(y.prose,x.prose.replace(heading,heading+' '+text),'exact authorised insertion in complete rendered prose');
   for(const key of ['headings','facts','tables','toc'])assert.deepEqual(y[key],x[key],id+' '+key+' changed');
   assert.deepEqual(y.related,[...x.related,...links.map(l=>l[1])].sort(),'original and authorised reciprocal destinations');
  }else if(id==='archon-armed-forces'){
   // Retain the original ordered paragraphs and full prose, admitting only the two approved historical insertions and the approved AS08.1–8 paragraphs.
   const inserts=[];
   for(const [record,expectedHeading] of [[fourthRecord,'### The Age of Gunpowder and the First Loretician–Archon War\n'],[fifthRecord,'### The Second Loretician–Archon War\n'],[as081Record,'## Mission and responsibilities\n'],[as082Record,'### Training and education\n'],[as083Record,'#### Institutional character\n'],[as084Record,'### Maritime forces\n'],[as085Record,'### Aerial forces\n'],[as086Record,'## Military support institutions\n'],[as087Record,'## Military identity and traditions\n'],[as088Record,'### Personnel and recruitment\n']]){
     const edit=record.edits.find(e=>e.id===id);
     assert.equal(edit.changes.length,1);
     const {before,after}=edit.changes[0];
     assert.equal(before,expectedHeading);
     assert.ok(after.startsWith(before));
     const insertion=after.slice(before.length).trim();
     assert.ok(insertion&&!insertion.includes('\n'));
     const links=[...insertion.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
     assert.deepEqual(links.map(l=>l[1]).sort(),edit.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
     const text=insertion.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
     assert.deepEqual(y.paragraphs.filter(p=>p.text===text),[{text,links}]);
     const heading=before.trim().replace(/^#+ /,'');
     inserts.push({text,links,heading,level:before.match(/^#+/)[0].length});
   }
   // AS09.3 authorises only this exact emblem sentence replacement and one image.
   // Verify the entire revised paragraph and its added link before restoring the
   // previously approved paragraph for the original ordered-paragraph comparison.
   const heraldry=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as09-3-institutional-heraldry.json'),'utf8'));
   const changes=heraldry.edits.find(e=>e.id===id).changes;
   assert.equal(changes.length,2);
   const edit=changes[0];
   assert.equal(edit.before,'Their common emblem depicts crossed swords beneath a golden shield bearing an oak wreath and central star, separate from rank and appointment insignia.');
   const oldParagraphs=x.paragraphs.filter(p=>p.text.includes(edit.before));
   assert.equal(oldParagraphs.length,1);assert.deepEqual(oldParagraphs[0].links,[]);
   const original=oldParagraphs[0];
   const links=[...edit.after.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
   assert.deepEqual(links,[['Archon Military Symbols and Formation Heritage','/Galatonia/articles/archon-military-symbols-and-formation-heritage/']]);
   const revised={text:original.text.replace(edit.before,edit.after.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1')),links};
   assert.deepEqual(y.paragraphs.filter(p=>p.text===revised.text),[revised],'exact authorised AS09.3 emblem paragraph and link');
   assert.deepEqual(y.paragraphs.filter(p=>!inserts.some(i=>i.text===p.text)).map(p=>p.text===revised.text?original:p),x.paragraphs,'all original ordered paragraphs and links, with only the verified AS09.3 reconciliation');
   const figures=heraldry.newArtworkPlacements.filter(p=>p.article===id);
   assert.equal(figures.length,1);
   const emblem=figures[0];
   assert.equal(emblem.proof,'AS09.3-E01');assert.equal(emblem.id,'as093-e01-archon-armed-forces');
   assert.equal(emblem.asset,'public/images/archon-armed-forces-emblem.png');
   assert.equal(changes[1].before,'## Military identity and traditions\n\n');
   assert.ok(changes[1].after.startsWith(changes[1].before));
   // A heading's words can also occur in running prose. Locate actual heading
   // elements, confirm the approved paragraph immediately follows its heading,
   // and remove only those verified nodes from a detached clone before checking
   // the entire remaining rendered prose against the immutable ER02 baseline.
   const restored=await b.evaluate(({inserts,emblem,original,revised})=>{
     const norm=s=>(s||'').replace(/\s+/g,' ').trim();
     const clone=document.querySelector('.prose').cloneNode(true);
     const failures=[];
     const matching=[...clone.querySelectorAll('#'+emblem.id)];
     const identity=[...clone.querySelectorAll('h2')].filter(n=>norm(n.textContent)==='Military identity and traditions');
     const f=matching[0],img=f?.querySelector('img');
     if(matching.length!==1||identity.length!==1||identity[0].nextElementSibling!==f||f.tagName!=='FIGURE'||!img||
        img.getAttribute('src')!=='/Galatonia/'+emblem.asset.replace(/^public\//,'')||img.getAttribute('alt')!==emblem.alt||
        Number(img.getAttribute('width'))!==emblem.width||Number(img.getAttribute('height'))!==emblem.height||
        norm(f.querySelector('figcaption')?.textContent)!==emblem.caption)failures.push('incorrect AS09.3 emblem figure or placement');
     else f.remove();
     const updated=[...clone.querySelectorAll('p')].filter(n=>norm(n.textContent)===revised.text);
     if(updated.length!==1||JSON.stringify([...updated[0].querySelectorAll('a')].map(n=>[norm(n.textContent),n.getAttribute('href')]))!==JSON.stringify(revised.links))failures.push('incorrect AS09.3 paragraph or links');
     else updated[0].textContent=original.text;
     for(const item of inserts){
       const nodes=[...clone.querySelectorAll('h'+item.level)].filter(n=>norm(n.textContent)===item.heading);
       if(nodes.length!==1){failures.push('heading '+item.heading+' count '+nodes.length);continue;}
       const p=nodes[0].nextElementSibling;
       if(!p||p.tagName!=='P'||norm(p.textContent)!==item.text){failures.push('incorrect insertion placement at '+item.heading);continue;}
       const links=[...p.querySelectorAll('a')].map(n=>[norm(n.textContent),n.getAttribute('href')]);
       if(JSON.stringify(links)!==JSON.stringify(item.links)){failures.push('incorrect links at '+item.heading);continue;}
       p.remove();
     }
     return {prose:norm(clone.textContent),failures};
   },{inserts,emblem,original,revised});
   assert.deepEqual(restored.failures,[],'exact authorised insertion placement and links');
   assert.equal(restored.prose,x.prose,'complete original rendered prose retained');
   for(const key of ['headings','facts','tables','toc'])assert.deepEqual(y[key],x[key],id+' '+key+' changed');
   assert.deepEqual(y.related,[...x.related,...inserts.flatMap(i=>i.links.map(l=>l[1]))].sort(),'original and authorised reciprocal destinations');
  }else if(id==='misan-republic'){
   // Preserve both exact authorised insertions and the entire original pilot.
   const inserts=[];
   for(const [record,expectedHeading,level] of [[sixthRecord,'### Archon Sphere\n',3],[eighthRecord,'## Contemporary civilisation\n',2]]){
     const edit=record.edits.find(e=>e.id===id);
     assert.equal(edit.changes.length,1);
     const {before,after}=edit.changes[0];
     assert.equal(before,expectedHeading);assert.ok(after.startsWith(before));
     const insertion=after.slice(before.length).trim();
     assert.ok(insertion&&!insertion.includes('\n'));
     const links=[...insertion.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m=>[m[1],m[2]]);
     assert.deepEqual(links.map(l=>l[1]).sort(),edit.links.map(id=>'/Galatonia/articles/'+id+'/').sort());
     const text=insertion.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1').replace(/\s+/g,' ').trim();
     assert.deepEqual(y.paragraphs.filter(p=>p.text===text),[{text,links}]);
     inserts.push({text,links,heading:before.trim().replace(/^#+ /,''),level});
   }
   assert.deepEqual(y.paragraphs.filter(p=>!inserts.some(i=>i.text===p.text)),x.paragraphs,'all original ordered paragraphs and links');
   const restored=await b.evaluate(inserts=>{
     const norm=s=>(s||'').replace(/\s+/g,' ').trim();
     const clone=document.querySelector('.prose').cloneNode(true);
     const failures=[];
     for(const item of inserts){
       const nodes=[...clone.querySelectorAll('h'+item.level)].filter(n=>norm(n.textContent)===item.heading);
       if(nodes.length!==1){failures.push('heading '+item.heading+' count '+nodes.length);continue;}
       const p=nodes[0].nextElementSibling;
       if(!p||p.tagName!=='P'||norm(p.textContent)!==item.text){failures.push('incorrect insertion placement at '+item.heading);continue;}
       const actual=[...p.querySelectorAll('a')].map(n=>[norm(n.textContent),n.getAttribute('href')]);
       if(JSON.stringify(actual)!==JSON.stringify(item.links)){failures.push('incorrect links');continue;}
       p.remove();
     }
     return {prose:norm(clone.textContent),failures};
   },inserts);
   assert.deepEqual(restored.failures,[],'exact authorised insertion placement and links');
   assert.equal(restored.prose,x.prose,'complete original rendered prose retained');
   for(const key of ['headings','facts','tables','toc'])assert.deepEqual(y[key],x[key],id+' '+key+' changed');
   assert.deepEqual(y.related,[...x.related,...inserts.flatMap(i=>i.links.map(l=>l[1]))].sort(),'original and authorised reciprocal destinations');
  }else if(id==='lorraine-voltrune'){
   // AS09.4 authorises one exact documentary plate only. Verify the full figure
   // and heading placement, then remove that verified node from a detached clone
   // before the original complete prose comparison. All other pilot comparisons
   // (including the original quotation and its attribution) remain unchanged.
   const documentary=JSON.parse(await readFile(resolve('sources/editorial/phase-6-as09-4-documentary-identity.json'),'utf8'));
   const figures=documentary.newArtworkPlacements.filter(p=>p.article===id);
   assert.equal(figures.length,1);
   const item=figures[0];
   assert.equal(item.proof,'AS09.4-D04');assert.equal(item.id,'as094-d04-lorraine-voltrune');
   assert.equal(item.target,'doctrine-of-common-service');
   const restored=await b.evaluate(item=>{
     const norm=s=>(s||'').replace(/\s+/g,' ').trim();
     const clone=document.querySelector('.prose').cloneNode(true);
     const figures=[...clone.querySelectorAll('#'+item.id)];
     if(figures.length!==1)return {error:'incorrect documentary figure count'};
     const f=figures[0],img=f.querySelector('img'),a=f.querySelector('a'),caption=f.querySelector('figcaption');
     const target=[...clone.querySelectorAll('h2[id],h3[id],h4[id]')].filter(h=>h.compareDocumentPosition(f)&Node.DOCUMENT_POSITION_FOLLOWING).at(-1)?.id;
     if(f.tagName!=='FIGURE'||!f.classList.contains('article-illustration')||target!==item.target||
       f.querySelectorAll('img').length!==1||f.querySelectorAll('a').length!==1||f.querySelectorAll('figcaption').length!==1||
       img.getAttribute('src')!==item.fullResolutionLink||a.getAttribute('href')!==item.fullResolutionLink||
       img.getAttribute('alt')!==item.alt||Number(img.getAttribute('width'))!==item.width||Number(img.getAttribute('height'))!==item.height||
       norm(caption.textContent)!==item.caption)return {error:'incorrect documentary placement or semantics'};
     f.remove();
     return {prose:norm(clone.textContent)};
   },{...item,caption:visualCaption(item.fullResolutionLink,item.caption)});
   assert.equal(restored.error,undefined,'exact approved AS09.4 documentary figure');
   assert.equal(restored.prose,x.prose,'complete original rendered prose retained, including quotation');
   for(const key of ['headings','facts','tables','related','toc','paragraphs'])assert.deepEqual(y[key],x[key],id+' '+key+' changed');
  }else{
   for(const key of ['prose','headings','facts','tables','related','toc','paragraphs'])assert.deepEqual(y[key],x[key],id+' '+key+' changed');
  }
  assert.ok(y.leadVisible&&y.lead.includes(x.lead),id+' summary lost');
  if(y.mode!=='summary'){assert.equal(y.opening,x.firstParagraph,id+' opening changed');assert.ok(y.originalOpeningHidden,id+' duplicate opening visible');}
  else assert.equal(y.originalOpeningHidden,false,id+' original paragraph hidden');
  const guideBox=await checkGuide(b,id);
  if(id==='archon-sphere'){const file='em08-nojs-1440.png';const capture=await captureGuide(b,guideBox,file);em08Rows.push({viewport:1440,theme:'default',javascript:false,file,...capture});}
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
   if(version==='after'){
    const guideBox=await checkGuide(page,id);
    if(id==='archon-sphere'){const file='em08-'+viewport.width+'-'+theme+'.png';await page.locator('.article-layout[data-artwork-ready="true"][data-exhibits-ready="true"]').waitFor();const capture=await captureGuide(page,guideBox,file);em08Rows.push({viewport:viewport.width,theme,javascript:true,file,...capture});}
   }
  }
  await context.close();
 }
 await writeFile(resolve(output,'manifest.json'),JSON.stringify({pilotCount:presentationPilots.length,viewportCount:5,themeCount:2,screenshotCount:rows.length,semanticChecks:'passed',rows},null,2));
 // Verify scope throughout the generated corpus, not only the ten presentation pilots.
 for(const id of em08Inventory.articleIds){const html=await readFile(resolve('dist','articles',id,'index.html'),'utf8');assert.equal(html.split('id="historical-reference-guide"').length-1,id==='archon-sphere'?1:0,id+' static guide scope');}
 assert.equal(em08Rows.length,11);
 await writeFile(resolve(output,'em08-manifest.json'),JSON.stringify({article:'archon-sphere',groups:5,links:32,historicalGroups:4,historicalLinks:18,screenshotCount:11,noJavaScript:'passed',rows:em08Rows},null,2));
 await writeFile(resolve(output,'em08-provenance-inventory.json'),JSON.stringify(em08Inventory,null,2));
 console.log('ER03 visual pilots: '+JSON.stringify({articles:presentationPilots.length,screenshots:rows.length,viewports:5,themes:2,noJavaScriptSemanticComparison:'passed'}));

 // Phase VII: capture individually edited cohort pages in both reading themes
 // at desktop and mobile widths. The original comparative pilot checks above
 // remain mandatory and unchanged.
 const progress=JSON.parse(await readFile(resolve('sources/editorial/phase-7-progress.json'),'utf8'));
 const inventory=JSON.parse(await readFile(resolve('sources/editorial/phase-7-inventory.json'),'utf8'));
 const pending=inventory.articles.filter(a=>a.reviewStatus==='edited-awaiting-rendered-review-and-ci');
 const cohortRows=[];
 const flagshipRows=[];
 const historyRows=[];
 for(const viewport of [widths[0],widths[3]])for(const theme of ['light','dark']){
   const context=await browser.newContext({viewport,colorScheme:theme,deviceScaleFactor:1});
   await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
   const page=await context.newPage();
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   // Dedicated EM03 expanded-section captures, in both themes and desktop/mobile.
   await page.goto(candidate.origin+base+'articles/archon-sphere/');
   await page.locator('.article-layout[data-references-ready="true"]').waitFor();
   await page.evaluate(()=>document.fonts.ready);
   await page.locator('details.article-section,details.article-long-table,details.article-facts-more,details.national-profile-details').evaluateAll(nodes=>nodes.forEach(n=>n.open=true));
   const flagshipPanels=page.locator('.prose details.article-section');
   const panelCount=await flagshipPanels.count();
   assert.equal(panelCount,13,'EM03 major sections');
   for(let i=0;i<panelCount;i++){
     const panel=flagshipPanels.nth(i),heading=await panel.locator(':scope > summary > h2').getAttribute('id');
     assert.ok(heading);
     const file='em03-'+viewport.width+'-'+theme+'-'+heading+'.png';
     await panel.screenshot({path:resolve(output,file),animations:'disabled'});
     flagshipRows.push({viewport:viewport.width,theme,heading,file});
   }
   const historyPanel=flagshipPanels.filter({has:page.locator('h2#history')});
   assert.equal(await historyPanel.count(),1);
   const subheads=historyPanel.locator('h3');
   assert.equal(await subheads.count(),12);
   for(let i=0;i<12;i++){
     const item=subheads.nth(i),id=await item.getAttribute('id');
     assert.ok(id);
     const file='em04-'+viewport.width+'-'+theme+'-'+id+'.png';
     await item.scrollIntoViewIfNeeded();
     const clip=await item.evaluate(n=>{
       const first=n.getBoundingClientRect();let last=first;
       for(let next=n.nextElementSibling;next&&!/^H[1-3]$/.test(next.tagName);next=next.nextElementSibling){const r=next.getBoundingClientRect();if(r.height)last=r;}
       const parent=n.parentElement.getBoundingClientRect();
       return {x:Math.max(0,parent.left+scrollX),y:first.top+scrollY,width:Math.min(parent.width,innerWidth),height:Math.max(first.height,last.bottom-first.top)};
     });
     assert.ok(clip.height>0&&clip.width>0);
     await page.screenshot({path:resolve(output,file),clip,animations:'disabled',fullPage:true});
     historyRows.push({viewport:viewport.width,theme,heading:id,file});
   }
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
 assert.equal(historyRows.length,48);
 await writeFile(resolve(output,'em04-manifest.json'),JSON.stringify({article:'archon-sphere',subsectionCount:12,screenshotCount:historyRows.length,rows:historyRows},null,2));
 assert.equal(flagshipRows.length,52);
 const em07Rows=flagshipRows.filter(r=>['society','religion','culture'].includes(r.heading));assert.equal(em07Rows.length,12);
 await writeFile(resolve(output,'em07-manifest.json'),JSON.stringify({article:'archon-sphere',screenshotCount:12,rows:em07Rows},null,2));
 await writeFile(resolve(output,'em03-manifest.json'),JSON.stringify({article:'archon-sphere',sectionCount:13,screenshotCount:flagshipRows.length,rows:flagshipRows},null,2));
 assert.equal(cohortRows.length,pending.length*4);
 await writeFile(resolve(output,'cohort-manifest.json'),JSON.stringify({articleCount:pending.length,screenshotCount:cohortRows.length*2,rows:cohortRows,phase:progress.phase},null,2));
 console.log('Phase VII cohort visual evidence: '+JSON.stringify({articleCount:pending.length,screenshotCount:cohortRows.length*2}));
}finally{await browser.close();await Promise.all([baseline,candidate].map(x=>new Promise(ok=>x.server.close(ok))));}
