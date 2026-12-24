import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {leagueProfile,leagueChronology,leagueOrganisation,leagueTransformation,leagueGuide} from '../src/lib/league-reference-presentation.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const article=s=>'src/content/articles/'+s+'.md';
const record=JSON.parse(read('sources/editorial/em09-5-league-flagship.json'));
const baseline='1c9848fa5d0946b21cd71c0522477b778684db0e';
const accepted='a2f929c4665916c66ea2c1af5d68d023f9acb97d';
// CI 523 accepted; EM09.6 independently tests the entire live delta.
test('EM09.5 exact authorised historical League-only scope, original sources, artwork and all previous flagships preserved',()=>{
 assert.equal(record.baseline,'badf2b310d47406ca7388a3d021b652727e28d27');assert.equal(record.baselineTree,baseline);assert.equal(record.baselineCI,522);
 if(process.env.CI)assert.equal(git('rev-parse',record.baseline+'^{tree}'),baseline);
 const allowed=['.github/workflows/pages.yml','scripts/check-em02-browser.mjs','scripts/check-em05-browser.mjs','scripts/check-em091-browser.mjs','scripts/check-em092-browser.mjs','scripts/check-em093-browser.mjs','scripts/check-em094-browser.mjs','scripts/check-em095-browser.mjs','scripts/check-whole-site-browser.mjs','sources/editorial/em09-5-league-flagship.json','src/components/LeagueHistoricalProfile.astro','src/components/LeagueHistoricalReferences.astro','src/components/LeagueSpecialistGuide.astro','src/lib/league-reference-presentation.mjs','src/pages/articles/[...id].astro','tests/em09-4-algonian-flagship.test.mjs','tests/em09-5-league-flagship.test.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);assert.deepEqual(git('diff','--name-only',baseline,accepted,'--').split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',baseline,accepted,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','src/components/NationalProfile.astro','src/components/LoreticianNationalReferences.astro','src/components/LoreticianSpecialistGuide.astro','src/lib/loretician-reference-presentation.mjs','sources/editorial/em09-1-loretician-flagship.json','src/components/MisanNationalReferences.astro','src/components/MisanSpecialistGuide.astro','src/lib/misan-reference-presentation.mjs','sources/editorial/em09-2-misan-flagship.json','src/components/CradleInstitutionalProfile.astro','src/components/CradleNationalReferences.astro','src/components/CradleSpecialistGuide.astro','src/lib/cradle-reference-presentation.mjs','sources/editorial/em09-3-cradle-flagship.json','src/components/AlgonianNationalReferences.astro','src/components/AlgonianSpecialistGuide.astro','src/lib/algonian-reference-presentation.mjs','sources/editorial/em09-4-algonian-flagship.json'),'');
 assert.equal(git('ls-tree','-r','--name-only',baseline,'src/content/articles').split('\n').length,498);
 const source=read(article(record.article));assert.equal(blob(source),record.articleBlob);assert.equal(record.articleBlob,'2ee73e06941a6f4ca8ad00c7aef1643f8ebac83b');
 assert.equal(source.split('\n').filter(l=>/^#{2,3} /.test(l)).length,22);
 for(const [p,expected] of Object.entries(record.sourceBlobs)){assert.equal(blob(read(p)),expected,p);assert.equal(git('rev-parse',baseline+':'+p),expected,p);}
 const template='src/pages/articles/[...id].astro';let live=git('show',accepted+':'+template);
 const additions=["import LeagueHistoricalProfile from '../../components/LeagueHistoricalProfile.astro';\nimport LeagueHistoricalReferences from '../../components/LeagueHistoricalReferences.astro';\nimport LeagueSpecialistGuide from '../../components/LeagueSpecialistGuide.astro';\nimport { leagueProfile } from '../../lib/league-reference-presentation.mjs';\n","{entry.id === 'league-of-principalities' && <LeagueHistoricalReferences />}","{entry.id === 'league-of-principalities' && <LeagueSpecialistGuide />}"];
 for(const a of additions){assert.equal(live.split(a).length,2);live=live.replace(a,'');}
 live=live.replace("entry.id === 'algonian-tri-city-kingdom' ? algonianProfile : entry.id === 'league-of-principalities' ? leagueProfile : undefined","entry.id === 'algonian-tri-city-kingdom' ? algonianProfile : undefined");
 live=live.replace("entry.id === 'league-of-principalities' ? <LeagueHistoricalProfile profile={nationalProfile} /> : <NationalProfile profile={nationalProfile} />","<NationalProfile profile={nationalProfile} />");
 assert.equal(live,git('show',baseline+':'+template),'only approved League opt-in');
 const workflow=git('show',accepted+':.github/workflows/pages.yml');assert.match(workflow,/run: node scripts\/check-em095-browser\.mjs/);assert.match(workflow,/path: qa-em095\//);
 assert.equal(workflow.replace(/      - name: Run EM09\.5 League flagship visual checks\n[\s\S]*?(?=      - name: Preserve EM05 national exhibit evidence)/,'').trimEnd(),git('show',baseline+':.github/workflows/pages.yml'),'only additional QA stages');
 const whole=git('show',accepted+':scripts/check-whole-site-browser.mjs');
 assert.equal(whole.replace("  const em095=JSON.parse(await readFile(new URL('../sources/editorial/em09-5-league-flagship.json',import.meta.url),'utf8'));\n",'').replace('...em094.allowedPaths,...em095.allowedPaths','...em094.allowedPaths').replace("'algonian-tri-city-kingdom','league-of-principalities','mermaids'","'algonian-tri-city-kingdom','mermaids'").trimEnd(),git('show',baseline+':scripts/check-whole-site-browser.mjs'),'only additional allowlist and risk sample');
 assert.deepEqual([record.canonicalCodices,record.publicRoutes,record.artworkPlacements,record.captionedVisualPlacements],[498,510,145,146]);
 assert.deepEqual(record.release,{AS10:'closed',newCanon:false,productionUnchanged:true,releaseRequiresSeparateAuthorApproval:true,civilianStateEmblem:'deferred',officialSeal:'deferred',outstandingArtworkMasterRecovery:11});
 // Earlier suites retain exact historical signature checks; only the new authorised route
 // is substituted with its frozen original hash, and EM09.5 checks the entire live delta.
 const importLine="import em095 from '../sources/editorial/em09-5-league-flagship.json' with { type:'json' };\n";
 const substitute="route==='articles/league-of-principalities/index.html'?em095.renderedPreservation.originalRouteSHA256:";
 for(const [n,count] of [['091',505],['092',506],['093',507],['094',508]]){
   const p='scripts/check-em'+n+'-browser.mjs';let expected=git('show',baseline+':'+p);
   expected=expected.replace("import {chromium} from 'playwright';","import {chromium} from 'playwright';\n"+importLine.trimEnd());
   expected=n==='094'?expected.replace("else signature.push(route+'\\t'+sha(bytes)+'\\n');","else signature.push(route+'\\t'+("+substitute+"sha(bytes))+'\\n');"):expected.replace("else signature.push(route+'\\t'+(","else signature.push(route+'\\t'+("+substitute);
   expected=expected.replace(/record\.renderedPreservation\.unchangedRouteSHA256,'[^']+'/, "record.renderedPreservation.unchangedRouteSHA256,'EM09."+n.at(-1)+" historical signature preserved with approved subsequent pilot baseline hashes'");
   expected=expected.replace(/console\.log\('EM09\.[1234]: [^\n]+original [^\n]+verified[^\n]*'\);/,"console.log('EM09."+n.at(-1)+": "+count+" unchanged public HTML pages plus authorised subsequent baseline hashes and original pilot markup verified; EM09.5 checks all other 509 routes.');");
   assert.equal(git('show',accepted+':'+p),expected,p+' earlier gates unchanged');
 }
 for(const n of ['02','05']){
   const p='scripts/check-em'+n+'-browser.mjs',prior=git('show',baseline+':'+p);
   const prefix="await page.goto(origin+base+'articles/league-of-principalities/');";
   const next="await page.goto(origin+base+'articles/dwarven-city-states/');";
   const positive=n==='02'?"assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'league-of-principalities');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope=\"row\"]').count(),12);":"assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['LP-IV01','LP-ORG','LP-TRANS']);";
   assert.equal(git('show',accepted+':'+p),prior.replace(prefix,prefix+positive+next),'positive League gate; untouched Dwarven negative control');
 }
});
test('EM09.5 12 source-backed facts, 10 canonical chronology anchors, historical territorial distinctions and 19 specialist references',()=>{
 assert.equal(leagueProfile.referenceYear,'Dissolved by 719 A.Di.');assert.equal(leagueProfile.groups.length,3);assert.equal(leagueProfile.media.length,0);
 const rows=leagueProfile.groups.flatMap(g=>g.rows);assert.equal(rows.length,12);
 assert.deepEqual(rows.map(r=>r.label),['Formation','Dissolution','State structure','Assembly','Local authority','People','Cultural heritage','Historical region','Founding purpose','Religious tradition','Major conflict','Successor']);
 for(const r of rows){assert.ok(read(article(r.source)).includes(r.evidence),r.label);assert.ok(record.sourceBlobs[article(r.source)]);}
 const timeline=JSON.parse(read('src/data/timeline.json')).events;assert.equal(timeline.length,200);assert.equal(leagueChronology.length,10);
 assert.deepEqual(leagueChronology.flatMap(r=>r.events.map(e=>e.id)),['event-019','event-024','event-027','event-063','event-077','event-097','event-098','event-101','event-103','event-104']);
 for(const row of leagueChronology){assert.equal(row.title,row.events[0].title);assert.equal(row.date,row.events.map(e=>e.date).join('; '));for(const e of row.events){const t=timeline.find(t=>t.id===e.id);assert.ok(t);assert.equal(e.title,t.title);assert.equal(e.date,t.date.label);}}
 assert.equal(leagueOrganisation.assembly,'Principality of Princes');assert.equal(leagueOrganisation.princes,'Constituent princes');assert.equal(leagueOrganisation.princesRole,'Retained local authority');
 assert.match(leagueOrganisation.note,/Individual princes retained authority/);assert.match(leagueOrganisation.caveat,/number and names of the principalities are not established/);
 assert.match(leagueTransformation.note,/did not immediately end its existence/);assert.match(leagueTransformation.note,/others remained under Mesomaic authority/);assert.match(leagueTransformation.note,/dissolved in 715–719 A.Di./);assert.match(leagueTransformation.note,/distinct political structures and territories/);assert.match(leagueTransformation.note,/did not establish common citizenship/);
 assert.match(leagueTransformation.atlasNote,/not a reconstruction of historical League boundaries/);
 assert.deepEqual(leagueTransformation.outcomes.map(x=>x.source),['mesomaic-coastal-territories','algonian-tri-city-kingdom']);
 assert.equal(leagueTransformation.links[0].source,'atlas-of-the-known-world');
 assert.equal(leagueGuide.length,6);const links=leagueGuide.flatMap(g=>g.links);assert.equal(links.length,19);assert.equal(new Set(links.map(l=>l.href)).size,19);
 for(const link of [...links,...leagueTransformation.links,...leagueTransformation.outcomes]){assert.equal(link.href,'/Galatonia/articles/'+link.source+'/');assert.ok(record.sourceBlobs[article(link.source)]);assert.ok(read(article(link.source)).includes('title: "'+link.label+'"'));}
 assert.doesNotMatch(JSON.stringify([rows.map(r=>r.value),leagueChronology,leagueOrganisation,leagueTransformation,leagueGuide]),/canonical|author.approved|worldbuilding|editorial|placeholder|illustrative/i);
});
