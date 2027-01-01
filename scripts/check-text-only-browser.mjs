import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const root = resolve('dist-public'), evidence = resolve('qa-text-only');
const base = '/Galatonia/';
const mime = { '.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm' };
const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost');
    if (!url.pathname.startsWith(base)) return res.writeHead(404).end();
    let p = resolve(root,decodeURIComponent(url.pathname.slice(base.length)));
    if (p !== root && !p.startsWith(root+sep)) return res.writeHead(403).end();
    if ((await stat(p)).isDirectory()) p=resolve(p,'index.html');
    res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream'}).end(await readFile(p));
  } catch { res.writeHead(404).end(); }
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+server.address().port;
const manifest=JSON.parse(await readFile(resolve(evidence,'withdrawal-manifest.json'),'utf8'));
const routes=Object.keys(manifest.routes);
assert.equal(manifest.publicCodices,524);
assert.equal(routes.length,536);
const sample=[
  'index.html','geography/index.html','archives/index.html',
  ...['archon-sphere','archon-armed-forces','archon-territories','atlas-of-the-known-world',
      'flag-of-the-archon-sphere','archon-military-ranks-and-uniforms','8th-colour-company',
      'loretician-empire','misan-republic','cradle-parliament','algonian-tri-city-kingdom',
      'league-of-principalities','dwarven-city-states','mesomaic-matriarchy','thalassian-concord',
      'loretician-imperial-government','imperial-matriarch-of-loreticia','loretician-imperial-council','loretician-imperial-chancery',
      'lorelei-conclaves','lumos','high-elves','loretician-military-institutions',
      'world-tree','loretician-imperial-house','loretician-imperial-succession-and-regency','loretician-aristocracy','loretician-territorial-domains','imperial-subjecthood-in-loreticia','loretician-imperial-law-and-courts','civil-and-professional-life-in-loreticia','loretician-economic-governance','loretician-commerce-and-labour','loretician-magical-industrial-production','loretician-education-and-scholarly-life','loretician-magical-professions-and-institutions','religious-life-in-loreticia','loretician-imperial-defence-and-command','loretician-mage-corps','loretician-military-service-and-support','industrial-development-and-technical-exchange','continental-industrial-interdependence','mana-density-mapping','elves','world-tree-worship','gorgonian-faith','formulaic-magic','loretician-artillery-and-military-magic','loretician-foreign-policy','loretician-diplomatic-institutions','loretician-relations-with-gnomish-and-dwarven-civilisations','archon-loretician-relations','the-uneasy-peace','loretician-regional-geography','loretician-settlements-and-urban-life','loretician-regional-identities-and-communities','direwolf-forests','aglecian-mountain-range','geography-of-the-known-world']
    .map(slug=>'articles/'+slug+'/index.html')
];
const url=route=>origin+base+route.replace(/index\.html$/,'');
const browser=await chromium.launch({headless:true});
const errors=[], mediaRequests=[], captures=[];
const councilRoute='articles/archon-sphere/index.html';
const councilChart='#exhibit-as-iv01[data-exhibit-id="AS-IV01"] .exhibit-chart';
const expectedCouncil=[['Humans','36 · 30%','24','12'],['Ordinary Elves','30 · 25%','20','10'],['High Elves','18 · 15%','12','6'],['Dwarves','18 · 15%','12','6'],['Gnomes','18 · 15%','12','6']];
async function verifyCouncil(page, route, enhanced=true){
  assert.equal(await page.locator('.exhibit-chart').count(),route===councilRoute?1:0,route);
  if(route!==councilRoute)return;
  if(enhanced){
    await page.locator('.article-layout[data-exhibits-ready="true"]').waitFor();
    const section=page.locator('details.article-section').filter({has:page.locator('#exhibit-as-iv01')});
    assert.equal(await section.count(),1,'Council chart placed in article section');
    if(await section.getAttribute('open')===null)await section.locator(':scope > summary').click();
  }
  const chart=page.locator(councilChart);
  assert.equal(await chart.count(),1,'exact Council chart');
  assert.deepEqual(await chart.locator('.exhibit-bar-row').evaluateAll(rows=>rows.map(row=>[
    row.querySelector('.exhibit-bar-label span').textContent.trim(),
    row.querySelector('.exhibit-bar-label strong').textContent.trim(),
    row.querySelector('.exhibit-track .territorial').textContent.trim(),
    row.querySelector('.exhibit-track .community').textContent.trim()
  ])),expectedCouncil);
  assert.equal(await chart.locator('.exhibit-total').textContent(),'120 ordinary voting seats');
  assert.equal(await page.locator('#exhibit-as-iv01 .exhibit-table').count(),1,'accessible data table');
  assert.ok(await chart.isVisible(),'Council chart visible');
  assert.equal(await chart.locator('.exhibit-track').evaluateAll(tracks=>tracks.every(t=>t.getBoundingClientRect().width>0)),true,'bars have rendered widths');
}
let visits=0;
try {
  // Test the actual deployment tree at both phone and desktop widths.
  for (const width of [1440,390]) {
    const ctx=await browser.newContext({viewport:{width,height:900}});
    const page=await ctx.newPage();
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('request',r=>{if((r.resourceType()==='image'||r.resourceType()==='media')&&!r.url().startsWith('data:image/svg+xml'))mediaRequests.push(r.url());});
    for(const route of routes){
      const res=await page.goto(url(route),{waitUntil:'domcontentloaded'});
      assert.equal(res.status(),200,route);
      const state=await page.evaluate(()=>({
        headings:document.querySelectorAll('h1').length,
        media:document.querySelectorAll('main img, main picture, main svg, main canvas, main object, main embed, main video').length,
        diagrams:document.querySelectorAll('.exhibit-node, .exhibit-government, .atlas-viewport, .contextual-artwork-collection').length,
        overflow:document.documentElement.scrollWidth>innerWidth+2
      }));
      assert.equal(state.headings,1,route);
      assert.equal(state.media,0,route);
      assert.equal(state.diagrams,0,route);
      assert.equal(state.overflow,false,route+' '+width+'px');
      await verifyCouncil(page,route);
      visits++;
      if(sample.includes(route)){
        const slug=route.replace(/\/index\.html$/,'').replace(/\//g,'-').replace(/\.html$/,'');
        for(const theme of ['light','dark']){
          // The same visible control and persistent preference used by readers.
          const toggle=page.getByRole('button',{name:'Toggle dark reading mode'});
          await toggle.waitFor({state:'visible'});
          if((await toggle.getAttribute('aria-pressed')==='true')!==(theme==='dark')) await toggle.click();
          assert.equal(await toggle.getAttribute('aria-pressed'),String(theme==='dark'));
          const file=slug+'-'+width+'-'+theme+'.png';
          await page.screenshot({path:resolve(evidence,file),fullPage:false,animations:'disabled'});
          captures.push(file);
          if(['loretician-imperial-government','imperial-matriarch-of-loreticia','loretician-imperial-council','loretician-imperial-chancery','loretician-imperial-house','loretician-imperial-succession-and-regency','loretician-aristocracy','loretician-territorial-domains','imperial-subjecthood-in-loreticia','loretician-imperial-law-and-courts','civil-and-professional-life-in-loreticia','loretician-economic-governance','loretician-commerce-and-labour','loretician-magical-industrial-production','loretician-education-and-scholarly-life','loretician-magical-professions-and-institutions','religious-life-in-loreticia','loretician-imperial-defence-and-command','loretician-mage-corps','loretician-military-service-and-support','loretician-foreign-policy','loretician-diplomatic-institutions','loretician-relations-with-gnomish-and-dwarven-civilisations','loretician-regional-geography','loretician-settlements-and-urban-life','loretician-regional-identities-and-communities'].some(id=>route==='articles/'+id+'/index.html')){
            const expand=page.getByRole('button',{name:'Expand all sections'});
            if(await expand.isVisible()) await expand.click();
            assert.equal(await page.locator('details.article-section:not([open])').count(),0,'all selected Loretician article sections expanded');
            const full=slug+'-'+width+'-'+theme+'-full.png';
            await page.screenshot({path:resolve(evidence,full),fullPage:true,animations:'disabled'});
            captures.push(full);
          }
          if(route===councilRoute){
            const chartFile='council-representation-'+width+'-'+theme+'.png';
            await page.locator('#exhibit-as-iv01').screenshot({path:resolve(evidence,chartFile),animations:'disabled'});
            captures.push(chartFile);
          }
        }
      }
    }
    await ctx.close();
  }
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});
  const p=await nojs.newPage();
  for(const route of sample){
    assert.equal((await p.goto(url(route))).status(),200);
    assert.equal(await p.locator('main img, main svg, main picture, main canvas, main object, main embed, main video').count(),0,route);
    await verifyCouncil(p,route,false);
    if(route===councilRoute){
      const chartFile='council-representation-390-no-js.png';
      await p.locator('#exhibit-as-iv01').screenshot({path:resolve(evidence,chartFile)});
      captures.push(chartFile);
    }
    const file=route.replace(/\/index\.html$/,'').replace(/\//g,'-').replace(/\.html$/,'')+'-390-no-js.png';
    await p.screenshot({path:resolve(evidence,file),fullPage:false});
    captures.push(file);
  }
  await nojs.close();

  const search=await browser.newPage();
  await search.goto(origin+base+'search/');
  await search.locator('.pagefind-ui__search-input').waitFor({timeout:30000});
  const result=await search.evaluate(async()=>{
    const pf=await import('/Galatonia/pagefind/pagefind.js');
    await pf.options({baseUrl:'/Galatonia/',bundlePath:'/Galatonia/pagefind/'});
    const catalogue=await pf.search(null,{filters:{Type:'Article'}});
    const docs=await Promise.all(catalogue.results.map(r=>r.data()));
    const hits={};
    for(const q of ['Archon Sphere','Loretician Empire','Thalassian Concord','Concordant Calendar','Loretician Imperial Government','Imperial Matriarch of Loreticia','Loretician Imperial Council','Loretician Imperial Chancery','Loretician Imperial House','Loretician Imperial Succession and Regency','Loretician Aristocracy','Loretician Territorial Domains','Imperial Subjecthood in Loreticia','Loretician Imperial Law and Courts','Civil and Professional Life in Loreticia','Loretician Economic Governance','Loretician Commerce and Labour','Loretician Magical-Industrial Production','Loretician Education and Scholarly Life','Loretician Magical Professions and Institutions','Religious Life in Loreticia','Loretician Imperial Defence and Command','Loretician Mage Corps','Loretician Military Service and Support','Loretician Foreign Policy','Loretician Diplomatic Institutions','Loretician Relations with Gnomish and Dwarven Civilisations','Loretician Regional Geography','Loretician Settlements and Urban Life','Loretician Regional Identities and Communities']){
      const r=await pf.search(q);
      hits[q]=(await Promise.all(r.results.slice(0,10).map(x=>x.data()))).map(x=>x.meta?.title);
    }
    return {count:docs.length,images:docs.filter(d=>d.meta?.image).length,hits};
  });
  assert.equal(result.count,524);
  assert.equal(result.images,0,'search index contains withdrawn visual metadata');
  for(const [q,hits] of Object.entries(result.hits))assert.ok(hits.includes(q),q+' search result missing');
  await search.close();
  assert.deepEqual(errors,[],'browser script errors');
  assert.deepEqual(mediaRequests,[],'browser loaded visual assets');
  await writeFile(resolve(evidence,'browser-validation.json'),JSON.stringify({visits,noJavaScriptRoutes:sample.length,captures,councilDataChart:{route:councilRoute,rows:expectedCouncil,verifiedAtWidths:[1440,390],noJavaScript:true},search:result,mediaRequests,errors},null,2)+'\n');
  console.log('Verified',visits,'actual publication route visits,',captures.length,'rendered captures, no visual assets, and 524 searchable codices.');
} finally {
  await browser.close();
  await new Promise(done=>server.close(done));
}
