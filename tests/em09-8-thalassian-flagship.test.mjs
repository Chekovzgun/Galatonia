import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import record from '../sources/editorial/em09-8-thalassian-flagship.json' with {type:'json'};
import reconciliation from '../sources/editorial/em09-production-reconciliation.json' with {type:'json'};
import {historicalThalassianHash,thalassianRoute} from '../scripts/em09-thalassian-preservation.mjs';
import {thalassianProfile,thalassianChronology,thalassianOrganisation,thalassianGeography,thalassianTechnology,thalassianGuide} from '../src/lib/thalassian-reference-presentation.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8').trimEnd();
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:30*1024*1024}).trimEnd();
const article=s=>'src/content/articles/'+s+'.md';
const baseline='c7c62205310b0709987d0c65ae7d05ab923220f4';
const prior=p=>git('show',baseline+':'+p);
// Preserve the complete accepted CI #529 stage. EM09.9 independently pins its live delta.
const accepted='493b1aacfe4d63fe48716f4533ee98e64fdab0cc';
const acceptedRead=p=>git('show',accepted+':'+p);
test('EM09.8 exact reconciled baseline, only authorised additive presentation and QA, all original codices and artwork preserved',()=>{
 assert.deepEqual([record.baseline,record.baselineTree,record.baselineCI,record.productionBaseline,record.productionCI],['642ee7dcb79651c2ecfa407f467dd585ade0547b',baseline,528,'99cfa3a2018f782048c58f25e5e64902b4623bc7',527]);
 if(process.env.CI){
  assert.equal(git('rev-parse',record.baseline+'^{tree}'),baseline);
  git('merge-base','--is-ancestor',record.baseline,'HEAD');
  git('merge-base','--is-ancestor',record.productionBaseline,'HEAD');
 }
 const allowed=['.github/workflows/pages.yml','scripts/check-em02-browser.mjs','scripts/check-em05-browser.mjs',...Array.from({length:8},(_,i)=>'scripts/check-em09'+(i+1)+'-browser.mjs'),'scripts/check-whole-site-browser.mjs','scripts/em09-thalassian-preservation.mjs','sources/editorial/em09-8-thalassian-flagship.json','src/components/ThalassianReferences.astro','src/components/ThalassianSpecialistGuide.astro','src/lib/thalassian-reference-presentation.mjs','src/pages/articles/[...id].astro','tests/em09-production-reconciliation.test.mjs','tests/em09-8-thalassian-flagship.test.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);
 assert.deepEqual(git('diff','--name-only',baseline,accepted,'--').split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',baseline,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','src/lib/archon-regional-map.mjs','sources/editorial/em09-production-reconciliation.json'),'');
 assert.equal(git('ls-tree','-r','--name-only',baseline,'src/content/articles').split('\n').length,498);
 for(const [p,v] of Object.entries(record.sourceBlobs)){assert.equal(git('hash-object',p),v,p);assert.equal(git('rev-parse',baseline+':'+p),v,p);}
 assert.equal(record.article,'thalassian-concord');assert.equal(record.articleBlob,git('hash-object',article(record.article)));
 assert.equal(read(article(record.article)).split('\n').filter(l=>/^#{2,3} /.test(l)).length,24);
 assert.deepEqual([record.canonicalCodices,record.publicRoutes,record.artworkPlacements,record.captionedVisualPlacements,record.distinctVisuals],[498,510,147,148,78]);
 assert.deepEqual(record.release,{AS10:'closed',newCanon:false,productionUnchanged:true,releaseRequiresSeparateAuthorApproval:true,civilianStateEmblem:'deferred',officialSeal:'deferred',outstandingArtworkMasterRecovery:11,draftPR:32});
 const template='src/pages/articles/[...id].astro';
 const additions=["import ThalassianReferences from '../../components/ThalassianReferences.astro';\nimport ThalassianSpecialistGuide from '../../components/ThalassianSpecialistGuide.astro';\nimport { thalassianProfile } from '../../lib/thalassian-reference-presentation.mjs';\n","{entry.id === 'thalassian-concord' && <ThalassianReferences />}","{entry.id === 'thalassian-concord' && <ThalassianSpecialistGuide />}"];
 let t=read(template);for(const a of additions){assert.equal(t.split(a).length,2);t=t.replace(a,'');}
 assert.equal(t.replace("entry.id === 'mesomaic-matriarchy' ? mesomaicProfile : entry.id === 'thalassian-concord' ? thalassianProfile : undefined","entry.id === 'mesomaic-matriarchy' ? mesomaicProfile : undefined"),prior(template));
 const workflow='.github/workflows/pages.yml';const w=acceptedRead(workflow);
 assert.equal(w.replace(/      - name: Run EM09\.8 Thalassian flagship visual checks\n[\s\S]*?(?=      - name: Preserve EM05 national exhibit evidence)/,''),prior(workflow));
 assert.match(w,/run: node scripts\/check-em098-browser\.mjs/);assert.match(w,/path: qa-em098\//);
 const whole='scripts/check-whole-site-browser.mjs';
 assert.equal(acceptedRead(whole).replace("  const em098=JSON.parse(await readFile(new URL('../sources/editorial/em09-8-thalassian-flagship.json',import.meta.url),'utf8'));\n",'').replace('...em097.allowedPaths,...em098.allowedPaths','...em097.allowedPaths').replace("'mesomaic-matriarchy','thalassian-concord','mermaids'","'mesomaic-matriarchy','mermaids'"),prior(whole));
 for(const n of [1,2,3,4,5,6,7]){
  const p='scripts/check-em09'+n+'-browser.mjs';
  let s=read(p).replace("\nimport {historicalThalassianHash} from './em09-thalassian-preservation.mjs';",'').replace('const mapHash=historicalMapHash(route,sha(bytes));const historicalHash=historicalThalassianHash(route,mapHash);','const historicalHash=historicalMapHash(route,sha(bytes));');
  if(n===7)s=s.replace("reconciledSignature.push(route+'\\t'+historicalThalassianHash(route,sha(bytes))+'\\n');","reconciledSignature.push(route+'\\t'+sha(bytes)+'\\n');");
  assert.equal(s,prior(p),p+' all original browser gates and signatures retained');
 }
 const newTarget="await page.goto(origin+base+'articles/thalassian-concord/');";
 const negative="await page.goto(origin+base+'articles/arkos-empire/');";
 for(const [n,positive] of [['02',"assert.equal(await page.locator('.article-layout').getAttribute('data-national-profile'),'thalassian-concord');assert.equal(await page.locator('.national-profile').count(),1);assert.equal(await page.locator('.national-fact-list th[scope=\"row\"]').count(),12);"],['05',"assert.deepEqual(await page.locator('.national-exhibit').evaluateAll(ns=>ns.map(n=>n.dataset.exhibitId)),['TC-IV01','TC-ORG','TC-GEO','TC-TECH']);"]]){
  const p='scripts/check-em'+n+'-browser.mjs';assert.equal(read(p),prior(p).replace(newTarget,newTarget+positive+negative),'new positive scope and untouched Arkos negative control');
 }
 assert.equal(record.renderedPreservation.baselineAllRoutesSHA256,reconciliation.renderedPreservation.reconciledAllRoutesSHA256);
 assert.equal(historicalThalassianHash(thalassianRoute,record.renderedPreservation.newRouteSHA256),record.renderedPreservation.originalRouteSHA256);
 assert.throws(()=>historicalThalassianHash(thalassianRoute,'0'.repeat(64)),/exact author-approved Thalassian render/);
 assert.equal(historicalThalassianHash('articles/mesomaic-matriarchy/index.html','a'.repeat(64)),'a'.repeat(64));
});
test('EM09.8 12 source-backed facts, exact chronology, decentralised organisation, geographical context and 21 specialist links',()=>{
 assert.equal(thalassianProfile.referenceYear,'1762 A.Di.');assert.equal(thalassianProfile.media.length,0);assert.equal(thalassianProfile.groups.length,3);
 const rows=thalassianProfile.groups.flatMap(g=>g.rows);assert.equal(rows.length,12);
 assert.deepEqual(rows.map(r=>r.label),['Recognition','Political order','Local authority','Assembly','Succession','Principal people','Environment','Regional setting','Religion','Technology','Trade and diplomacy','Military authority']);
 for(const r of rows){assert.ok(read(article(r.source)).includes(r.evidence),r.label);assert.ok(record.sourceBlobs[article(r.source)]);}
 const timeline=JSON.parse(read('src/data/timeline.json')).events;
 assert.equal(thalassianChronology.length,17);
 assert.deepEqual(thalassianChronology.flatMap(r=>r.events.map(e=>e.id)),[13,34,36,43,44,54,55,61,84,90,109,112,125,142,145,160,162,181,183,189,196].map(n=>'event-'+String(n).padStart(3,'0')));
 for(const r of thalassianChronology){assert.equal(r.title,r.events[0].title);assert.equal(r.date,r.events.map(e=>e.date).join('; '));for(const e of r.events){const t=timeline.find(t=>t.id===e.id);assert.ok(t);assert.equal(e.title,t.title);assert.equal(e.date,t.date.label);}}
 assert.deepEqual(thalassianOrganisation.items.map(n=>n.label),['Confluence Assembly','Pack Matriarchs']);
 assert.match(thalassianOrganisation.items[0].role,/cannot impose a collective settlement/);
 assert.match(thalassianOrganisation.caveat,/no permanent supreme ruler or unified military command/);
 assert.match(thalassianOrganisation.succession[2].role,/distinct from the Mesomaic Vote of Pursuance/);
 assert.match(thalassianGeography.items[2].role,/does not itself establish political subordination/);
 assert.match(thalassianGeography.caveat,/does not establish a single territorial boundary/);
 assert.equal(thalassianGeography.links[0].source,'atlas-of-the-known-world');
 assert.match(thalassianTechnology.caveat,/varies with wealth, geography and political priorities/);
 for(const e of [thalassianOrganisation,thalassianGeography,thalassianTechnology])for(const x of e.evidence){assert.ok(record.sourceBlobs[article(x.source)]);assert.ok(read(article(x.source)).includes(x.excerpt),x.excerpt);}
 const guide=thalassianGuide.flatMap(g=>g.links);assert.equal(thalassianGuide.length,7);assert.equal(guide.length,21);assert.equal(new Set(guide.map(l=>l.href)).size,21);
 for(const l of [...guide,...thalassianOrganisation.links,...thalassianGeography.links,...thalassianTechnology.links]){assert.equal(l.href,'/Galatonia/articles/'+l.source+'/');assert.ok(record.sourceBlobs[article(l.source)]);assert.ok(read(article(l.source)).includes('title: "'+l.label+'"'));}
 assert.doesNotMatch(JSON.stringify([rows.map(r=>r.value),thalassianChronology,thalassianOrganisation.note,thalassianOrganisation.items,thalassianGeography.note,thalassianTechnology.note,thalassianGuide]),/canonical|author.approved|worldbuilding|editorial|placeholder|illustrative/i);
});
