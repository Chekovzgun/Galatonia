import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import ledger from '../sources/editorial/em09-9-consolidation.json' with {type:'json'};
import reconciliation from '../sources/editorial/em09-production-reconciliation.json' with {type:'json'};
import em098 from '../sources/editorial/em09-8-thalassian-flagship.json' with {type:'json'};
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:30*1024*1024,stdio:['ignore','pipe','pipe']}).trimEnd();
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8').trimEnd();
const paths=s=>s?s.split('\n').sort():[];
const unique=a=>[...new Set(a)].sort();
const development='493b1aacfe4d63fe48716f4533ee98e64fdab0cc',production='e6f45a41a9c111fd29e9581f13d974a86cf2b501';
const historic=p=>git('show',development+':'+p);
const maybeBlob=(tree,p)=>{try{return git('rev-parse','--verify',tree+':'+p);}catch{return null;}};
test('EM09.9 exact acceptance and consolidation-only scope; both histories, all eight accepted presentations and protected production trees intact',()=>{
 assert.deepEqual([ledger.acceptedDevelopment.commit,ledger.acceptedDevelopment.tree,ledger.acceptedDevelopment.ci,ledger.acceptedDevelopment.runId,ledger.acceptedDevelopment.acceptanceCommentId,ledger.production.commit,ledger.production.tree,ledger.production.ci,ledger.production.runId],['fcf32884e73eab1f609295a36d174096a7a5c391',development,529,51354419360,7996874767,'99cfa3a2018f782048c58f25e5e64902b4623bc7',production,527,51334846311]);
 assert.deepEqual([ledger.reconciliation.commit,ledger.reconciliation.tree,ledger.reconciliation.ci,ledger.reconciliation.originalEM09Head,ledger.reconciliation.originalProduction],['642ee7dcb79651c2ecfa407f467dd585ade0547b','c7c62205310b0709987d0c65ae7d05ab923220f4',528,'0ac3cf9da23688a502dce2f349319c78d04ba4de','cd9be80907231d0ee98d0e0a60ed4a1d7305dbd0']);
 if(process.env.CI){
  for(const [commit,tree] of [[ledger.acceptedDevelopment.commit,development],[ledger.production.commit,production],[ledger.reconciliation.commit,ledger.reconciliation.tree]])assert.equal(git('rev-parse',commit+'^{tree}'),tree);
  for(const ancestor of [ledger.acceptedDevelopment.commit,ledger.production.commit,ledger.reconciliation.commit,ledger.reconciliation.originalEM09Head,ledger.reconciliation.originalProduction])git('merge-base','--is-ancestor',ancestor,'HEAD');
 }
 const allowed=['.github/workflows/pages.yml','scripts/check-em099-consolidation.mjs','scripts/check-whole-site-browser.mjs','sources/editorial/em09-9-consolidation.json','tests/em09-8-thalassian-flagship.test.mjs','tests/em09-9-consolidation.test.mjs'].sort();
 assert.deepEqual(ledger.allowedPaths,allowed);
 assert.deepEqual(paths(git('diff','--name-only',development,'--')),allowed);
 assert.equal(git('diff','--name-only',development,'--','src','public','phase-viii','sources/master-timeline','templates','package.json','package-lock.json','astro.config.mjs'),'');
 const prodDelta=paths(git('diff','--name-only',production,development,'--'));
 assert.equal(prodDelta.length,61);
 assert.deepEqual(ledger.preservation.acceptedDevelopmentDelta,prodDelta.map(path=>({path,productionBlob:maybeBlob(production,path),developmentBlob:maybeBlob(development,path)})));
 assert.deepEqual(paths(git('diff','--name-only',production,'--')),unique([...prodDelta,...allowed]));
 const protectedPaths=['src/content/articles','public','src/data','phase-viii','sources/master-timeline'];
 assert.deepEqual(Object.keys(ledger.preservation.protectedTrees).sort(),protectedPaths.sort());
 for(const [p,t] of Object.entries(ledger.preservation.protectedTrees)){
  assert.equal(git('rev-parse',production+':'+p),t);assert.equal(git('rev-parse',development+':'+p),t);assert.equal(git('diff','--name-only',production,'--',p),'');
 }
 assert.equal(paths(git('ls-tree','-r','--name-only',development,'src/content/articles')).length,498);
 const reconPath='sources/editorial/em09-production-reconciliation.json';
 assert.equal(git('hash-object',reconPath),ledger.reconciliation.recordBlob);assert.equal(git('rev-parse',development+':'+reconPath),ledger.reconciliation.recordBlob);
 // Re-run immutable historical QA and retain evidence, with only the new consolidation additions to shared files.
 const workflow='.github/workflows/pages.yml',wf=read(workflow);
 assert.equal(wf.replace(/      - name: Run EM09\.9 consolidation and evidence reconciliation\n[\s\S]*?(?=      - name: Preserve EM05 national exhibit evidence)/,''),historic(workflow));
 assert.match(wf,/run: node scripts\/check-em099-consolidation\.mjs/);assert.match(wf,/path: qa-em099\//);
 assert.match(wf,/github\.event_name != 'pull_request' && github\.ref == 'refs\/heads\/main'/);
 const whole='scripts/check-whole-site-browser.mjs';
 assert.equal(read(whole).replace("  const em099=JSON.parse(await readFile(new URL('../sources/editorial/em09-9-consolidation.json',import.meta.url),'utf8'));\n",'').replace('...em098.allowedPaths,...em099.allowedPaths','...em098.allowedPaths'),historic(whole));
 const testPath='tests/em09-8-thalassian-flagship.test.mjs';
 assert.equal(read(testPath).replace("\n// Preserve the complete accepted CI #529 stage. EM09.9 independently pins its live delta.\nconst accepted='493b1aacfe4d63fe48716f4533ee98e64fdab0cc';\nconst acceptedRead=p=>git('show',accepted+':'+p);",'').replace("git('diff','--name-only',baseline,accepted,'--').split","git('diff','--name-only',baseline,'--').split").replace('const w=acceptedRead(workflow);','const w=read(workflow);').replace('assert.equal(acceptedRead(whole).replace','assert.equal(read(whole).replace'),historic(testPath));
 for(const n of [1,2,3,4,5,6,7,8]){
  const p='scripts/check-em09'+n+'-browser.mjs';
  assert.equal(read(p),historic(p),'all prior browser suites unchanged');
 }
 assert.deepEqual(ledger.release,{draftPR:32,productionUnchanged:true,productionReleaseAuthorised:false,requiresFreshExactHeadCI:true,requiresRenderedAcceptance:true,requiresSeparateAuthorReleaseApproval:true,AS10:'closed',civilianStateEmblem:'deferred',officialSeal:'deferred',outstandingArtworkMasterRecovery:11});
});
test('EM09.9 cumulative exact records, original acceptance references, evidence inventory and all route signatures',()=>{
 assert.equal(ledger.status,'development-consolidation-pending-exact-head-acceptance');assert.equal(ledger.option,'C');
 const flagships=ledger.acceptedFlagships;
 assert.deepEqual(flagships.map(s=>s.article),['loretician-empire','misan-republic','cradle-parliament','algonian-tri-city-kingdom','league-of-principalities','dwarven-city-states','mesomaic-matriarchy','thalassian-concord']);
 assert.deepEqual(flagships.map(s=>[s.acceptedCI,s.acceptedRunId,s.acceptanceCommentId]),[[518,51010137891,7943594511],[520,51039169140,7950573810],[521,51058972992,7951454724],[522,51068405880,7953055295],[523,51079308438,7954618104],[524,51099284370,7975814304],[528,51345390330,7994998533],[529,51354419360,7996874767]]);
 const contexts=[1,2,2,2,2,3,3,3],captureCounts=[44,55,55,55,55,66,66,66];
 const totals={};const artifactIds=[];
 for(const [i,s] of flagships.entries()){
  if(process.env.CI)git('merge-base','--is-ancestor',s.acceptedHead,'HEAD');
  assert.equal(s.stage,'EM09.'+(i+1));assert.equal(s.option,'C');assert.equal(s.revalidatedCI,529);
  assert.equal(git('hash-object',s.record),s.recordBlob);assert.equal(git('rev-parse',development+':'+s.record),s.recordBlob);
  const record=JSON.parse(read(s.record));assert.equal(record.article,s.article);
  const metrics={profileFacts:record.profile.groups.flatMap(g=>g.rows).length,chronologyRows:record.chronology.length,chronologyAnchorReferences:record.chronology.flatMap(r=>r.events).length,contextualExhibits:contexts[i],referencePanels:contexts[i]+1,specialistLinks:record.guide.flatMap(g=>g.links).length,specialistGroups:record.guide.length,targetedCaptures:captureCounts[i]};
  assert.deepEqual(s.metrics,metrics);
  assert.equal(s.panels.length*11,metrics.targetedCaptures);assert.equal(new Set(s.panels).size,s.panels.length);
  assert.equal(s.revalidatedArtifact.expired,false);assert.match(s.revalidatedArtifact.digest,/^sha256:[0-9a-f]{64}$/);assert.match(s.revalidatedArtifact.name,new RegExp('^em09-'+(i+1)+'-.*-51354419360$'));assert.ok(s.revalidatedArtifact.size>0);artifactIds.push(s.revalidatedArtifact.id);
  for(const [k,v] of Object.entries(metrics))totals[k]=(totals[k]||0)+v;
 }
 assert.equal(new Set(artifactIds).size,8);assert.deepEqual(artifactIds,[17673165918,17672642228,17671508469,17672301932,17673051418,17673535374,17672841043,17673345381]);
 assert.deepEqual(totals,{profileFacts:95,chronologyRows:95,chronologyAnchorReferences:124,contextualExhibits:18,referencePanels:26,specialistLinks:157,specialistGroups:51,targetedCaptures:462});
 assert.deepEqual(ledger.totals,{flagships:8,...totals,canonicalCodices:498,publicRoutes:510,artworkPlacements:147,captionedVisualPlacements:148,distinctVisuals:78,contextualPlacements:128,contextualArticles:52,contextualDerivatives:126,codicesAdded:0,codicesRewritten:0,artworkAdded:0,changedProductionHTMLRoutes:8,unchangedProductionHTMLRoutes:502});
 const p=ledger.preservation;assert.equal(p.productionAllRoutesSHA256,reconciliation.renderedPreservation.productionAllRoutesSHA256);assert.equal(p.acceptedAllRoutesSHA256,em098.renderedPreservation.allRoutesSHA256);
 const tc='articles/thalassian-concord/index.html';
 const earlier=Object.fromEntries(Object.entries(reconciliation.renderedPreservation.flagshipRoutes).map(([r,h])=>[r,{productionSHA256:h.productionSHA256,developmentSHA256:h.em09SHA256}]));
 assert.deepEqual(p.flagshipRoutes,{...earlier,[tc]:{productionSHA256:em098.renderedPreservation.originalRouteSHA256,developmentSHA256:em098.renderedPreservation.newRouteSHA256}});
 assert.deepEqual(p.mapRoutes,Object.fromEntries(Object.entries(reconciliation.renderedPreservation.mapRoutes).map(([r,h])=>[r,h.productionSHA256])));
 assert.equal(ledger.priorEvidence.wholeSite.id,17670864413);assert.equal(ledger.priorEvidence.regionalMap.id,17672660986);
 for(const k of ['wholeSite','regionalMap'])assert.match(ledger.priorEvidence[k].digest,/^sha256:[0-9a-f]{64}$/);
});
