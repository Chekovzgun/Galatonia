import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
// AS08.9 was released; keep its complete historical gate on the exact immutable released tree. AS09 has an independent complete live gate.
const releasedAS08Tree='9a8cfadb34e7f77aa7b3dc08829837b1a66d30bd';
const bytes=p=>execFileSync('git',['show',releasedAS08Tree+':'+p],{maxBuffer:20*1024*1024});
const read=p=>bytes(p).toString('utf8');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const sourceBlob=s=>blob(Buffer.from(s,'utf8'));
const articlePath=id=>'src/content/articles/'+id+'.md';
const tree=(ref,folder)=>Object.fromEntries(git('ls-tree','-r',ref,'--',folder).trim().split('\n').filter(Boolean).map(l=>[l.split('\t')[1],l.split(' ')[2].split('\t')[0]]));
const idOf=p=>p.slice('src/content/articles/'.length,-3);
const articleTree=ref=>Object.fromEntries(Object.entries(tree(ref,'src/content/articles/')).filter(([p])=>p.endsWith('.md')).map(([p,b])=>[idOf(p),b]));
const sorted=a=>a.slice().sort();
const uniq=a=>sorted([...new Set(a)]);
const production='117db7b37b5613621ad0009f5257f7701de3d2ed';
const contentHead='10dd3a99603caeda2be096cd3da9f283928d59b0';
const record=JSON.parse(read('sources/editorial/phase-6-as08-consolidation.json'));
const paths=sorted(['PHASE-6-WORK-PLAN.md','scripts/check-whole-site-browser.mjs','sources/editorial/phase-6-as08-consolidation.json','tests/as08-8-authorised-expansion.test.mjs','tests/as08-consolidation.test.mjs']);
const heads=['19323c3a369bf3a9b0da48d48d57a01dc4da2f3e','6bf6d006bb668851076e84ba6c45be3cfb67a4d0','b7ea17b4c14cb13977f10cdac2accb80bb045ec9','c7bf3158841695723e67ebd5bf61ff4c1a483908','5357eeb77fff082af62384094cbc4f7bbcad6c3a','8281ee414452261ef4b8b4cd0a90777545168a85','9686863d5f8aaa4221f682aa32edfe410af0a7f6',contentHead];

