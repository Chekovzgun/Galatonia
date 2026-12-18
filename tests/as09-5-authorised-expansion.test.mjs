import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {artworkByArticle,artworkBytes} from '../src/lib/em06-public-artwork.mjs';
const baseline='9e35f8998e0d76e2673dab1a6c80ebef026c46ff';
const tree='1590341542f5edfc58753c58a28ff683118b99dc';
const production='dac2de1d6b989651b498d3e8cbce7e0f88c7cab6';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const historical=p=>execFileSync('git',['show',tree+':'+p],{maxBuffer:20*1024*1024});
const acceptedAS095='d1bbc15b85afb38f9c4153295629b76f7a52e6d2';
const acceptedAS095Tree='60f1e10763a9893cacff54baab84f7df0a95bb2e';
// Preserve every AS09.5 acceptance assertion on its exact immutable snapshot. AS09.6 separately protects the entire current tree.
const read=p=>execFileSync('git',['show',acceptedAS095Tree+':'+p],{maxBuffer:20*1024*1024});
const text=p=>read(p).toString('utf8');
const hash=b=>createHash('sha256').update(b).digest('hex');
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const manifest='sources/editorial/phase-6-as09-5-civilian-visual-culture.json';
const proofManifest='sources/editorial/as09-5-proof-manifest.json';
const record=JSON.parse(text(manifest));
const ids=['westmere','archonian-community-institutions','archonian-arts-and-artistic-traditions','archon-maritime-forces','archon-veterans-and-civilian-reintegration','archonian-cultural-traditions','archonian-inland-commerce'];
const targets=['contemporary-character','community-establishments','cultural-institutions','institutional-responsibilities','civilian-employment','cultural-exchange','commercial-geography'];
const hashes=['3f180d818d399df0d0ffcd4986ff8b37d2f0e9293c0f4154c2e27b140e168c38','fa7ab1bf5cbce09180bb150933e46027506cede2201b0c31b64b800077033bd5','bc8a3f344f1da3d544125cf8f9c47bf1d222751b5510714e0607cabfa1b85dd9','83a79057f2791d89064f540c6edcd90d6231fd570f7b6eaa91d7c3ecc14966a0','f03ceca3b3074209a6f068abe82b297d2d96ff0e865b6c85da1381d16b920f0e'];
const old=['b950cc343f605af2a3b527077d08c7d3c81486f1','a3e271a9d718549eba14e7727b35e661af933ab0','d11447be7ca7b620b21a06616416d9522e180864','ef68a4b45ff3a982e8c02e283609222a923f9db6','8b09dc451c29602b7f372b7b3afcc12a7b73ead9','126efe0732c5e960b0893361934de880ba0faa13','f878e0371913686625f48bd4c884f3c6d3c52588'];
const article=id=>'src/content/articles/'+id+'.md';
test('AS09.5 exact approved masters, two exact reuse placements and complete preservation of AS09.4 accepted tree',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineTree,tree);assert.equal(record.production,production);assert.equal(record.baselineCI,502);
 if(process.env.CI){assert.equal(git('rev-parse',baseline+'^{tree}'),tree);assert.equal(git('rev-parse',acceptedAS095+'^{tree}'),acceptedAS095Tree);}
 assert.deepEqual(record.newArticles,[]);assert.deepEqual(record.revisedArticles,ids);
 assert.deepEqual(record.approvedProofs,hashes.map((_,i)=>'AS09.5-V0'+(i+1)));assert.deepEqual(record.approvedReuse,['U01','U02']);
 assert.deepEqual(record.paused,['EM09','AS10']);assert.equal(record.recoveryPending,11);
 assert.equal(record.targetArticles,498);assert.equal(record.publicRoutes,510);assert.equal(record.productionArticles,497);
 assert.equal(record.existingArtworkPlacements,139);assert.equal(record.targetArtworkPlacements,146);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);
 const assets=ids.slice(0,5).map((id,i)=>'public/images/as095-v0'+(i+1)+'-'+id+'.png');
 const allowed=[...ids.map(article),...assets,manifest,proofManifest,'PHASE-6-WORK-PLAN.md','sources/editorial/expansion-ledger.json','tests/as09-4-authorised-expansion.test.mjs','tests/as09-5-authorised-expansion.test.mjs','tests/em07-refinements.test.mjs','scripts/check-site.mjs','scripts/audit-editorial.mjs','scripts/check-whole-site-browser.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);assert.deepEqual(git('diff','--name-only',tree,acceptedAS095Tree,'--').split('\n').sort(),allowed);
 const baseArticles=Object.fromEntries(git('ls-tree','-r',tree,'src/content/articles/').split('\n').map(l=>[l.split('\t')[1],l.split(' ')[2].split('\t')[0]]));
 const live=git('ls-tree','-r','--name-only',acceptedAS095Tree,'src/content/articles/').split('\n').filter(n=>n.endsWith('.md')).sort();
 assert.equal(live.length,498);assert.deepEqual(live,Object.keys(baseArticles).sort());
 for(const p of live)if(!ids.map(article).includes(p))assert.equal(blob(read(p)),baseArticles[p],p+' exact preservation');
 const proof=JSON.parse(text(proofManifest));assert.equal(hash(read(proofManifest)),record.artworkSha256[proofManifest]);
 assert.equal(proof.proofs.length,5);assert.equal(record.newArtworkPlacements.length,5);assert.equal(record.reusePlacements.length,2);
 assert.equal(record.provenance.length,7);assert.deepEqual(record.edits.map(x=>x.id),ids);
 const items=[...record.newArtworkPlacements,...record.reusePlacements];
 for(let i=0;i<7;i++){
  const item=items[i],edit=record.edits[i],path=article(ids[i]),before=historical(path).toString('utf8'),actual=text(path);
  assert.equal(item.article,ids[i]);assert.equal(item.target,targets[i]);assert.equal(blob(Buffer.from(before)),old[i]);assert.equal(edit.baselineBlob,old[i]);
  assert.equal(edit.changes.length,1);const change=edit.changes[0];assert.equal(before.split(change.before).length,2);
  assert.equal(actual,before.replace(change.before,change.after));assert.equal(actual,record.expectedSources[ids[i]]);
  const figures=[...actual.matchAll(new RegExp('<figure class="article-illustration" id="'+item.id+'">[\\s\\S]*?<\\/figure>','g'))];assert.equal(figures.length,1);
  const f=figures[0][0];assert.ok(f.includes('src="'+item.src+'"'));assert.ok(f.includes('href="'+item.fullResolutionLink+'"'));assert.ok(f.includes('alt="'+item.alt+'"'));assert.ok(f.includes('<figcaption>'+item.caption+'</figcaption>'));
  assert.equal(i===0?actual.replace('\n'+f+'\n',''):actual.replace(f+'\n\n',''),before,'source differs only by approved figure');
  assert.deepEqual(live.filter(p=>text(p).includes('src="'+item.src+'"')),[path]);
  if(i<5){
   assert.equal(item.asset,assets[i]);assert.equal(item.proof,record.approvedProofs[i]);assert.equal(item.sha256,hashes[i]);assert.equal(hash(read(item.asset)),hashes[i]);assert.equal(record.artworkSha256[item.asset],hashes[i]);assert.equal(proof.proofs[i].sha256,hashes[i]);assert.equal(proof.proofs[i].filename,item.sourceFile);assert.equal(item.width,1536);assert.equal(item.height,1024);
  }else{
   const [id,source,target,master]=i===5?['EM06-M065','fornstein','urban-society','aa38b6fa7fa782da940e469dcc61ee7db36e4369c5affc6c7e0436f68df7f437']:['EM06-M010','stillbank','contemporary-character','4027eec98a9897a8ae7c503766016f2fd4ec38623b6136a4fd9ce6bf91ae9082'];
   assert.equal(item.proof,record.approvedReuse[i-5]);assert.equal(item.reusedArtwork,id);assert.equal(item.originalArticle,source);assert.equal(item.originalTarget,target);assert.equal(item.masterSha256,master);
   const original=artworkByArticle[source].find(x=>x.id===id);assert.equal(original.target,target);assert.equal(original.caption,item.caption);assert.equal(original.alt,item.alt);
   for(const d of original.derivatives){const name=d.path.split('/').at(-1);assert.equal(item.derivatives['/Galatonia/em06/'+name],d.sha256);assert.equal(hash(artworkBytes(name)),d.sha256);}
   assert.ok(f.includes('srcset="'+item.src+' 720w, '+item.fullResolutionLink+' 1440w"'));
  }
 }
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));for(const id of ids)if(ledger.articles[id])ledger.articles[id].sources.push(...record.authorDecisions);
 ledger.workPackages['AS09.5']=record.workPackage;assert.deepEqual(JSON.parse(text('sources/editorial/expansion-ledger.json')),ledger);
 let count=Object.values(artworkByArticle).flat().length;assert.equal(count,126);
 for(const p of ['phase-6-as09-2-national-flag','phase-6-as09-3-institutional-heraldry','phase-6-as09-4-documentary-identity']){
  const accepted=JSON.parse(historical('sources/editorial/'+p+'.json'));count+=accepted.newArtworkPlacements.length;
  for(const [asset,h] of Object.entries(accepted.artworkSha256))assert.equal(hash(read(asset)),h,'protected prior artwork '+asset);
 }
 assert.equal(count,139);assert.equal(count+items.length,146);
 assert.deepEqual(git('diff','--name-only',tree,acceptedAS095Tree,'--','public').split('\n').sort(),assets.sort());
 assert.equal(git('diff','--name-only',tree,acceptedAS095Tree,'--','src/components','src/data','src/layouts','src/lib','src/pages','src/styles','.github','phase-viii','sources/master-timeline'),'');
});
