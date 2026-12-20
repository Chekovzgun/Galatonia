import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {artworkByArticle,artworkAssets,artworkBytes} from '../src/lib/em06-public-artwork.mjs';
const head='d1bbc15b85afb38f9c4153295629b76f7a52e6d2';
const tree='60f1e10763a9893cacff54baab84f7df0a95bb2e';
const production='dac2de1d6b989651b498d3e8cbce7e0f88c7cab6';
const manifest='sources/editorial/phase-6-as09-6-consolidation.json';
const recovery='sources/editorial/as09-6-master-recovery.json';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const historical=p=>execFileSync('git',['show',tree+':'+p],{maxBuffer:20*1024*1024});
const acceptedTree='753a56a12353766961a3dd9388de995614ea5801';
const acceptedHead='1b7d9557d102649e8f421103a8d23aa8067c59c4';
// Preserve all AS09.6 acceptance assertions against the unchanged accepted snapshot.
const read=p=>execFileSync('git',['show',acceptedTree+':'+p],{maxBuffer:20*1024*1024});
const json=p=>JSON.parse(read(p));
const hash=b=>createHash('sha256').update(b).digest('hex');
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const m=json(manifest);
test('AS09.6 immutable consolidation: exact accepted AS09.5 tree, all 146 placements, 498 articles, and separately recorded archival recoveries',()=>{
 assert.equal(m.baseline,head);assert.equal(m.baselineTree,tree);assert.equal(m.baselineCI,503);assert.equal(m.production,production);assert.equal(m.productionCI,497);
 if(process.env.CI){assert.equal(git('rev-parse',head+'^{tree}'),tree);assert.equal(git('rev-parse',acceptedHead+'^{tree}'),acceptedTree);}
 assert.deepEqual(m.newArticles,[]);assert.deepEqual(m.revisedArticles,[]);
 assert.equal(m.targetArticles,498);assert.equal(m.productionArticles,497);assert.equal(m.publicRoutes,510);
 assert.equal(m.existingArtworkPlacements,146);assert.equal(m.targetArtworkPlacements,146);
 assert.equal(m.masterTimelineChanges,0);assert.equal(m.atlasChanges,0);assert.deepEqual(m.paused,['EM09','AS10']);assert.deepEqual(m.deferred,['civilian state emblem','official seal']);
 const allowed=['PHASE-6-WORK-PLAN.md',manifest,recovery,'sources/editorial/expansion-ledger.json','scripts/check-whole-site-browser.mjs','tests/as09-5-authorised-expansion.test.mjs','tests/as09-6-consolidation.test.mjs'].sort();
 assert.deepEqual(m.allowedPaths,allowed);assert.deepEqual(git('diff','--name-only',tree,acceptedTree,'--').split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',tree,acceptedTree,'--','src','public','phase-viii','.github','sources/master-timeline'),'','all article content, assets, templates, CI and chronology untouched');
 const articles=Object.fromEntries(git('ls-tree','-r',tree,'src/content/articles').split('\n').map(l=>[l.split('\t')[1],l.split(' ')[2].split('\t')[0]]));
 assert.deepEqual(m.articleBlobs,articles);assert.equal(Object.keys(articles).length,498);
 const live=git('ls-tree','-r','--name-only',acceptedTree,'src/content/articles').split('\n').filter(n=>n.endsWith('.md')).sort();
 assert.deepEqual(live,Object.keys(articles).sort());for(const p of live)assert.equal(blob(read(p)),articles[p],p+' exact canon preservation');
 const routes=['','history/','peoples/','nations/','geography/','military/','magic-technology/','religion/','calendar/','organisations/','archives/','search/',...live.map(p=>'articles/'+p.split('/').at(-1).slice(0,-3)+'/')].sort();
 assert.equal(routes.length,510);assert.deepEqual(m.routeRoster,routes);
 const expectedLegacy=Object.entries(artworkByArticle).flatMap(([article,items])=>items.map(item=>({article,...item})));
 assert.equal(expectedLegacy.length,126);assert.deepEqual(m.inheritedPlacementRegister,expectedLegacy);
 assert.equal(Object.keys(artworkByArticle).length,52);assert.equal(new Set(expectedLegacy.map(p=>p.id)).size,62);
 assert.deepEqual(m.legacyPublishedDerivatives,artworkAssets);assert.equal(Object.keys(artworkAssets).length,124);
 for(const [name,d] of Object.entries(artworkAssets)){const b=artworkBytes(name);assert.equal(hash(b),d.sha256,name+' exact legacy derivative');assert.equal(b.length,d.bytes);}
 const filenames=['phase-6-as09-2-national-flag','phase-6-as09-3-institutional-heraldry','phase-6-as09-4-documentary-identity','phase-6-as09-5-civilian-visual-culture'];
 const heads=['448805cacdbea4c8cc82a69c7f847b57e3c02d56','131688f280b028e63292b1abacbc28344c5c834d','9e35f8998e0d76e2673dab1a6c80ebef026c46ff',head];
 const cis=[499,501,502,503];const expectedNew=[],hashes={},sourceHashes={};
 for(let n=0;n<filenames.length;n++){
   const p='sources/editorial/'+filenames[n]+'.json',d=json(p),pkg='AS09.'+(n+2);
   sourceHashes[p]=hash(read(p));assert.deepEqual(read(p),historical(p));
   const pack=m.acceptedPackages[n];
   assert.deepEqual(pack,{package:pkg,acceptedHead:heads[n],acceptedCI:cis[n],sourceManifest:p,newArticles:d.newArticles,revisedArticles:d.revisedArticles,approvedProofs:d.approvedProofs??['AS09.2-01'],approvedReuse:d.approvedReuse??[],authorDecisions:d.authorDecisions,placements:d.newArtworkPlacements.length+(d.reusePlacements??[]).length});
   for(const v of [...d.newArtworkPlacements,...(d.reusePlacements??[])]){
     const q={package:pkg,...v};
     if(n===0)Object.assign(q,{proof:'AS09.2-01',alt:'Midnight-blue and ivory horizontal bands with a central golden arch and keystone.',caption:'National flag of the Archon Sphere'});
     if(q.asset)Object.assign(q,{src:'/Galatonia/'+q.asset.replace(/^public\//,''),sha256:d.artworkSha256[q.asset]});
     const source=read('src/content/articles/'+q.article+'.md').toString('utf8');
     assert.ok(source.includes(q.alt));assert.ok(source.includes(q.caption));
     if(q.id)assert.equal(source.split('id="'+q.id+'"').length-1,1);
     if(q.asset)assert.equal(hash(read(q.asset)),q.sha256);
     if(q.reusedArtwork)for(const [path,h] of Object.entries(q.derivatives))assert.equal(hash(artworkBytes(path.split('/').at(-1))),h);
     expectedNew.push(q);
   }
   for(const [f,h] of Object.entries(d.artworkSha256)){assert.equal(hash(read(f)),h);hashes[f]=h;}
 }
 assert.equal(m.acceptedPackages.length,4);assert.deepEqual(m.acceptedSourceManifests,sourceHashes);assert.deepEqual(m.approvedMasterAndReferenceHashes,hashes);assert.deepEqual(m.newPlacementRegister,expectedNew);
 assert.equal(expectedNew.length,20);assert.equal(expectedNew.length+expectedLegacy.length,146);
 assert.equal(new Set(expectedNew.filter(p=>p.asset).map(p=>p.asset)).size,15);assert.equal(m.newPublishedMasters,15);assert.equal(m.publishedUniqueArtworks,77);
 assert.equal(m.approvedVisualProofs,26);assert.equal(m.acceptedPackages.reduce((s,p)=>s+p.approvedProofs.length,0),26);
 assert.equal(m.approvedReusePlacements,2);assert.equal(expectedNew.filter(p=>p.reusedArtwork).length,2);
 assert.equal(m.priorRevisionOccurrences,23);assert.deepEqual(m.priorNewArticles,['flag-of-the-archon-sphere']);
 assert.ok(m.newPlacementRegister.every(p=>p.alt&&p.caption));assert.ok(m.inheritedPlacementRegister.every(p=>p.alt&&p.caption));
 const historicalMasters=m.historicalMasterRegister;assert.equal(historicalMasters.length,98);assert.equal(new Set(historicalMasters.map(a=>a.id)).size,98);
 assert.ok(historicalMasters.every(a=>a.registeredMemberVerified&&a.originalMasterMatches.length&&a.originalMasterMatches.every(v=>v.sha256===a.originalMasterSha256)));
 const published=historicalMasters.filter(a=>a.publicPlacementCount);assert.equal(published.length,62);assert.equal(published.filter(a=>a.selected.masterBytesVerified).length,51);
 assert.equal(published.reduce((s,a)=>s+a.publicPlacementCount,0),126);
 const missing=['EM06-M021','EM06-M044','EM06-M082','EM06-M083','EM06-M084','EM06-M086','EM06-M087','EM06-M088','EM06-M090','EM06-M091','EM06-M097'];
 assert.deepEqual(published.filter(a=>!a.selected.masterBytesVerified).map(a=>a.id).sort(),missing);
 const rec=json(recovery);assert.equal(m.recoveryPending,11);assert.equal(rec.outstanding,11);assert.equal(m.recoveryRegister,recovery);assert.equal(hash(read(recovery)),m.recoveryRegisterSha256);
 assert.deepEqual(rec.records.map(a=>a.id),missing);assert.equal(rec.sourceInventorySha256,m.sourceInventorySha256);
 for(const a of rec.records){const registered=historicalMasters.find(x=>x.id===a.id);assert.equal(a.expectedSelectedMasterSha256,registered.selected.selectedMasterSha256);assert.equal(a.originalMasterSha256,registered.originalMasterSha256);assert.notEqual(a.expectedSelectedMasterSha256,a.originalMasterSha256);assert.equal(registered.selected.selectedMasterMatches.length,0);assert.equal(a.publicPlacements,registered.publicPlacementCount);for(const [name,d] of Object.entries(a.publishedDerivatives))assert.equal(hash(artworkBytes(name)),d.sha256);}
 for(const [p,h] of Object.entries(m.atlas.repositoryFiles)){assert.equal(hash(read(p)),h);assert.deepEqual(read(p),historical(p));}
 assert.equal(m.atlas.dataSha256,'b814a289ff307e3655666e9ab9397a319782491f0902fcc63f8472283536e2f7');assert.deepEqual(m.atlas.publicMapPlates,['EM06-M002','EM06-M003']);
 const e=m.baselineEvidence;assert.equal(e.head,head);assert.equal(e.CI,503);assert.equal(e.artifact,17244708828);assert.equal(e.sha256,'efdb87bf0b40a65690bc7f6c42b7a006520407b42607023b7cd24e5fbe536313');assert.equal(e.zipCRC,'passed');assert.equal(e.articles,498);assert.equal(e.routes,510);assert.equal(e.totalScreenshots,1536);assert.equal(e.protectedBlobs,555);assert.equal(e.placements,146);assert.equal(e.failures,0);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));ledger.workPackages['AS09.6']=m.workPackage;assert.deepEqual(json('sources/editorial/expansion-ledger.json'),ledger);
});

test('Author-requested post-release removal: exact one-figure deletion, all other accepted bytes preserved',()=>{
 const current=p=>readFileSync(new URL('../'+p,import.meta.url));
 const removal=JSON.parse(current('sources/editorial/as09-post-release-removal.json'));
 assert.equal(removal.baseline,'65cc18fcf9eb3481faccf13ec4a285928f86c78c');
 assert.equal(removal.baselineTree,acceptedTree);
 if(process.env.CI)assert.equal(git('rev-parse',removal.baseline+'^{tree}'),acceptedTree);
 const item=removal.removedPlacement;
 assert.equal(item.id,'as094-d03-archon-sphere');assert.equal(item.article,'archon-sphere');assert.equal(item.proof,'AS09.4-D03');
 const prior=m.newPlacementRegister.filter(p=>p.id===item.id);
 assert.equal(prior.length,1);assert.equal(prior[0].asset,item.asset);assert.equal(prior[0].sha256,item.sha256);
 assert.equal(hash(current(item.asset)),item.sha256);
 const path='src/content/articles/archon-sphere.md',before=read(path).toString('utf8');
 const figure=before.match(/^<figure class="article-illustration" id="as094-d03-archon-sphere">.*?<\/figure>\n\n/gm);
 assert.deepEqual(figure,[item.figure]);assert.equal(execFileSync('git',['show','9357d1e3605da57a538cf8fffd94d7e7fb7d8135:'+path],{encoding:'utf8'}),before.replace(item.figure,''));
 const allowed=[path,'sources/editorial/as09-post-release-removal.json','tests/as09-6-consolidation.test.mjs','scripts/check-site.mjs','scripts/check-whole-site-browser.mjs'].sort();
 assert.deepEqual(removal.allowedPaths,allowed);
 const removalTree='9357d1e3605da57a538cf8fffd94d7e7fb7d8135';
 if(process.env.CI)assert.equal(git('rev-parse','1c4996d9b929c372244d50547ffd02279b4464e1^{tree}'),removalTree);
 assert.deepEqual(git('diff','--name-only',acceptedTree,removalTree,'--').split('\n').sort(),allowed);
 assert.equal(removal.previousArtworkPlacements,m.targetArtworkPlacements);assert.equal(removal.targetArtworkPlacements,m.targetArtworkPlacements-1);
 assert.equal(removal.targetArticles,m.targetArticles);assert.equal(removal.publicRoutes,m.publicRoutes);
});
