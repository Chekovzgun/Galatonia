// EM09.8: exact incremental scope, immutable earlier flagships, and focused rendered evidence.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,mkdir,readdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep,relative,join} from 'node:path';
import {createHash} from 'node:crypto';
import {parse,serializeOuter} from 'parse5';
import record from '../sources/editorial/em09-8-thalassian-flagship.json' with { type:'json' };
import {chromium} from 'playwright';
import {historicalMapHash,reconciliation} from './em09-map-reconciliation.mjs';
import {historicalThalassianHash} from './em09-thalassian-preservation.mjs';
import {thalassianProfile,thalassianChronology,thalassianOrganisation,thalassianTechnology,thalassianGeography,thalassianGuide} from '../src/lib/thalassian-reference-presentation.mjs';
const root=resolve('dist'),output=resolve('qa-em098'),base='/Galatonia/',slug='thalassian-concord';
await mkdir(output,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
// Freeze all 509 unaffected public pages and the original prose, infobox and contents of the pilot.
const sha=b=>createHash('sha256').update(b).digest('hex');
const target='articles/'+slug+'/index.html';
const routePaths=(await readdir(root,{recursive:true,withFileTypes:true})).filter(x=>x.isFile()&&x.name==='index.html').map(x=>relative(root,join(x.parentPath,x.name))).sort();
assert.equal(routePaths.length,510);assert.equal(routePaths.filter(x=>x.startsWith('articles/')).length,498);
const signature=[],baselineSignature=[],liveSignature=[];let pilot;
for(const route of routePaths){
 const bytes=await readFile(resolve(root,route));const body=bytes.toString('utf8');const liveHash=sha(bytes);
 historicalMapHash(route,liveHash);
 baselineSignature.push(route+'\t'+historicalThalassianHash(route,liveHash)+'\n');
 liveSignature.push(route+'\t'+liveHash+'\n');
 if(route===target)pilot=body;else signature.push(route+'\t'+liveHash+'\n');
 const prior=reconciliation.renderedPreservation.flagshipRoutes[route];
 if(prior)assert.equal(liveHash,prior.em09SHA256,'accepted flagship unchanged: '+route);
 for(const marker of ['id="thalassian-specialist-guide"','id="exhibit-tc-iv01"','id="exhibit-tc-organisation"','id="exhibit-tc-technology"','id="exhibit-tc-geography"','data-national-profile="thalassian-concord"'])assert.equal(body.split(marker).length-1,route===target?1:0,route+' exact scope '+marker);
}
assert.equal(signature.length,509);
assert.equal(sha(signature.join('')),record.renderedPreservation.unchangedRouteSHA256,'509 unchanged routes including seven accepted flagships and both maps');
assert.equal(sha(baselineSignature.join('')),record.renderedPreservation.baselineAllRoutesSHA256);
assert.equal(record.renderedPreservation.baselineAllRoutesSHA256,reconciliation.renderedPreservation.reconciledAllRoutesSHA256);
assert.equal(sha(liveSignature.join('')),record.renderedPreservation.allRoutesSHA256,'complete new 510 route signature');
const find=(n,fn)=>fn(n)?n:(n.childNodes??[]).map(x=>find(x,fn)).find(Boolean);
const doc=parse(pilot);const cls=(n,c)=>n.attrs?.find(a=>a.name==='class')?.value.split(' ').includes(c);
const part={prose:find(doc,n=>n.tagName==='div'&&cls(n,'prose')),infobox:find(find(doc,n=>n.tagName==='aside'&&cls(n,'article-side')),n=>n.tagName==='dl'),contents:find(doc,n=>n.tagName==='nav'&&cls(n,'article-contents')),lead:find(doc,n=>n.tagName==='div'&&cls(n,'article-lead')),related:find(doc,n=>n.tagName==='section'&&n.attrs?.some(a=>a.name==='aria-labelledby'&&a.value==='related-heading'))};
assert.deepEqual(Object.fromEntries(Object.entries(part).map(([k,v])=>[k,sha(serializeOuter(v))])),record.renderedPreservation.articleOriginalMarkupSHA256);
console.log('EM09.8: 509 unaffected routes, all seven accepted flagships, exact production maps, 510-route signatures and original Thalassian markup verified.');
if(process.argv.includes('--static-only'))process.exit(0);
const server=createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(base))return res.writeHead(404).end();
 let file=resolve(root,decodeURIComponent(url.pathname.slice(base.length)));if(file!==root&&!file.startsWith(root+sep))return res.writeHead(403).end();
 if((await stat(file)).isDirectory())file=resolve(file,'index.html');
 res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'}).end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const profileSel='.national-profile',guideSel='#thalassian-specialist-guide',chronoSel='#exhibit-tc-iv01',govSel='#exhibit-tc-organisation',indSel='#exhibit-tc-technology',geoSel='#exhibit-tc-geography';
