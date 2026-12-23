// EM02 adds independent rendered checks and screenshots, without replacing ER03.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright';
import {nationalProfiles} from '../src/lib/national-profiles.mjs';
const expectedGroups=nationalProfiles['archon-sphere'].groups.map(g=>({title:g.title,rows:g.rows.map(r=>[r.label,r.value,'/Galatonia/articles/'+r.source+'/'])}));
async function verifyNationalProfile(page){
 const actual=await page.locator('.national-fact-group').evaluateAll(groups=>groups.map(g=>({title:g.querySelector('h3').textContent,rows:[...g.querySelectorAll('tr')].map(r=>[r.querySelector('th').textContent,r.querySelector('td').textContent,r.querySelector('a').getAttribute('href')])})));
 assert.deepEqual(actual,expectedGroups);
 assert.equal(await page.locator('.national-fact-list th[scope="row"]').count(),33);
 assert.equal(await page.locator('.national-fact-list td').count(),33);
 assert.equal(await page.locator('.national-fact-list[aria-labelledby]').count(),6);
}
const root=resolve('dist'),output=resolve('qa-em02'),base='/Galatonia/';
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
const browser=await chromium.launch({headless:true});const rows=[];
try{
 const nojs=await browser.newContext({javaScriptEnabled:false});
 const page=await nojs.newPage();await page.goto(origin+base+'articles/archon-sphere/');
 assert.equal(await page.locator('.article-side > dl > div').count(),6);
 assert.equal(await page.locator('.article-side dt').count(),6);
 await verifyNationalProfile(page);
 assert.equal(await page.locator('.national-profile-details').evaluate(n=>n.open),true);
 assert.equal(await page.locator('.national-media').count(),0);
 for(const link of await page.locator('.national-profile a').evaluateAll(ns=>ns.map(n=>n.href))) assert.equal((await nojs.request.get(link)).status(),200,link);
 // EM09.2 author-approved Misan profile; keep a negative control on an untouched national article.
 await page.goto(origin+base+'articles/misan-republic/');assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'misan-republic');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope="row"]').count(),12);assert.equal(await page.locator('.national-fact-list[aria-labelledby]').count(),3);
 await page.goto(origin+base+'articles/algonian-tri-city-kingdom/');assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'algonian-tri-city-kingdom');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope="row"]').count(),12);await page.goto(origin+base+'articles/league-of-principalities/');assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'league-of-principalities');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope="row"]').count(),12);await page.goto(origin+base+'articles/dwarven-city-states/');assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'dwarven-city-states');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope="row"]').count(),12);await page.goto(origin+base+'articles/mesomaic-matriarchy/');assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'mesomaic-matriarchy');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope="row"]').count(),12);await page.goto(origin+base+'articles/thalassian-concord/');assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'thalassian-concord');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope="row"]').count(),12);await page.goto(origin+base+'articles/arkos-empire/');assert.equal(await page.locator('.national-profile').count(),0);
 await nojs.close();
 for(const width of [320,390,768,1024,1440])for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,deviceScaleFactor:1});
  await context.addInitScript(t=>localStorage.setItem('galatonia-theme',t),theme);
  const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  assert.equal((await p.goto(origin+base+'articles/archon-sphere/')).status(),200);
  await p.locator('.article-layout[data-references-ready="true"]').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('html').getAttribute('data-theme'),theme);
  const profile=p.locator('.national-profile-details');
  await p.locator('.national-profile-details[data-profile-ready="true"]').waitFor();
  assert.equal(await p.locator('.article-side dt').count(),6);
  await verifyNationalProfile(p);
  assert.equal(await profile.evaluate(n=>n.open),width>=900);
  const prefix=width+'-'+theme;
  await p.screenshot({path:resolve(output,prefix+'-initial.png'),animations:'disabled'});
  await profile.evaluate(n=>n.open=true);
  const metrics=await p.locator('.national-profile').evaluate(n=>({
    width:document.documentElement.scrollWidth,viewport:innerWidth,
    rows:[...n.querySelectorAll('.national-fact-list th,.national-fact-list td')].map(x=>{const a=x.getBoundingClientRect();const s=getComputedStyle(x);return {left:a.left,right:a.right,width:a.width,font:parseFloat(s.fontSize)};}),
    panel:n.getBoundingClientRect().toJSON()
  }));
  assert.ok(metrics.width<=width+2);assert.equal(metrics.rows.length,66);
  assert.ok(metrics.panel.left>=0&&metrics.panel.right<=width+1);
  for(const r of metrics.rows)assert.ok(r.width>0&&r.left>=metrics.panel.left-1&&r.right<=metrics.panel.right+1&&r.font>=14);
  assert.deepEqual(errors,[]);
  await p.locator('.article-side').screenshot({path:resolve(output,prefix+'-profile.png'),animations:'disabled'});
  rows.push({width,theme,initial:prefix+'-initial.png',profile:prefix+'-profile.png',metrics});
  await context.close();
 }
 await writeFile(resolve(output,'manifest.json'),JSON.stringify({configurations:rows.length,screenshots:rows.length*2,noJavaScript:'passed',nationalProfileGroups:6,nationalProfileRows:33,rows},null,2));
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
