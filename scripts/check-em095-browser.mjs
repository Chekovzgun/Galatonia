// EM09.5: exact incremental scope, immutable earlier flagships, and focused rendered evidence.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,mkdir,readdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep,relative,join} from 'node:path';
import {createHash} from 'node:crypto';
import {parse,serializeOuter} from 'parse5';
import record from '../sources/editorial/em09-5-league-flagship.json' with { type:'json' };
import {chromium} from 'playwright';
import {historicalMapHash} from './em09-map-reconciliation.mjs';
import {historicalThalassianHash} from './em09-thalassian-preservation.mjs';
import em097 from '../sources/editorial/em09-7-mesomaic-flagship.json' with { type:'json' };
import em096 from '../sources/editorial/em09-6-dwarven-flagship.json' with { type:'json' };
import {leagueProfile,leagueChronology,leagueOrganisation,leagueTransformation,leagueGuide} from '../src/lib/league-reference-presentation.mjs';
const root=resolve('dist'),output=resolve('qa-em095'),base='/Galatonia/',slug='league-of-principalities';
await mkdir(output,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
// Freeze all 509 unaffected public pages and the original prose, infobox and contents of the pilot.
const sha=b=>createHash('sha256').update(b).digest('hex');
const target='articles/'+slug+'/index.html';
const routePaths=(await readdir(root,{recursive:true,withFileTypes:true})).filter(x=>x.isFile()&&x.name==='index.html').map(x=>relative(root,join(x.parentPath,x.name))).sort();
assert.equal(routePaths.length,510);assert.equal(routePaths.filter(x=>x.startsWith('articles/')).length,498);
const signature=[];let pilot;
for(const route of routePaths){
 const bytes=await readFile(resolve(root,route));const body=bytes.toString('utf8');const mapHash=historicalMapHash(route,sha(bytes));const historicalHash=historicalThalassianHash(route,mapHash);
 if(route===target)pilot=body;else signature.push(route+'\t'+(route==='articles/mesomaic-matriarchy/index.html'?em097.renderedPreservation.originalRouteSHA256:route==='articles/dwarven-city-states/index.html'?em096.renderedPreservation.originalRouteSHA256:historicalHash)+'\n');
 for(const [prior,key] of [['loretician-empire','loreticianRouteSHA256'],['misan-republic','misanRouteSHA256'],['cradle-parliament','cradleRouteSHA256'],['algonian-tri-city-kingdom','algonianRouteSHA256'],['archon-sphere','archonRouteSHA256']])if(route==='articles/'+prior+'/index.html')assert.equal(historicalHash,record.renderedPreservation[key],'accepted '+prior+' page exact historic signature (map separately validated)');
 for(const marker of ['id="league-specialist-guide"','id="exhibit-lp-iv01"','id="exhibit-lp-organisation"','id="exhibit-lp-transformation"','data-national-profile="league-of-principalities"'])assert.equal(body.split(marker).length-1,route===target?1:0,route+' exact scope '+marker);
}
assert.equal(signature.length,record.renderedPreservation.unchangedRoutes);
assert.equal(sha(signature.join('')),record.renderedPreservation.unchangedRouteSHA256,'EM09.5 historical signature preserved with approved subsequent pilot baseline hashes');
const find=(n,fn)=>fn(n)?n:(n.childNodes??[]).map(x=>find(x,fn)).find(Boolean);
const doc=parse(pilot);const cls=(n,c)=>n.attrs?.find(a=>a.name==='class')?.value.split(' ').includes(c);
const part={prose:find(doc,n=>n.tagName==='div'&&cls(n,'prose')),infobox:find(find(doc,n=>n.tagName==='aside'&&cls(n,'article-side')),n=>n.tagName==='dl'),contents:find(doc,n=>n.tagName==='nav'&&cls(n,'article-contents')),lead:find(doc,n=>n.tagName==='div'&&cls(n,'article-lead')),related:find(doc,n=>n.tagName==='section'&&n.attrs?.some(a=>a.name==='aria-labelledby'&&a.value==='related-heading'))};
assert.deepEqual(Object.fromEntries(Object.entries(part).map(([k,v])=>[k,sha(serializeOuter(v))])),record.renderedPreservation.articleOriginalMarkupSHA256);
console.log('EM09.5: 507 unchanged public HTML pages plus authorised subsequent baseline hashes and original pilot markup verified; two approved map renders verified against production; EM09.7 checks all 510 live routes.');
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
const profileSel='.national-profile',guideSel='#league-specialist-guide',chronoSel='#exhibit-lp-iv01',govSel='#exhibit-lp-organisation',geoSel='#exhibit-lp-transformation';
const panels=[['profile',profileSel],['chronology',chronoSel],['organisation',govSel],['transformation',geoSel],['guide',guideSel]];
const expectedProfile=leagueProfile.groups.map(g=>({title:g.title,rows:g.rows.map(r=>[r.label,r.value,base+'articles/'+r.source+'/'])}));
const expectedGuide=leagueGuide.map(g=>({title:g.title,links:g.links.map(l=>[l.label,l.href])}));
const events=leagueChronology.flatMap(r=>r.events.map(e=>base+'history/#'+e.id));
const browser=await chromium.launch({headless:true,...(process.env.EM095_CHROMIUM_PATH?{executablePath:process.env.EM095_CHROMIUM_PATH}: {})});
const captures=[];
async function semantic(page,js){
 assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),slug);
 const groups=await page.locator('.national-fact-group').evaluateAll(gs=>gs.map(g=>({title:g.querySelector('h3').textContent,rows:[...g.querySelectorAll('tr')].map(r=>[r.querySelector('th').textContent,r.querySelector('td').textContent,r.querySelector('a').getAttribute('href')])})));
 assert.deepEqual(groups,expectedProfile);assert.equal(await page.locator('.national-media').count(),0);
 assert.equal(await page.locator('.toc li').count(),22);
 assert.equal(await page.locator(profileSel).getAttribute('aria-label'),'Historical profile');
 assert.equal(await page.locator('.national-reference-year').textContent(),'Historical profile · Dissolved by 719 A.Di.');
 assert.equal(await page.locator('.national-profile-details summary').textContent(),'Extended historical profile');
 assert.equal(await page.locator('.national-profile-details').evaluate(n=>n.open),true);
 assert.equal(await page.locator(chronoSel+' tbody tr').count(),10);
 const rows=await page.locator(chronoSel+' tbody tr').evaluateAll(rs=>rs.map(r=>[r.querySelector('th').textContent,r.querySelector('td a').textContent,r.querySelector('td div').textContent]));
 assert.deepEqual(rows,leagueChronology.map(r=>[r.date,r.title,r.note]));
 assert.deepEqual(await page.locator(chronoSel+' tbody a').evaluateAll(a=>a.map(n=>n.getAttribute('href'))),events);
 for(const [selector,value] of [['.league-assembly strong',leagueOrganisation.assembly],['.league-assembly div',leagueOrganisation.assemblyRole],['.exhibit-edge',leagueOrganisation.relationship],['.league-princes strong',leagueOrganisation.princes],['.league-princes div',leagueOrganisation.princesRole],['.league-caveat',leagueOrganisation.caveat],['.exhibit-note:not(.league-caveat)',leagueOrganisation.note]])assert.equal(await page.locator(govSel+' '+selector).textContent(),value,selector);
 assert.deepEqual(await page.locator(govSel+' .exhibit-sources a').evaluateAll(a=>a.map(n=>n.getAttribute('href'))),leagueOrganisation.links.map(l=>l.href));
 for(const [selector,value] of [['.league-origin strong',leagueTransformation.origin],['.league-origin div',leagueTransformation.originRole],['.league-turning-point strong',leagueTransformation.turningPoint],['.league-turning-point div',leagueTransformation.turningPointRole],['.league-atlas-note',leagueTransformation.atlasNote],['.exhibit-note:not(.league-atlas-note)',leagueTransformation.note]])assert.equal(await page.locator(geoSel+' '+selector).textContent(),value,selector);
 assert.deepEqual(await page.locator(geoSel+' .league-outcomes li').evaluateAll(ns=>ns.map(n=>[n.querySelector('a').textContent,n.querySelector('a').getAttribute('href'),n.querySelector('div').textContent])),leagueTransformation.outcomes.map(c=>[c.label,c.href,c.role]));
 assert.deepEqual(await page.locator(geoSel+' .exhibit-sources a').evaluateAll(a=>a.map(n=>n.getAttribute('href'))),leagueTransformation.links.map(l=>l.href));
 const guide=await page.locator(guideSel+' .league-reference-group').evaluateAll(gs=>gs.map(g=>({title:g.querySelector('h3').textContent,links:[...g.querySelectorAll('a')].map(a=>[a.textContent,a.getAttribute('href')])})));
 assert.deepEqual(guide,expectedGuide);
 assert.equal(await page.locator('.prose '+guideSel).count(),0);
 assert.equal(await page.locator('.prose '+chronoSel).count(),js?1:0);
 assert.equal(await page.locator('.prose '+govSel).count(),js?1:0);
 assert.equal(await page.locator('.prose '+geoSel).count(),js?1:0);
 if(js){for(const [sel,target] of [[chronoSel,'historical-origins'],[govSel,'political-organisation'],[geoSel,'decline-and-dissolution']])assert.equal(await page.locator(sel).evaluate(n=>n.closest('details.article-section').querySelector('summary h2').id),target);}
}
async function capture(page,prefix,width){
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}));});
 for(const [name,sel] of panels){
  const loc=page.locator(sel);await loc.scrollIntoViewIfNeeded();
  const box=await loc.boundingBox();assert.ok(box&&box.width>0&&box.height>0&&box.x>=-1&&box.x+box.width<=width+1,name+' contained');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),prefix+' page overflow');
  const file=prefix+'-'+name+'.png',buf=await loc.screenshot({path:resolve(output,file),animations:'disabled'});
  const after=await loc.boundingBox();assert.ok(after&&Math.abs(box.width-after.width)<1.1&&Math.abs(box.height-after.height)<1.1,prefix+' stable capture');
  assert.ok(Math.abs(buf.readUInt32BE(16)-box.width)<=2&&Math.abs(buf.readUInt32BE(20)-box.height)<=2,file+' PNG dimensions');
  captures.push({file,panel:name,width,geometry:{width:box.width,height:box.height}});
 }
}
try{
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});const p=await nojs.newPage();assert.equal((await p.goto(origin+base+'articles/'+slug+'/')).status(),200);
 await semantic(p,false);
 for(const href of await p.locator([profileSel,guideSel,chronoSel,govSel,geoSel].map(s=>s+' a').join(',')).evaluateAll(a=>[...new Set(a.map(n=>n.href))])){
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
 assert.equal(captures.length,55);
 await writeFile(resolve(output,'manifest.json'),JSON.stringify({article:slug,profileRows:12,profileGroups:3,chronologyRows:10,chronologyAnchors:10,exhibits:2,referencePanels:3,specialistGroups:6,specialistLinks:19,scopeArticles:498,historicalSignatureRoutes:509,verifiedProductionMapRoutes:2,originalMarkup:'identical',configurations:10,noJavaScript:'passed',semanticChecks:'passed',captureGeometry:'passed',screenshots:captures.length,captures},null,2)+'\n');
 console.log('EM09.5: 12 facts, 10 chronology rows, 2 contextual exhibits, 19 guide links, 498-article scope and 55 captures passed.');
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