const panels=[['profile',profileSel],['chronology',chronoSel],['organisation',govSel],['geography',geoSel],['technology',indSel],['guide',guideSel]];
const expectedProfile=thalassianProfile.groups.map(g=>({title:g.title,rows:g.rows.map(r=>[r.label,r.value,base+'articles/'+r.source+'/'])}));
const expectedGuide=thalassianGuide.map(g=>({title:g.title,links:g.links.map(l=>[l.label,l.href])}));
const events=thalassianChronology.flatMap(r=>r.events.map(e=>base+'history/#'+e.id));
const browser=await chromium.launch({headless:true,...(process.env.EM098_CHROMIUM_PATH?{executablePath:process.env.EM098_CHROMIUM_PATH}: {})});
const captures=[];
async function semantic(page,js){
 assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),slug);
 const groups=await page.locator('.national-fact-group').evaluateAll(gs=>gs.map(g=>({title:g.querySelector('h3').textContent,rows:[...g.querySelectorAll('tr')].map(r=>[r.querySelector('th').textContent,r.querySelector('td').textContent,r.querySelector('a').getAttribute('href')])})));
 assert.deepEqual(groups,expectedProfile);assert.equal(await page.locator('.national-media').count(),0);
 assert.equal(await page.locator('.toc li').count(),24);
 assert.equal(await page.locator(profileSel).getAttribute('aria-label'),'National profile');
 assert.equal(await page.locator('.national-reference-year').textContent(),'National profile · 1762 A.Di.');
 assert.equal(await page.locator('.national-profile-details summary').textContent(),'Extended national profile');
 assert.equal(await page.locator('.national-profile-details').evaluate(n=>n.open),true);
 assert.equal(await page.locator(chronoSel+' tbody tr').count(),17);
 const rows=await page.locator(chronoSel+' tbody tr').evaluateAll(rs=>rs.map(r=>[r.querySelector('th').textContent,r.querySelector('td a').textContent,r.querySelector('td div').textContent]));
 assert.deepEqual(rows,thalassianChronology.map(r=>[r.date,r.title,r.note]));
 assert.deepEqual(await page.locator(chronoSel+' tbody a').evaluateAll(a=>a.map(n=>n.getAttribute('href'))),events);
 assert.deepEqual(await page.locator(chronoSel+' tbody a').allTextContents(),thalassianChronology.flatMap(r=>r.events.map(e=>e.title)));
 for(const [sel,record] of [[govSel,thalassianOrganisation],[indSel,thalassianTechnology],[geoSel,thalassianGeography]]){
   assert.equal(await page.locator(sel+' .exhibit-title').textContent(),record.title);
   assert.equal(await page.locator(sel+' .thalassian-intro').textContent(),record.note);
   if(record.caveat)assert.equal(await page.locator(sel+' .thalassian-caveat').textContent(),record.caveat);
   assert.deepEqual(await page.locator(sel+' .exhibit-sources a').evaluateAll(a=>a.map(n=>[n.textContent,n.getAttribute('href')])),record.links.map(l=>[l.label,l.href]));
 }
 for(const [sel,items] of [[govSel+' .thalassian-institutions',thalassianOrganisation.items],[govSel+' .thalassian-succession',thalassianOrganisation.succession],[geoSel+' .thalassian-territories',thalassianGeography.items],[geoSel+' .thalassian-society',thalassianGeography.society],[indSel+' .thalassian-technology',thalassianTechnology.items]]){
   assert.deepEqual(await page.locator(sel+' > div.exhibit-node').evaluateAll(ns=>ns.map(n=>[n.querySelector('dt').textContent,n.querySelector('dd').textContent])),items.map(n=>[n.label,n.role]));
 }
 assert.equal(await page.locator(geoSel+' .exhibit-atlas a').getAttribute('href'),thalassianGeography.links[0].href);
 const guide=await page.locator(guideSel+' .thalassian-reference-group').evaluateAll(gs=>gs.map(g=>({title:g.querySelector('h3').textContent,links:[...g.querySelectorAll('a')].map(a=>[a.textContent,a.getAttribute('href')])})));
 assert.deepEqual(guide,expectedGuide);
 assert.equal(await page.locator('.prose '+guideSel).count(),0);
 assert.equal(await page.locator('.prose '+chronoSel).count(),js?1:0);
 assert.equal(await page.locator('.prose '+govSel).count(),js?1:0);
 assert.equal(await page.locator('.prose '+indSel).count(),js?1:0);
 assert.equal(await page.locator('.prose '+geoSel).count(),js?1:0);
 if(js){for(const [sel,target] of [[chronoSel,'historical-origins'],[govSel,'political-organisation'],[geoSel,'territorial-organisation'],[indSel,'economy-and-technology']])assert.equal(await page.locator(sel).evaluate(n=>n.closest('details.article-section').querySelector('summary h2').id),target);}
}
async function capture(page,prefix,width){
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}));});
 for(const [name,sel] of panels){
  const loc=page.locator(sel);await loc.scrollIntoViewIfNeeded();
  const box=await loc.boundingBox();assert.ok(box&&box.width>0&&box.height>0&&box.x>=-1&&box.x+box.width<=width+1,name+' contained');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),prefix+' page overflow');
  assert.ok(await loc.evaluate(n=>n.scrollWidth<=n.clientWidth+2),name+' panel overflow');
  const file=prefix+'-'+name+'.png',buf=await loc.screenshot({path:resolve(output,file),animations:'disabled'});
  const after=await loc.boundingBox();assert.ok(after&&Math.abs(box.width-after.width)<1.1&&Math.abs(box.height-after.height)<1.1,prefix+' stable capture');
  assert.ok(Math.abs(buf.readUInt32BE(16)-box.width)<=2&&Math.abs(buf.readUInt32BE(20)-box.height)<=2,file+' PNG dimensions');
  captures.push({file,panel:name,width,geometry:{width:box.width,height:box.height}});
 }
}
try{
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});const p=await nojs.newPage();assert.equal((await p.goto(origin+base+'articles/'+slug+'/')).status(),200);
 await semantic(p,false);
 for(const href of await p.locator([profileSel,guideSel,chronoSel,govSel,indSel,geoSel].map(s=>s+' a').join(',')).evaluateAll(a=>[...new Set(a.map(n=>n.href))])){
  const u=new URL(href),response=await nojs.request.get(u.origin+u.pathname);assert.equal(response.status(),200,href);
  if(u.hash){const body=await response.text();assert.ok(body.includes('id="'+u.hash.slice(1)+'"'),href+' fragment');}
 }
 await capture(p,'no-js-390',390);await nojs.close();
 for(const width of [320,390,768,1024,1440])for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,deviceScaleFactor:1});await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  assert.equal((await p.goto(origin+base+'articles/'+slug+'/')).status(),200);
  await p.locator('.article-layout[data-references-ready="true"][data-exhibits-ready="true"]').waitFor();await p.locator('.national-profile-details[data-profile-ready="true"]').waitFor();
  await p.evaluate(()=>document.fonts.ready);assert.equal(await p.locator('html').getAttribute('data-theme'),theme);
  assert.equal(await p.locator('.national-profile-details').evaluate(n=>n.open),width>=900);
  await p.evaluate(()=>{document.querySelectorAll('details.article-section').forEach(x=>x.open=true);document.querySelectorAll('.national-profile-details,.article-long-table').forEach(x=>x.open=true);});
  await semantic(p,true);await capture(p,width+'-'+theme,width);
  assert.deepEqual(errors,[]);await p.emulateMedia({media:'print'});for(const [,sel] of panels)assert.equal(await p.locator(sel+':visible').count(),1);
  await context.close();
 }
 assert.equal(captures.length,66);
 await writeFile(resolve(output,'manifest.json'),JSON.stringify({article:slug,profileRows:12,profileGroups:3,chronologyRows:17,chronologyAnchors:21,exhibits:3,referencePanels:4,specialistGroups:7,specialistLinks:21,scopeArticles:498,unchangedPublicRoutes:509,verifiedProductionMapRoutes:2,priorFlagshipsPreserved:7,baselinePublicRoutes:510,originalMarkup:'identical',configurations:10,noJavaScript:'passed',semanticChecks:'passed',captureGeometry:'passed',screenshots:captures.length,captures},null,2)+'\n');
 console.log('EM09.8: 12 facts, 17 chronology rows and 21 anchors, 3 contextual exhibits, 21 guide links, 498-article scope and 66 captures passed.');
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
