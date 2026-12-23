import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {dwarvenProfile,dwarvenChronology,dwarvenOrganisation,dwarvenManufacturing,dwarvenGeography,dwarvenGuide} from '../src/lib/dwarven-reference-presentation.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const article=s=>'src/content/articles/'+s+'.md';
const record=JSON.parse(read('sources/editorial/em09-6-dwarven-flagship.json'));
const baseline='a2f929c4665916c66ea2c1af5d68d023f9acb97d';
const accepted='33cdbfb1470b4d56796be5fa65affafaf044d4cb';
// CI 524 accepted; EM09.7 independently verifies the whole live delta.
test('EM09.6 exact authorised Dwarven-only scope, all original sources, artwork and previously accepted flagships preserved',()=>{
 assert.equal(record.baseline,'65eae138786804d759db8282d01a0b62ad403a5d');assert.equal(record.baselineTree,baseline);assert.equal(record.baselineCI,523);
 if(process.env.CI)assert.equal(git('rev-parse',record.baseline+'^{tree}'),baseline);
 const allowed=['.github/workflows/pages.yml','scripts/check-em02-browser.mjs','scripts/check-em05-browser.mjs',...['091','092','093','094','095','096'].map(n=>'scripts/check-em'+n+'-browser.mjs'),'scripts/check-whole-site-browser.mjs','sources/editorial/em09-6-dwarven-flagship.json','src/components/DwarvenCivilisationProfile.astro','src/components/DwarvenReferences.astro','src/components/DwarvenSpecialistGuide.astro','src/lib/dwarven-reference-presentation.mjs','src/pages/articles/[...id].astro','tests/em09-5-league-flagship.test.mjs','tests/em09-6-dwarven-flagship.test.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);assert.deepEqual(git('diff','--name-only',baseline,accepted,'--').split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',baseline,accepted,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','src/components/NationalProfile.astro','src/components/LoreticianNationalReferences.astro','src/components/LoreticianSpecialistGuide.astro','src/lib/loretician-reference-presentation.mjs','sources/editorial/em09-1-loretician-flagship.json','src/components/MisanNationalReferences.astro','src/components/MisanSpecialistGuide.astro','src/lib/misan-reference-presentation.mjs','sources/editorial/em09-2-misan-flagship.json','src/components/CradleInstitutionalProfile.astro','src/components/CradleNationalReferences.astro','src/components/CradleSpecialistGuide.astro','src/lib/cradle-reference-presentation.mjs','sources/editorial/em09-3-cradle-flagship.json','src/components/AlgonianNationalReferences.astro','src/components/AlgonianSpecialistGuide.astro','src/lib/algonian-reference-presentation.mjs','sources/editorial/em09-4-algonian-flagship.json','src/components/LeagueHistoricalProfile.astro','src/components/LeagueHistoricalReferences.astro','src/components/LeagueSpecialistGuide.astro','src/lib/league-reference-presentation.mjs','sources/editorial/em09-5-league-flagship.json'),'');
 assert.equal(git('ls-tree','-r','--name-only',baseline,'src/content/articles').split('\n').length,498);
 assert.equal(blob(read(article(record.article))),record.articleBlob);assert.equal(record.article,'dwarven-city-states');assert.equal(read(article(record.article)).split('\n').filter(l=>/^#{2,3} /.test(l)).length,29);
 for(const [p,expected] of Object.entries(record.sourceBlobs)){assert.equal(blob(read(p)),expected,p);assert.equal(git('rev-parse',baseline+':'+p),expected,p);}
 const template='src/pages/articles/[...id].astro';let live=git('show',accepted+':'+template);
 const additions=["import DwarvenCivilisationProfile from '../../components/DwarvenCivilisationProfile.astro';\nimport DwarvenReferences from '../../components/DwarvenReferences.astro';\nimport DwarvenSpecialistGuide from '../../components/DwarvenSpecialistGuide.astro';\nimport { dwarvenProfile } from '../../lib/dwarven-reference-presentation.mjs';\n","{entry.id === 'dwarven-city-states' && <DwarvenReferences />}","{entry.id === 'dwarven-city-states' && <DwarvenSpecialistGuide />}"];
 for(const a of additions){assert.equal(live.split(a).length,2);live=live.replace(a,'');}
 live=live.replace("entry.id === 'league-of-principalities' ? leagueProfile : entry.id === 'dwarven-city-states' ? dwarvenProfile : undefined","entry.id === 'league-of-principalities' ? leagueProfile : undefined");
 live=live.replace("entry.id === 'dwarven-city-states' ? <DwarvenCivilisationProfile profile={nationalProfile} /> : <NationalProfile profile={nationalProfile} />","<NationalProfile profile={nationalProfile} />");
 assert.equal(live,git('show',baseline+':'+template),'only approved Dwarven opt-in');
 const workflow=git('show',accepted+':.github/workflows/pages.yml');assert.match(workflow,/run: node scripts\/check-em096-browser\.mjs/);assert.match(workflow,/path: qa-em096\//);
 assert.equal(workflow.replace(/      - name: Run EM09\.6 Dwarven flagship visual checks\n[\s\S]*?(?=      - name: Preserve EM05 national exhibit evidence)/,'').trimEnd(),git('show',baseline+':.github/workflows/pages.yml'),'only additional QA stages');
 const whole=git('show',accepted+':scripts/check-whole-site-browser.mjs');
 assert.equal(whole.replace("  const em096=JSON.parse(await readFile(new URL('../sources/editorial/em09-6-dwarven-flagship.json',import.meta.url),'utf8'));\n",'').replace('...em095.allowedPaths,...em096.allowedPaths','...em095.allowedPaths').replace("'league-of-principalities','dwarven-city-states','mermaids'","'league-of-principalities','mermaids'").trimEnd(),git('show',baseline+':scripts/check-whole-site-browser.mjs'),'only additional allowlist and risk sample');
 assert.deepEqual([record.canonicalCodices,record.publicRoutes,record.artworkPlacements,record.captionedVisualPlacements],[498,510,145,146]);
 assert.deepEqual(record.release,{AS10:'closed',newCanon:false,productionUnchanged:true,releaseRequiresSeparateAuthorApproval:true,civilianStateEmblem:'deferred',officialSeal:'deferred',outstandingArtworkMasterRecovery:11});
 const importLine="import em096 from '../sources/editorial/em09-6-dwarven-flagship.json' with { type:'json' };";
 const substitute="route==='articles/dwarven-city-states/index.html'?em096.renderedPreservation.originalRouteSHA256:";
 for(const [n,count] of [['091',504],['092',505],['093',506],['094',507],['095',508]]){
   const p='scripts/check-em'+n+'-browser.mjs';let expected=git('show',baseline+':'+p);
   expected=expected.replace("import {chromium} from 'playwright';","import {chromium} from 'playwright';\n"+importLine);
   expected=n==='095'?expected.replace("else signature.push(route+'\\t'+sha(bytes)+'\\n');","else signature.push(route+'\\t'+("+substitute+"sha(bytes))+'\\n');"):expected.replace("else signature.push(route+'\\t'+(","else signature.push(route+'\\t'+("+substitute);
   expected=expected.replace(/record\.renderedPreservation\.unchangedRouteSHA256,'[^']+'/, "record.renderedPreservation.unchangedRouteSHA256,'EM09."+n.at(-1)+" historical signature preserved with approved subsequent pilot baseline hashes'");
   expected=expected.replace(/console\.log\('EM09\.[12345]: [^\n]+original [^\n]+verified[^\n]*'\);/,"console.log('EM09."+n.at(-1)+": "+count+" unchanged public HTML pages plus authorised subsequent baseline hashes and original pilot markup verified; EM09.6 checks all other 509 routes.');");
   assert.equal(git('show',accepted+':'+p),expected,p+' earlier gates unchanged');
 }
 for(const n of ['02','05']){
   const p='scripts/check-em'+n+'-browser.mjs',prior=git('show',baseline+':'+p);
   const prefix="await page.goto(origin+base+'articles/dwarven-city-states/');";
   const next="await page.goto(origin+base+'articles/mesomaic-matriarchy/');";
   const positive=n==='02'?"assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'dwarven-city-states');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope=\"row\"]').count(),12);":"assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['DCS-IV01','DCS-ORG','DCS-IND','DCS-GEO']);";
   assert.equal(git('show',accepted+':'+p),prior.replace(prefix,prefix+positive+next),'positive Dwarven gate; untouched Mesomaic negative control');
 }
});
test('EM09.6 source-backed civilisation profile, 18 chronology anchors, three exhibits and 22 specialist destinations',()=>{
 assert.equal(dwarvenProfile.referenceYear,'1762 A.Di.');assert.equal(dwarvenProfile.groups.length,3);assert.equal(dwarvenProfile.media.length,0);
 const rows=dwarvenProfile.groups.flatMap(g=>g.rows);assert.equal(rows.length,12);
 assert.deepEqual(rows.map(r=>r.label),['Political structure','Local government','Inter-city institution','Collective authority','Principal people','Settlements','Surface emergence','Human communities','Smithing traditions','Transport','Defence','External relations']);
 for(const r of rows){assert.ok(read(article(r.source)).includes(r.evidence),r.label);assert.ok(record.sourceBlobs[article(r.source)]);}
 const timeline=JSON.parse(read('src/data/timeline.json')).events;assert.equal(timeline.length,200);assert.equal(dwarvenChronology.length,13);
 assert.deepEqual(dwarvenChronology.flatMap(r=>r.events.map(e=>e.id)),[2,5,7,15,23,25,55,58,80,94,102,111,118,120,146,188,194,197].map(n=>'event-'+String(n).padStart(3,'0')));
 for(const row of dwarvenChronology){assert.equal(row.title,row.events[0].title);assert.equal(row.date,row.events.map(e=>e.date).join('; '));for(const e of row.events){const t=timeline.find(t=>t.id===e.id);assert.ok(t);assert.equal(e.title,t.title);assert.equal(e.date,t.date.label);}}
 assert.deepEqual(dwarvenOrganisation.items.map(x=>x.label),['Flag-bearers','Elders','Local Council of Elders','Council of City Elders']);
 assert.match(dwarvenOrganisation.items[0].role,/rather than rulers/);assert.match(dwarvenOrganisation.items[1].role,/communal consensus/);
 assert.match(dwarvenOrganisation.items[3].role,/attendance is voluntary/);assert.match(dwarvenOrganisation.caveat,/Affected cities accept and follow/);assert.match(dwarvenOrganisation.caveat,/particular matter/);assert.match(dwarvenOrganisation.caveat,/generally advisory recommendations of the Cradle Parliament/);
 assert.deepEqual(dwarvenManufacturing.traditions.map(t=>[t.label,t.role]),[['Ozimanthus','Runic Smithing'],['Forusins','Mana Imbuement'],['Lekoa','Composite Smithing']]);
 assert.match(dwarvenManufacturing.note,/do not restrict practice exclusively/);assert.match(dwarvenManufacturing.technology[0].role,/qualified smiths/);assert.match(dwarvenManufacturing.caveat,/not political union/);
 assert.match(dwarvenGeography.note,/southeastern mountains/);assert.match(dwarvenGeography.items[0].role,/Gold crosses.*not a unified national territory/);assert.match(dwarvenGeography.items[1].role,/does not establish the full underground extent/);assert.match(dwarvenGeography.items[2].role,/distinct from the independent city-states/);
 for(const exhibit of [dwarvenOrganisation,dwarvenManufacturing,dwarvenGeography])for(const e of exhibit.evidence){assert.ok(record.sourceBlobs[article(e.source)]);assert.ok(read(article(e.source)).includes(e.excerpt),e.source);}
 const guide=dwarvenGuide.flatMap(g=>g.links);assert.equal(dwarvenGuide.length,7);assert.equal(guide.length,22);assert.equal(new Set(guide.map(l=>l.href)).size,22);
 for(const link of [...guide,...dwarvenOrganisation.links,...dwarvenManufacturing.links,...dwarvenManufacturing.traditions,...dwarvenManufacturing.technology,...dwarvenGeography.links]){assert.equal(link.href,'/Galatonia/articles/'+link.source+'/');assert.ok(record.sourceBlobs[article(link.source)]);assert.ok(read(article(link.source)).includes('title: "'+link.label+'"'));}
 assert.doesNotMatch(JSON.stringify([rows.map(r=>r.value),dwarvenChronology,dwarvenOrganisation.note,dwarvenOrganisation.items,dwarvenManufacturing.note,dwarvenManufacturing.traditions,dwarvenManufacturing.technology,dwarvenGeography.note,dwarvenGeography.items,dwarvenGuide]),/canonical|author.approved|worldbuilding|editorial|placeholder|illustrative/i);
});
