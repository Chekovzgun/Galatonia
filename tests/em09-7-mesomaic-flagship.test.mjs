import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mesomaicProfile,mesomaicChronology,mesomaicOrganisation,mesomaicGeography,mesomaicTechnology,mesomaicGuide} from '../src/lib/mesomaic-reference-presentation.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const article=s=>'src/content/articles/'+s+'.md';
const record=JSON.parse(read('sources/editorial/em09-7-mesomaic-flagship.json'));
const baseline='33cdbfb1470b4d56796be5fa65affafaf044d4cb';
const originalStageTree='d9d2dec61a9f3357ee0fd7cc5fd1c002a87ccc5b';
test('EM09.7 exact authorised Mesomaic-only scope, all original sources, artwork and previously accepted flagships preserved',()=>{
 assert.equal(record.baseline,'3e30a4f8a5c7b4d6cfb9ce10679703d4c08a7629');assert.equal(record.baselineTree,baseline);assert.equal(record.baselineCI,524);
 if(process.env.CI){assert.equal(git('rev-parse',record.baseline+'^{tree}'),baseline);assert.equal(git('rev-parse','0ac3cf9da23688a502dce2f349319c78d04ba4de^{tree}'),originalStageTree);}
 const allowed=['.github/workflows/pages.yml','scripts/check-em02-browser.mjs','scripts/check-em05-browser.mjs',...['091','092','093','094','095','096','097'].map(n=>'scripts/check-em'+n+'-browser.mjs'),'scripts/check-whole-site-browser.mjs','sources/editorial/em09-7-mesomaic-flagship.json','src/components/MesomaicReferences.astro','src/components/MesomaicSpecialistGuide.astro','src/lib/mesomaic-reference-presentation.mjs','src/pages/articles/[...id].astro','tests/em09-6-dwarven-flagship.test.mjs','tests/em09-7-mesomaic-flagship.test.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);assert.deepEqual(git('diff','--name-only',baseline,originalStageTree,'--').split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',baseline,originalStageTree,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','src/components/NationalProfile.astro','src/components/LoreticianNationalReferences.astro','src/components/LoreticianSpecialistGuide.astro','src/lib/loretician-reference-presentation.mjs','sources/editorial/em09-1-loretician-flagship.json','src/components/MisanNationalReferences.astro','src/components/MisanSpecialistGuide.astro','src/lib/misan-reference-presentation.mjs','sources/editorial/em09-2-misan-flagship.json','src/components/CradleInstitutionalProfile.astro','src/components/CradleNationalReferences.astro','src/components/CradleSpecialistGuide.astro','src/lib/cradle-reference-presentation.mjs','sources/editorial/em09-3-cradle-flagship.json','src/components/AlgonianNationalReferences.astro','src/components/AlgonianSpecialistGuide.astro','src/lib/algonian-reference-presentation.mjs','sources/editorial/em09-4-algonian-flagship.json','src/components/LeagueHistoricalProfile.astro','src/components/LeagueHistoricalReferences.astro','src/components/LeagueSpecialistGuide.astro','src/lib/league-reference-presentation.mjs','sources/editorial/em09-5-league-flagship.json','src/components/DwarvenCivilisationProfile.astro','src/components/DwarvenReferences.astro','src/components/DwarvenSpecialistGuide.astro','src/lib/dwarven-reference-presentation.mjs','sources/editorial/em09-6-dwarven-flagship.json'),'');
 assert.equal(git('ls-tree','-r','--name-only',baseline,'src/content/articles').split('\n').length,498);
 assert.equal(blob(read(article(record.article))),record.articleBlob);assert.equal(record.article,'mesomaic-matriarchy');assert.equal(read(article(record.article)).split('\n').filter(l=>/^#{2,3} /.test(l)).length,27);
 for(const [p,expected] of Object.entries(record.sourceBlobs)){assert.equal(blob(read(p)),expected,p);assert.equal(git('rev-parse',baseline+':'+p),expected,p);}
 const template='src/pages/articles/[...id].astro';let live=git('show',originalStageTree+':'+template);
 const additions=["import MesomaicReferences from '../../components/MesomaicReferences.astro';\nimport MesomaicSpecialistGuide from '../../components/MesomaicSpecialistGuide.astro';\nimport { mesomaicProfile } from '../../lib/mesomaic-reference-presentation.mjs';\n","{entry.id === 'mesomaic-matriarchy' && <MesomaicReferences />}","{entry.id === 'mesomaic-matriarchy' && <MesomaicSpecialistGuide />}"];
 for(const a of additions){assert.equal(live.split(a).length,2);live=live.replace(a,'');}
 live=live.replace("entry.id === 'dwarven-city-states' ? dwarvenProfile : entry.id === 'mesomaic-matriarchy' ? mesomaicProfile : undefined","entry.id === 'dwarven-city-states' ? dwarvenProfile : undefined");
 assert.equal(live,git('show',baseline+':'+template),'only approved Mesomaic opt-in');
 const workflow=git('show',originalStageTree+':.github/workflows/pages.yml');assert.match(workflow,/run: node scripts\/check-em097-browser\.mjs/);assert.match(workflow,/path: qa-em097\//);
 assert.equal(workflow.replace(/      - name: Run EM09\.7 Mesomaic flagship visual checks\n[\s\S]*?(?=      - name: Preserve EM05 national exhibit evidence)/,'').trimEnd(),git('show',baseline+':.github/workflows/pages.yml'),'only additional QA stages');
 const whole=git('show',originalStageTree+':scripts/check-whole-site-browser.mjs');
 assert.equal(whole.replace("  const em097=JSON.parse(await readFile(new URL('../sources/editorial/em09-7-mesomaic-flagship.json',import.meta.url),'utf8'));\n",'').replace('...em096.allowedPaths,...em097.allowedPaths','...em096.allowedPaths').replace("'dwarven-city-states','mesomaic-matriarchy','mermaids'","'dwarven-city-states','mermaids'").trimEnd(),git('show',baseline+':scripts/check-whole-site-browser.mjs'),'only additional allowlist and risk sample');
 assert.deepEqual([record.canonicalCodices,record.publicRoutes,record.artworkPlacements,record.captionedVisualPlacements],[498,510,145,146]);
 assert.deepEqual(record.release,{AS10:'closed',newCanon:false,productionUnchanged:true,releaseRequiresSeparateAuthorApproval:true,civilianStateEmblem:'deferred',officialSeal:'deferred',outstandingArtworkMasterRecovery:11});
 const importLine="import em097 from '../sources/editorial/em09-7-mesomaic-flagship.json' with { type:'json' };";
 const substitute="route==='articles/mesomaic-matriarchy/index.html'?em097.renderedPreservation.originalRouteSHA256:";
 for(const [n,count] of [['091',503],['092',504],['093',505],['094',506],['095',507],['096',508]]){
   const p='scripts/check-em'+n+'-browser.mjs';let expected=git('show',baseline+':'+p);
   expected=expected.replace("import {chromium} from 'playwright';","import {chromium} from 'playwright';\n"+importLine);
   expected=n==='096'?expected.replace("else signature.push(route+'\\t'+sha(bytes)+'\\n');","else signature.push(route+'\\t'+("+substitute+"sha(bytes))+'\\n');"):expected.replace("else signature.push(route+'\\t'+(","else signature.push(route+'\\t'+("+substitute);
   expected=expected.replace(/record\.renderedPreservation\.unchangedRouteSHA256,'[^']+'/, "record.renderedPreservation.unchangedRouteSHA256,'EM09."+n.at(-1)+" historical signature preserved with approved subsequent pilot baseline hashes'");
   expected=expected.replace(/console\.log\('EM09\.[123456]: [^\n]+original [^\n]+verified[^\n]*'\);/,"console.log('EM09."+n.at(-1)+": "+count+" unchanged public HTML pages plus authorised subsequent baseline hashes and original pilot markup verified; EM09.7 checks all other 509 routes.');");
   assert.equal(git('show',originalStageTree+':'+p),expected,p+' earlier gates unchanged');
 }
 for(const n of ['02','05']){
   const p='scripts/check-em'+n+'-browser.mjs',prior=git('show',baseline+':'+p);
   const prefix="await page.goto(origin+base+'articles/mesomaic-matriarchy/');";
   const next="await page.goto(origin+base+'articles/thalassian-concord/');";
   const positive=n==='02'?"assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'mesomaic-matriarchy');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope=\"row\"]').count(),12);":"assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['MM-IV01','MM-ORG','MM-GEO','MM-TECH']);";
   assert.equal(git('show',originalStageTree+':'+p),prior.replace(prefix,prefix+positive+next),'positive Mesomaic gate; untouched Thalassian negative control');
 }
});
test('EM09.7 source-backed national profile, 25 chronology anchors, hierarchy and succession, coastal society and 24 specialist destinations',()=>{
 assert.equal(mesomaicProfile.referenceYear,'1762 A.Di.');assert.equal(mesomaicProfile.groups.length,3);assert.equal(mesomaicProfile.media.length,0);
 const rows=mesomaicProfile.groups.flatMap(g=>g.rows);assert.equal(rows.length,12);
 assert.deepEqual(rows.map(r=>r.label),['Establishment','Political organisation','Supreme authority','Subordinate authorities','Succession','Challenge authorisation','Principal people','Human populations','Territorial domain','Contemporary doctrine','Technology','Religion']);
 for(const r of rows){assert.ok(read(article(r.source)).includes(r.evidence),r.label);assert.ok(record.sourceBlobs[article(r.source)]);}
 const timeline=JSON.parse(read('src/data/timeline.json')).events;assert.equal(timeline.length,200);assert.equal(mesomaicChronology.length,18);
 assert.deepEqual(mesomaicChronology.flatMap(r=>r.events.map(e=>e.id)),[4,9,17,18,38,59,63,66,70,73,75,77,78,81,97,98,119,122,129,166,179,185,187,192,198].map(n=>'event-'+String(n).padStart(3,'0')));
 for(const row of mesomaicChronology){assert.equal(row.title,row.events[0].title);assert.equal(row.date,row.events.map(e=>e.date).join('; '));for(const e of row.events){const t=timeline.find(t=>t.id===e.id);assert.ok(t);assert.equal(e.title,t.title);assert.equal(e.date,t.date.label);}}
 assert.deepEqual(mesomaicOrganisation.items.map(x=>x.label),['Quintessa','Hexadoras','Quadridoras','Matriarchs']);
 assert.deepEqual(mesomaicOrganisation.succession.map(x=>x.label),['Vote of Pursuance','Authorised challenge','Voluntary departure']);
 assert.match(mesomaicOrganisation.succession[0].role,/eligible authorities of equivalent rank generally.*two-thirds majority/);
 assert.match(mesomaicOrganisation.succession[1].role,/rather than electing a ruler/);assert.match(mesomaicOrganisation.caveat,/political titles, not a corresponding modern military rank hierarchy/);
 assert.deepEqual(mesomaicGeography.items.map(x=>x.label),['Maritime domain','Mainland coastal territories','Neighbouring terrestrial powers']);
 assert.match(mesomaicGeography.note,/only part of its wider maritime domain/);assert.match(mesomaicGeography.items[2].role,/landlocked Archon Sphere/);
 assert.match(mesomaicGeography.society[0].role,/some identify culturally as Mesomaic/);assert.match(mesomaicGeography.society[1].role,/do not establish political or social equality/);assert.match(mesomaicGeography.society[2].role,/not foreign sovereign port ownership or military access/);
 assert.match(mesomaicGeography.caveat,/1712 A.Di./);assert.match(mesomaicGeography.caveat,/do not remove the constraints on inland operations/);
 assert.deepEqual(mesomaicTechnology.items.map(x=>x.label),['Biological husbandry','Coral architecture','Living transportation','Hybrid industrial systems','Coastal industry']);
 assert.match(mesomaicTechnology.note,/did not displace the older biological traditions/);assert.match(mesomaicTechnology.caveat,/rather than erase/);
 for(const exhibit of [mesomaicOrganisation,mesomaicGeography,mesomaicTechnology])for(const e of exhibit.evidence){assert.ok(record.sourceBlobs[article(e.source)]);assert.ok(read(article(e.source)).includes(e.excerpt),e.source);}
 const guide=mesomaicGuide.flatMap(g=>g.links);assert.equal(mesomaicGuide.length,7);assert.equal(guide.length,24);assert.equal(new Set(guide.map(l=>l.href)).size,24);
 for(const link of [...guide,...mesomaicOrganisation.links,...mesomaicGeography.links,...mesomaicTechnology.links]){assert.equal(link.href,'/Galatonia/articles/'+link.source+'/');assert.ok(record.sourceBlobs[article(link.source)]);assert.ok(read(article(link.source)).includes('title: "'+link.label+'"'));}
 assert.doesNotMatch(JSON.stringify([rows.map(r=>r.value),mesomaicChronology,mesomaicOrganisation.note,mesomaicOrganisation.items,mesomaicOrganisation.succession,mesomaicGeography.note,mesomaicGeography.items,mesomaicGeography.society,mesomaicTechnology.note,mesomaicTechnology.items,mesomaicGuide]),/canonical|author.approved|worldbuilding|editorial|placeholder|illustrative/i);
});
