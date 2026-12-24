import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {misanProfile,misanChronology,misanGovernment,misanGeography,misanGuide} from '../src/lib/misan-reference-presentation.mjs';
const record=JSON.parse(readFileSync(new URL('../sources/editorial/em09-2-misan-flagship.json',import.meta.url)));
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const article=s=>'src/content/articles/'+s+'.md';
const baseline='4ae8252e722fe8a1c999a96fb8fd7c9bc93ce150';
// Accepted at CI #520: retain exact historical scope; EM09.3 checks the entire live delta.
const accepted='d1df57aef199b89836fca6ed845edc7edd78204e';
test('EM09.2 exact approved incremental scope, with original sources and all previous flagships protected',()=>{
 assert.equal(record.baseline,'854881eacd62e712e972e4116c86193a5803bbaf');
 assert.equal(record.baselineTree,baseline);assert.equal(record.baselineCI,518);
 if(process.env.CI)assert.equal(git('rev-parse',record.baseline+'^{tree}'),baseline);
 const allowed=['.github/workflows/pages.yml','scripts/check-em02-browser.mjs','scripts/check-em05-browser.mjs','scripts/check-em091-browser.mjs','scripts/check-em092-browser.mjs','scripts/check-whole-site-browser.mjs','sources/editorial/em09-2-misan-flagship.json','src/components/MisanNationalReferences.astro','src/components/MisanSpecialistGuide.astro','src/lib/misan-reference-presentation.mjs','src/pages/articles/[...id].astro','tests/em09-1-loretician-flagship.test.mjs','tests/em09-2-misan-flagship.test.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);
 assert.equal(record.correctiveValidation.failedHead,'b47b60f03ca55f22ecd5ebc33eaecfa6ae1ea614');assert.equal(record.correctiveValidation.failedCI,519);
 assert.deepEqual(Object.keys(record.correctiveValidation.changes).sort(),['scripts/check-em02-browser.mjs','scripts/check-em05-browser.mjs']);
 for(const [p,edit] of Object.entries(record.correctiveValidation.changes)){const prior=git('show',baseline+':'+p);assert.equal(prior.split(edit.before).length,2);assert.equal(git('show',accepted+':'+p),prior.replace(edit.before,edit.after),'exact legacy negative-control reconciliation only: '+p);assert.match(edit.after,/articles\/algonian-tri-city-kingdom\//);assert.match(edit.after,/articles\/misan-republic\//);}
 assert.deepEqual(git('diff','--name-only',baseline,accepted,'--').split('\n').sort(),allowed);
 assert.deepEqual(git('diff','--name-only',baseline,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','src/components/LoreticianNationalReferences.astro','src/components/LoreticianSpecialistGuide.astro','src/lib/loretician-reference-presentation.mjs','sources/editorial/em09-1-loretician-flagship.json').split('\n').sort(),["public/em06/archon-regional-map-1448w.webp","public/em06/archon-regional-map-720w.webp"]);
 assert.equal(git('ls-tree','-r','--name-only',baseline,'src/content/articles').split('\n').length,498);
 const source=read(article(record.article));assert.equal(blob(source),record.articleBlob);assert.equal(record.articleBlob,'1da4adc7f7d3c5861a66626fd48b5f34ff8a5d74');
 assert.equal(source.split('\n').filter(l=>/^#{2,3} /.test(l)).length,22);
 assert.equal(source.split('\n---\n')[0].split('\n').filter(l=>/^  - /.test(l)).length,39);
 for(const [p,expected] of Object.entries(record.sourceBlobs)){assert.equal(blob(read(p)),expected,p);assert.equal(git('rev-parse',baseline+':'+p),expected,p);}
 const t='src/pages/articles/[...id].astro';let live=git('show',accepted+':'+t);
 const additions=["import MisanNationalReferences from '../../components/MisanNationalReferences.astro';\nimport MisanSpecialistGuide from '../../components/MisanSpecialistGuide.astro';\nimport { misanProfile } from '../../lib/misan-reference-presentation.mjs';\n","{entry.id === 'misan-republic' && <MisanNationalReferences />}","{entry.id === 'misan-republic' && <MisanSpecialistGuide />}"];
 for(const a of additions){assert.equal(live.split(a).length,2);live=live.replace(a,'');}
 live=live.replace("entry.id === 'loretician-empire' ? loreticianProfile : entry.id === 'misan-republic' ? misanProfile : undefined","entry.id === 'loretician-empire' ? loreticianProfile : undefined");
 assert.equal(live,git('show',baseline+':'+t),'only three gated Misan panels and profile opt-in');
 const workflow=git('show',accepted+':.github/workflows/pages.yml');
 assert.match(workflow,/run: node scripts\/check-em092-browser\.mjs/);assert.match(workflow,/path: qa-em092\//);
 assert.equal(workflow.replace(/      - name: Run EM09\.2 Misan flagship visual checks\n[\s\S]*?(?=      - name: Preserve EM05 national exhibit evidence)/,'').trimEnd(),git('show',baseline+':.github/workflows/pages.yml'),'only additional QA stages');
 assert.deepEqual([record.canonicalCodices,record.publicRoutes,record.artworkPlacements,record.captionedVisualPlacements],[498,510,145,146]);
 assert.deepEqual(record.release,{AS10:'closed',newCanon:false,productionUnchanged:true,releaseRequiresSeparateAuthorApproval:true,civilianStateEmblem:'deferred',officialSeal:'deferred',outstandingArtworkMasterRecovery:11});
});
test('EM09.2 source-backed facts, dated events, political distinctions and reference destinations',()=>{
 assert.equal(misanProfile.referenceYear,'1762 A.Di.');assert.equal(misanProfile.groups.length,3);assert.equal(misanProfile.media.length,0);
 const rows=misanProfile.groups.flatMap(g=>g.rows);assert.equal(rows.length,12);
 assert.deepEqual(rows.map(r=>r.label),['Established','Government','Principal office','Selection of officeholders','Location','Principal waterway','Historical origins','Communities','Economic system','Commercial identity','Military tradition','Social traditions']);
 for(const r of rows){assert.ok(read(article(r.source)).includes(r.evidence),r.label);assert.ok(record.sourceBlobs[article(r.source)]);}
 const timeline=JSON.parse(read('src/data/timeline.json')).events;
 assert.deepEqual(misanChronology.map(r=>r.date),['3500–2900 B.A.','1100–950 B.A.; 900 B.A.','45 B.A.','431–490 A.Di.','751–761 A.Di.','762–810 A.Di.','829 A.Di.','981–1014 A.Di.','1757 A.Di.']);
 assert.deepEqual(misanChronology.flatMap(r=>r.events.map(e=>e.id)),['event-020','event-043','event-044','event-054','event-086','event-106','event-107','event-108','event-112','event-125','event-196']);
 for(const row of misanChronology){for(const e of row.events){const t=timeline.find(t=>t.id===e.id);assert.ok(t);assert.equal(e.title,t.title);assert.equal(e.date,t.date.label);}if(row.events.length===1)assert.equal(row.date,row.events[0].date);}
 assert.deepEqual([misanGovernment.electorate,misanGovernment.election,misanGovernment.party,misanGovernment.selection,...misanGovernment.offices],['Electorate','Elects','Governing political party','Selects','Council presiders','Presider']);
 assert.match(misanGovernment.note,/not necessarily elected by a separate popular vote/);
 assert.match(misanGeography.note,/does not establish common sovereignty, citizenship or political subordination/);
 assert.deepEqual(misanGeography.links.map(l=>l.source),['atlas-of-the-known-world','misantha-river','thalassian-concord']);
 assert.equal(misanGuide.length,6);const links=misanGuide.flatMap(g=>g.links);assert.equal(links.length,17);assert.equal(new Set(links.map(l=>l.href)).size,17);
 for(const l of [...links,...misanGeography.links,misanGovernment.source]){assert.equal(l.href,'/Galatonia/articles/'+l.source+'/');assert.ok(record.sourceBlobs[article(l.source)]);assert.ok(read(article(l.source)).includes('title: "'+l.label+'"'));}
 assert.doesNotMatch(JSON.stringify([rows.map(r=>r.value),misanChronology,misanGovernment.note,misanGeography.note,misanGuide]),/canonical|author.approved|worldbuilding|editorial|placeholder|illustrative/i);
});
