// R09: exercise the actual generated Pagefind index and UI in Chromium.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';
import { checkReferenceTools } from './check-reference-browser.mjs';
import { checkDesktopLayout } from './check-desktop-browser.mjs';
import { checkMobileLayout } from './check-mobile-browser.mjs';
import { checkER11Tables } from './check-er11-tables-browser.mjs';
import { checkER11Typography } from './check-er11-typography-browser.mjs';
import { checkER11Illustrations } from './check-er11-illustrations-browser.mjs';
import { checkER11Navigation } from './check-er11-navigation-browser.mjs';
import { checkER11Themes } from './check-er11-themes-browser.mjs';
import { checkReadingModes } from './check-reading-browser.mjs';
import { checkWholeSite } from './check-whole-site-browser.mjs';
const root = fileURLToPath(new URL('../dist/', import.meta.url));
const base = '/Galatonia/';
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const server = createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost');
    if (!url.pathname.startsWith(base)) {res.writeHead(404).end(); return;}
    let path = resolve(root,decodeURIComponent(url.pathname.slice(base.length)));
    if (path !== resolve(root) && !path.startsWith(resolve(root)+sep)) {res.writeHead(403).end(); return;}
    if ((await stat(path)).isDirectory()) path = resolve(path,'index.html');
    const bytes = await readFile(path);
    res.writeHead(200,{'Content-Type':mime[extname(path)] || 'application/octet-stream'}).end(bytes);
  } catch {res.writeHead(404).end();}
});
await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
let browser;
try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({headless:true});
  const page = await browser.newPage();
  await page.goto(origin+base+'search/');
  await page.locator('.pagefind-ui__search-input').waitFor({timeout:20000});
  const result = await page.evaluate(async () => {
    const pf = await import('/Galatonia/pagefind/pagefind.js');
    await pf.options({baseUrl:'/Galatonia/',bundlePath:'/Galatonia/pagefind/'});
    const catalogue = await pf.search(null,{filters:{Type:'Article'}});
    const docs = await Promise.all(catalogue.results.map(x=>x.data()));
    const queries = ['Aux Letter Sender','Concordant Calendar','Algion','Ka12 RICA','Thalassian Concord','World Tree','Communications Technology','Magical Visual Transmission','Magical Firearm Engineering','Magical Artillery Ammunition','Anti-Armour Technology','Weight-Reduction Technology','Formulaic Computation','Remote Machinery and Control','Mana Density Mapping','Archon Aerial Forces','Archon Maritime Forces','Archon Military Personnel and Recruitment','Richvern Military Academy','Archon Military Training and Education','Archon Military Support Institutions','Archon Divisional Support Regiment','Archon Corps Sustainment Regiment','Archon Specialised Support Battalions','Archon Armoured Vehicles','Archon Armoured Battalion','Archon Artillery Battalion','Archon Military Identity and Traditions','Archon Land Forces','Fa-97 Pattern Landship','Fa-33 Iron Hull','Fa-42 Boars','Fa-97c','Fa-97a','Fa-18 Rampart','Fa-97b','Fc-12 Reed','Fc-24 Stoneback','Fc-51 Courier','Fx-08 Feather','Fx-16 Lantern','Fx-21 Atlas','Ka63 Yukon Field Artillery Pattern 1608','Ka81 Tebetlin Heavy Field Gun','Ka116 Swindon Long Range Artillery Platform','Ka204 Stonebell','Archon Military Manufacturers','Yukon Artillery Works','Rothschild Arms Company','Tebetlin Engineering Company','Rudinsger Precision Industries','Swindon Mechanical Works','Kesselmann Motor Works','Varnholt Industrial Company','Archon Military Aircraft','A-06 Larkspur','A-19 Glasswing','A-38 Morrow','A-44 Stormglass','A-31 Vigil','A-52 Longwake','A-61 Wayfarer','Avren Aeronautical Works','Nessel & Vale Aviation','Archon Aerial Squadrons and Flights','Archon Aviation Groups','Archon Air Station Establishments','Archon Aviation Training Establishments','Archon Military Watercraft','Dunmere Riverworks','V-04 Waypost','V-17 Lockward','V-26 Watchreed','V-32 Ferryhand','V-41 Millback','V-45 Loadmere','V-53 Crosswell','Archon Maritime Flotillas and Detachments','Archon Waterway Commands','Archon River Stations','Archon Maritime Training Establishments','Archon Industrial Supply','Drevik Commercial Motors','Orlenschau Optical Company','Halden & Rusk Electrical','Miravell Inscription Laboratories','Alderwick Energy Instruments','Brannock Textile Cooperative','Archon Enlisted Career Progression','Archon Officer Career Development','Archon Land Forces Training Establishments','Archon Military Honours and Decorations','Archon Campaign and Service Medals','Archon Formation Honours','Named Formations of the Archon Armed Forces','27th Assault Company','Garuda Rifles','11th Rodrot Rifles','8th Colour Company','14th Kestrel Squadron','6th Lockkeepers Flotilla','19th Valour Battalion','34th Alder Battalion','12th Ironbound Battalion','41st Thunderbell Battalion','7th Concord Regiment','23rd Thornwood Regiment','3rd Bastion Division','9th Embercrest Division','II Crownshield Corps','5th Skylark Aviation Group','3rd Stillwater Waterway Command','Fornstein Defence House','Valour Barracks','Harrowmere Training Grounds','Westmere Air Station','Stillbank River Station','Keldran Central Stores','Archon Military Installations','Edric Veyr','Maereth Voss','Dr. Levina Lorkurt','Celene Arkwright','Dorren Feldrik','Elara Renn','Mira Dalen','Distinguished Personnel of the Archon Armed Forces','First Loretician–Archon War','Second Loretician–Archon War','Lorraine Voltrune','Samuel Tarson','Ferida Korilane'];
    const hits = {};
    for (const q of queries) {
      const s = await pf.search(q);
      hits[q] = (await Promise.all(s.results.slice(0,10).map(x=>x.data()))).map(d=>({url:d.url,title:d.meta?.title}));
    }
    // Pagefind falls back to word prefixes for ordinary searches. Use exact
    // phrase matching to test a genuinely absent phrase, independently of that feature.
    const absent = await pf.search('"galatoniazznonexistentquery"');
    return {docs:docs.map(d=>({url:d.url,title:d.meta?.title,content:d.content})),hits,absent:absent.results.length};
  });
  const expected = (await readdir(new URL('../src/content/articles/',import.meta.url))).filter(n=>n.endsWith('.md')).map(n=>base+'articles/'+n.slice(0,-3)+'/').sort();
  const normalize = url => new URL(url,origin).pathname.replace(/index\.html$/,'').replace(/\/?$/,'/');
  const expansion = JSON.parse(await readFile(new URL('../sources/editorial/expansion-ledger.json',import.meta.url),'utf8')).articles;
  assert.equal(expected.length,145+Object.keys(expansion).length);
  assert.deepEqual(result.docs.map(d=>normalize(d.url)).sort(),expected,'exact indexed article roster');
  for(const doc of result.docs) {
    assert.ok(doc.title?.trim(),'missing result title: '+doc.url);
    assert.doesNotMatch(doc.content || '',/More related articles|Skip to content|Browse encyclopaedia/i,doc.url+': index contamination');
  }
  const targets = {'Aux Letter Sender':'aux-letter-sender','Concordant Calendar':'concordant-calendar','Algion':'algion','Ka12 RICA':'ka12-rica','Thalassian Concord':'thalassian-concord','World Tree':'world-tree','Communications Technology':'communications-technology','Magical Visual Transmission':'magical-visual-transmission','Magical Firearm Engineering':'magical-firearm-engineering','Magical Artillery Ammunition':'magical-artillery-ammunition','Anti-Armour Technology':'anti-armour-technology','Weight-Reduction Technology':'weight-reduction-technology','Formulaic Computation':'formulaic-computation','Remote Machinery and Control':'remote-machinery-and-control','Mana Density Mapping':'mana-density-mapping'};
  for (const [query,id] of Object.entries(targets)) {
    const target = base+'articles/'+id+'/';
    assert.ok(result.hits[query].some(d=>normalize(d.url)===target),query+': article absent from first ten results: '+JSON.stringify(result.hits[query]));
    console.log(query+': result position '+(1+result.hits[query].findIndex(d=>normalize(d.url)===target)));
  }
  assert.equal(result.absent,0,'absent exact query should yield no results');
  console.log('Verified zero results for an absent exact query.');
  await page.locator('.pagefind-ui__search-input').fill('Aux Letter Sender');
  const link = page.locator('#search a[href*="/articles/aux-letter-sender/"]').first();
  await link.waitFor({timeout:20000});
  await link.click();
  await page.waitForURL(url=>normalize(url.href)===base+'articles/aux-letter-sender/');
  assert.match(await page.locator('h1').textContent(),/Aux Letter Sender/);
  console.log('Verified '+expected.length+' indexed article pages, representative search queries, no-result behaviour, and actual UI navigation at the project base URL.');
  // UX08 — exercise the real index and actual section links at mobile width.
  await page.setViewportSize({width:390,height:844});
  await page.goto(origin+base+'search/');
  const input=page.locator('.pagefind-ui__search-input');
  await input.waitFor({timeout:20000});
  const phrase='"Purchased commissions were abolished"';
  const sectionResult=await page.evaluate(async query=>{
    const pf=await import('/Galatonia/pagefind/pagefind.js');
    await pf.options({baseUrl:'/Galatonia/',bundlePath:'/Galatonia/pagefind/'});
    const results=await pf.search(query);
    const docs=await Promise.all(results.results.map(result=>result.data()));
    const flagship=docs.find(doc=>new URL(doc.url,location.origin).pathname.endsWith('/articles/archon-armed-forces/'));
    return flagship?.sub_results?.find(sub=>sub.url.endsWith('#reconstruction-and-professionalisation'))?.url;
  },phrase);
  assert.ok(sectionResult,'Indexed historical subsection must have a stable anchor');
  await input.fill(phrase);
  const subsection=page.locator('#search a[href*="/articles/archon-armed-forces/"][href$="#reconstruction-and-professionalisation"]').first();
  await subsection.waitFor({timeout:20000});
  await subsection.click();
  await page.waitForURL(url=>url.hash==='#reconstruction-and-professionalisation');
  await page.locator('.prose[data-sections-ready="true"]').waitFor();
  const historical=page.locator('#reconstruction-and-professionalisation');
  assert.ok(await historical.isVisible());
  assert.equal(await historical.evaluate(n=>n.closest('details.article-section').open),true);
  assert.ok(await page.getByText('Purchased commissions were abolished.',{exact:false}).first().isVisible());
  // A direct table-heading link also opens the reference nested inside its section.
  await page.goto(origin+base+'articles/archon-military-ranks-and-uniforms/#enlisted-insignia');
  await page.locator('.article-layout[data-references-ready="true"]').waitFor();
  const rankPanel=page.locator('#enlisted-insignia').locator('xpath=ancestor::details[contains(@class,"article-section")]');
  assert.equal(await rankPanel.evaluate(n=>n.open),true);
  assert.ok(await rankPanel.locator('.article-long-table table').first().isVisible());
  await page.goto(origin+base+'articles/fa-97-pattern-landship/#article-facts');
  await page.locator('.article-layout[data-references-ready="true"]').waitFor();
  assert.equal(await page.locator('.article-facts-more').evaluate(n=>n.open),true);
  assert.ok(await page.locator('.article-facts-more').getByText('8 km/h',{exact:true}).isVisible());
  console.log('Verified indexed section sub-results, actual mobile search navigation, nested reference table and infobox fragment reveal.');
  await checkReferenceTools(browser, origin, base);
  await checkDesktopLayout(browser, origin, base);
  await checkMobileLayout(browser, origin, base);
  await checkER11Tables(browser, origin, base);
  await checkER11Typography(browser, origin, base);
  await checkER11Illustrations(browser, origin, base);
  await checkER11Navigation(browser, origin, base);
  await checkER11Themes(browser, origin, base);
  await checkReadingModes(browser, origin, base);
  await checkWholeSite(browser, origin, base);
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
