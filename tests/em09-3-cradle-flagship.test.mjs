import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {cradleProfile,cradleChronology,cradleGovernment,cradleGeography,cradleGuide} from '../src/lib/cradle-reference-presentation.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const article=s=>'src/content/articles/'+s+'.md';
const record=JSON.parse(read('sources/editorial/em09-3-cradle-flagship.json'));
const baseline='d1df57aef199b89836fca6ed845edc7edd78204e';
// CI 521 accepted; preserve historical comparison; EM09.4 independently tests the live delta.
const accepted='6ba5fc9f88bf10bdb9d86178f33edae04b5e17fb';
test('EM09.3 exact authorised Cradle-only scope, all original sources and accepted flagships preserved',()=>{
 assert.equal(record.baseline,'35c7101fc77a0af21223d394a82f1b4b3c2b7805');assert.equal(record.baselineTree,baseline);assert.equal(record.baselineCI,520);
 if(process.env.CI)assert.equal(git('rev-parse',record.baseline+'^{tree}'),baseline);
 const allowed=['.github/workflows/pages.yml','scripts/check-em091-browser.mjs','scripts/check-em092-browser.mjs','scripts/check-em093-browser.mjs','scripts/check-whole-site-browser.mjs','sources/editorial/em09-3-cradle-flagship.json','src/components/CradleInstitutionalProfile.astro','src/components/CradleNationalReferences.astro','src/components/CradleSpecialistGuide.astro','src/lib/cradle-reference-presentation.mjs','src/pages/articles/[...id].astro','tests/em09-2-misan-flagship.test.mjs','tests/em09-3-cradle-flagship.test.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);assert.deepEqual(git('diff','--name-only',baseline,accepted,'--').split('\n').sort(),allowed);
 assert.deepEqual(git('diff','--name-only',baseline,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','src/components/NationalProfile.astro','src/components/LoreticianNationalReferences.astro','src/components/LoreticianSpecialistGuide.astro','src/lib/loretician-reference-presentation.mjs','sources/editorial/em09-1-loretician-flagship.json','src/components/MisanNationalReferences.astro','src/components/MisanSpecialistGuide.astro','src/lib/misan-reference-presentation.mjs','sources/editorial/em09-2-misan-flagship.json').split('\n').sort(),["public/em06/archon-regional-map-1448w.webp","public/em06/archon-regional-map-720w.webp"]);
 assert.equal(git('ls-tree','-r','--name-only',baseline,'src/content/articles').split('\n').length,498);
 const source=read(article(record.article));assert.equal(blob(source),record.articleBlob);assert.equal(record.articleBlob,'9766d67b193df6e8a2503076d0c9fdc5be26698d');
 assert.equal(source.split('\n').filter(l=>/^#{2,3} /.test(l)).length,15);assert.equal(source.split('\n---\n')[0].split('\n').filter(l=>/^  - /.test(l)).length,34);
 for(const [p,expected] of Object.entries(record.sourceBlobs)){assert.equal(blob(read(p)),expected,p);assert.equal(git('rev-parse',baseline+':'+p),expected,p);}
 const template='src/pages/articles/[...id].astro';let live=git('show',accepted+':'+template);
 const additions=["import CradleInstitutionalProfile from '../../components/CradleInstitutionalProfile.astro';\nimport CradleNationalReferences from '../../components/CradleNationalReferences.astro';\nimport CradleSpecialistGuide from '../../components/CradleSpecialistGuide.astro';\nimport { cradleProfile } from '../../lib/cradle-reference-presentation.mjs';\n","{entry.id === 'cradle-parliament' && <CradleNationalReferences />}","{entry.id === 'cradle-parliament' && <CradleSpecialistGuide />}"];
 for(const a of additions){assert.equal(live.split(a).length,2);live=live.replace(a,'');}
 live=live.replace("entry.id === 'misan-republic' ? misanProfile : entry.id === 'cradle-parliament' ? cradleProfile : undefined","entry.id === 'misan-republic' ? misanProfile : undefined");
 live=live.replace("{nationalProfile && (entry.id === 'cradle-parliament' ? <CradleInstitutionalProfile profile={nationalProfile} /> : <NationalProfile profile={nationalProfile} />)}","{nationalProfile && <NationalProfile profile={nationalProfile} />}");
 assert.equal(live,git('show',baseline+':'+template),'only approved Cradle opt-in');
 const workflow=git('show',accepted+':.github/workflows/pages.yml');assert.match(workflow,/run: node scripts\/check-em093-browser\.mjs/);assert.match(workflow,/path: qa-em093\//);
 assert.equal(workflow.replace(/      - name: Run EM09\.3 Cradle flagship visual checks\n[\s\S]*?(?=      - name: Preserve EM05 national exhibit evidence)/,'').trimEnd(),git('show',baseline+':.github/workflows/pages.yml'),'only additional QA stages');
 const whole=git('show',accepted+':scripts/check-whole-site-browser.mjs');
 assert.equal(whole.replace("  const em093=JSON.parse(await readFile(new URL('../sources/editorial/em09-3-cradle-flagship.json',import.meta.url),'utf8'));\n",'').replace('...em092.allowedPaths,...em093.allowedPaths','...em092.allowedPaths').replace("'misan-republic','cradle-parliament','mermaids'","'misan-republic','mermaids'").trimEnd(),git('show',baseline+':scripts/check-whole-site-browser.mjs'),'only add approved allowlist and risk sample');
 assert.deepEqual([record.canonicalCodices,record.publicRoutes,record.artworkPlacements,record.captionedVisualPlacements],[498,510,145,146]);
 assert.deepEqual(record.release,{AS10:'closed',newCanon:false,productionUnchanged:true,releaseRequiresSeparateAuthorApproval:true,civilianStateEmblem:'deferred',officialSeal:'deferred',outstandingArtworkMasterRecovery:11});
});
test('EM09.3 source-backed institutional profile, 18 date anchors, non-sovereign distinction and specialist references',()=>{
 assert.equal(cradleProfile.referenceYear,'1762 A.Di.');assert.equal(cradleProfile.groups.length,3);assert.equal(cradleProfile.media.length,0);
 const rows=cradleProfile.groups.flatMap(g=>g.rows);assert.equal(rows.length,12);
 assert.deepEqual(rows.map(r=>r.label),['Institutionalisation','Predecessor','Representation','Authority','Homeland','Principal people','Human communities','Local administration','Economic culture','Cultural emphasis','Technological traditions','Military coordination']);
 for(const r of rows){assert.ok(read(article(r.source)).includes(r.evidence),r.label);assert.ok(record.sourceBlobs[article(r.source)]);}
 const timeline=JSON.parse(read('src/data/timeline.json')).events;assert.equal(timeline.length,200);
 assert.equal(cradleChronology.length,11);
 assert.deepEqual(cradleChronology.flatMap(r=>r.events.map(e=>e.id)),['event-012','event-016','event-029','event-033','event-041','event-056','event-058','event-071','event-074','event-079','event-083','event-088','event-131','event-135','event-151','event-154','event-167','event-174']);
 for(const row of cradleChronology){assert.equal(row.title,row.events[0].title);assert.equal(row.date,row.events.map(e=>e.date).join('; '));for(const e of row.events){const t=timeline.find(t=>t.id===e.id);assert.ok(t);assert.equal(e.title,t.title);assert.equal(e.date,t.date.label);}}
 assert.deepEqual(cradleGovernment.blocs,['Economist Bloc','War Bloc','Farmers Bloc','Enterprise Bloc']);
 assert.match(cradleGovernment.note,/not a chain of command/);assert.match(cradleGovernment.note,/not a mandatory administrative tier/);assert.match(cradleGovernment.note,/autonomous communities may reject/);
 assert.match(cradleGeography.note,/geographical and cultural region/);assert.match(cradleGeography.note,/neither implies uniform territorial administration/);assert.match(cradleChronology.at(-1).note,/did not make the wider Cradle a principal belligerent/);
 assert.deepEqual(cradleGeography.links.map(l=>l.source),['atlas-of-the-known-world','the-cradle','the-wall','paradisians']);
 assert.equal(cradleGuide.length,6);const links=cradleGuide.flatMap(g=>g.links);assert.equal(links.length,18);assert.equal(new Set(links.map(l=>l.href)).size,18);
 for(const link of [...links,...cradleGeography.links,cradleGovernment.source]){assert.equal(link.href,'/Galatonia/articles/'+link.source+'/');assert.ok(record.sourceBlobs[article(link.source)]);assert.ok(read(article(link.source)).includes('title: "'+link.label+'"'));}
 assert.doesNotMatch(JSON.stringify([rows.map(r=>r.value),cradleChronology,cradleGovernment.note,cradleGeography.note,cradleGuide]),/canonical|author.approved|worldbuilding|editorial|placeholder|illustrative/i);
});