test('AS08.9 exact consolidation allowlist, immutable article corpus, historical checkpoints and protected assets',()=>{
 assert.equal(record.schemaVersion,1);assert.equal(record.phase,'AS08');assert.equal(record.package,'AS08.9');assert.equal(record.productionBaseline,production);assert.equal(record.contentCheckpoint,contentHead);
 assert.deepEqual(record.productionEvidence,{head:production,ci:487,run:49537292698,regressionArtifact:16878557345,conclusion:'success',deploy:'success',articleCount:472});
 assert.equal(record.model,'Option C — Controlled release preparation');
 assert.deepEqual(record.allowedPaths,paths);
 assert.deepEqual(sorted(git('diff','--name-only',contentHead,releasedAS08Tree,'--').trim().split('\n')),paths,'only five explicitly authorised consolidation paths');
 assert.equal(record.productionArticles,472);assert.equal(record.targetArticles,497);assert.equal(record.publicRoutes,509);
 const base=articleTree(production),expected={...base};
 assert.equal(Object.keys(base).length,472);
 assert.equal(record.packages.length,8);assert.equal(record.acceptedCheckpoints.length,8);
 const newIds=[],revisions=[],changedPaths=[];
 const ledger=JSON.parse(read('sources/editorial/expansion-ledger.json'));
 assert.equal(blob(bytes('sources/editorial/expansion-ledger.json')),record.expansionLedgerBlob);
 assert.equal(record.expansionLedgerBlob,git('rev-parse',contentHead+':sources/editorial/expansion-ledger.json').trim());
 for(const [i,p] of record.packages.entries()){
   const previous=i===0?production:heads[i-1],accepted=heads[i];
   assert.equal(p.id,'AS08.'+(i+1));assert.equal(p.head,accepted);assert.equal(p.baseline,previous);
   assert.equal(git('rev-parse',accepted+'^').trim(),previous,'one package commit');
   assert.equal(read(p.manifest),git('show',accepted+':'+p.manifest),'immutable accepted manifest');
   assert.equal(p.manifestBlob,blob(bytes(p.manifest)));
   assert.equal(p.manifestBlob,git('rev-parse',accepted+':'+p.manifest).trim());
   const m=JSON.parse(read(p.manifest));
   assert.equal(m.baseline,previous);assert.equal(m.baselineCI,487+i);
   assert.equal(p.model,m.model);assert.deepEqual(p.newArticles,m.newArticles);assert.deepEqual(p.revisedArticles,m.revisedArticles);
   assert.deepEqual(ledger.workPackages[p.id],m.workPackage);
   assert.deepEqual(sorted(Object.keys(m.newSources)),sorted(m.newArticles));assert.deepEqual(sorted(Object.keys(m.expectedSources)),sorted(m.revisedArticles));
   assert.equal(m.masterTimelineChanges,0);assert.equal(m.atlasChanges,0);assert.equal(m.artworkChanges,0);
   for(const [id,s] of Object.entries(m.newSources)){assert.ok(!(id in expected),id+' duplicate addition');expected[id]=sourceBlob(s);}
   for(const [id,s] of Object.entries(m.expectedSources)){assert.ok(id in expected,id+' unknown revision');expected[id]=sourceBlob(s);}
   assert.deepEqual(articleTree(accepted),expected,'exact complete historical article corpus for '+p.id);
   const e=record.acceptedCheckpoints[i];
   assert.equal(e.package,p.id);assert.equal(e.evidence.head,accepted);assert.equal(e.evidence.ci,488+i);
   if(i<7){
     const next=JSON.parse(read(record.packages[i+1].manifest));
     assert.deepEqual(e.evidence,next['acceptedAS08'+(i+1)]);assert.equal(e.run,next.baselineRun);
     assert.match(e.artifactDigest,/^sha256:[0-9a-f]{64}$/);assert.equal(e.evidence.articleCount,Object.keys(expected).length);
     assert.equal(e.evidence.failures,0);assert.equal(e.evidence.protectedBlobs,555);
   }else{
     assert.deepEqual(e.evidence,{"head":"10dd3a99603caeda2be096cd3da9f283928d59b0","ci":495,"regressionArtifact":17039380199,"articleCount":497,"protectedBlobs":555,"routeCount":509,"visits":1018,"internalLinks":24098,"fragments":5162,"expandedConfigurations":1988,"screenshots":1288,"failures":0});
     assert.equal(e.run,49880143956);assert.equal(e.artifactDigest,"sha256:45469bb309a5306a558d92f4cae6e40db7189cfeca22d8b0b52db1c3c56ba818");
   }
   newIds.push(...m.newArticles);revisions.push(...m.revisedArticles);changedPaths.push(...m.allowedPaths);
 }
 assert.deepEqual(record.packages.map(p=>p.newArticles.length),[2,3,4,3,3,4,3,3]);assert.deepEqual(record.packages.map(p=>p.revisedArticles.length),[9,11,12,10,10,12,10,12]);
 assert.equal(newIds.length,25);assert.equal(uniq(newIds).length,25);assert.equal(revisions.length,86);
 assert.equal(uniq(revisions).length,61);assert.equal(uniq(revisions).filter(id=>!newIds.includes(id)).length,60);assert.equal(uniq([...newIds,...revisions]).length,85);
 assert.equal(record.newCodices,25);assert.equal(record.revisionOccurrences,86);assert.equal(record.uniqueRevisedArticles,61);assert.equal(record.existingRevisedArticles,60);assert.equal(record.uniqueAffectedArticles,85);
 assert.deepEqual(record.newArticleRoster,uniq(newIds));assert.deepEqual(record.revisedArticleRoster,uniq(revisions));
 const freq={};for(const id of revisions)freq[id]=(freq[id]||0)+1;assert.deepEqual(record.revisionFrequency,freq);
 assert.deepEqual(record.articleBlobs,expected);assert.deepEqual(articleTree(contentHead),expected);
 const live=Object.keys(articleTree(releasedAS08Tree));
 assert.deepEqual(sorted(live),sorted(Object.keys(expected)));
 for(const id of live)assert.equal(blob(bytes(articlePath(id))),expected[id],id+' exact final article blob');
 const productionDiff=git('diff','--name-status',production,contentHead,'--','src/content/articles/').trim().split('\n').map(l=>l.split('\t'));
 assert.deepEqual(sorted(productionDiff.filter(([status])=>status==='A').map(([,p])=>idOf(p))),uniq(newIds));
 assert.deepEqual(sorted(productionDiff.filter(([status])=>status==='M').map(([,p])=>idOf(p))),uniq(revisions).filter(id=>!newIds.includes(id)));
 assert.equal(productionDiff.length,85);
 assert.deepEqual(sorted(git('diff','--name-only',production,contentHead,'--').trim().split('\n')),uniq(changedPaths));
 assert.deepEqual(sorted(git('diff','--name-only',production,releasedAS08Tree,'--').trim().split('\n')),uniq([...changedPaths,...paths]));
 const protectedPaths=['.github','public','src/components','src/data','src/layouts','src/lib','src/styles'];
 assert.deepEqual(sorted(Object.keys(record.protectedTrees)),sorted(protectedPaths));
 for(const p of protectedPaths){assert.equal(record.protectedTrees[p],git('rev-parse',production+':'+p).trim());assert.equal(record.protectedTrees[p],git('rev-parse',contentHead+':'+p).trim());assert.equal(git('diff','--name-only',production,releasedAS08Tree,'--',p),'');}
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);assert.equal(record.protectedHistoricalBlobs,555);
 assert.equal(record.approvedArtworkPlacements,126);assert.equal(Object.values(artworkByArticle).flat().length,126);
 for(const [id,figures] of Object.entries(artworkByArticle)){
   const h=read(articlePath(id)).split('\n').filter(l=>/^#{2,4} /.test(l));const original=git('show',production+':'+articlePath(id)).split('\n').filter(l=>/^#{2,4} /.test(l));assert.deepEqual(h,original);
   const slugs=new GithubSlugger();const anchors=h.map(x=>slugs.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));
 }
 assert.equal(read('sources/editorial/phase-6-as07-consolidation.json'),git('show',production+':sources/editorial/phase-6-as07-consolidation.json'),'AS07 consolidation remains immutable');
 assert.deepEqual(record.acceptedCheckpoints.map(e=>e.artifactDigest),["sha256:803f677bc2d7c98dbb43ea2944e97b7b8366371b857135688a689bb2a2717e03","sha256:fa186ac23580e061fc8b26c82cb179f99d1388d700ea6c5cb00d7020780b037e","sha256:95243ad9bce9c312c45d90c6071845dbccd04a1ee77cf17ee96edf9d8f1ac50d","sha256:e7a90fd145e67071ea64c7c85ddb5ff5391ae89635957c2570abce9ad46abd7d","sha256:a6bfa79132509831ab83b69b9638069d14030388ec7a7fe861381709b00d48ad","sha256:b23725766e75ce792e3f857a792c8921767fbae9344b4a06585527c1290422bc","sha256:a8622c9e4d264428eae5b5bfc7811b0f64c70f045d6202c6121d01920ca4b2b5","sha256:45469bb309a5306a558d92f4cae6e40db7189cfeca22d8b0b52db1c3c56ba818"]);
 assert.deepEqual(record.finalContentRegression,{"archiveEntries":1291,"representativeArticles":161,"reviewedArticleCount":15,"digestVerified":true,"zipCRCVerified":true});
 assert.deepEqual(record.paused,['EM09','AS09','AS10']);assert.match(record.releaseGate,/separate explicit author release approval/);
});
