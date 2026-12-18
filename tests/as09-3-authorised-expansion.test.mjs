import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const baseline='448805cacdbea4c8cc82a69c7f847b57e3c02d56';
const tree='b72fc84908ee28c45acc6df7368bd86cdb174947';
const production='dac2de1d6b989651b498d3e8cbce7e0f88c7cab6';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const historical=p=>execFileSync('git',['show',tree+':'+p],{maxBuffer:20*1024*1024});
const acceptedAS093='131688f280b028e63292b1abacbc28344c5c834d';
const acceptedAS093Tree='26687b86e71338e4ace99717c7a2b9186d541a1b';
// Run every existing AS09.3 assertion against its exact accepted snapshot. AS09.4 independently checks the entire live tree.
const read=p=>execFileSync('git',['show',acceptedAS093Tree+':'+p],{maxBuffer:20*1024*1024});
const text=p=>read(p).toString('utf8');
const manifest='sources/editorial/phase-6-as09-3-institutional-heraldry.json';
const record=JSON.parse(text(manifest));
const article=id=>'src/content/articles/'+id+'.md';
const sha=b=>createHash('sha256').update(b).digest('hex');
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const ids=['archon-military-ranks-and-uniforms','archon-armed-forces','archon-military-symbols-and-formation-heritage','8th-colour-company','twelve-founding-clans','postwar-fate-of-the-great-clans'];
const masterHashes={
 'public/images/archon-commissioned-rank-chart.webp':'8296647087fb478f4dc4660e159eef5ac449e7ceda02aa42a44fdf1c3f6d9bf1',
 'public/images/archon-enlisted-rank-chart.webp':'fa578bf070d3b92a8f239f39e59142835985ca4f4157fed060028f31cfd2c462',
 'public/images/archon-armed-forces-emblem.png':'3145b6085859def4101e09a7dbcd21359b849adfee469fce160a9db152fbace9',
 'public/images/8th-colour-company-colours.png':'b2790e6e6c055c20ae78d31137c4cd9cd3857a991144ad7901e59a47c25bc2e6',
 'public/images/arkos-twelve-great-clan-devices.png':'98f27b3217dc523b277a4fc2b32846f535223529ff4ee6097121774c28b4bbe0',
 'sources/editorial/as09-3-references/AS09.3-R03_Officer_Uniform_Reference.webp':'119ab7e640e7a516d92ef2ae9068df99a8db2785a4f0e24b58404f92105adb55',
 'sources/editorial/as09-3-references/AS09.3-R04_Enlisted_Uniform_Held_Reference.webp':'972fe3ce646624fbe5c11f1ecad490499651c7e1f9a3c8435c54fa3bf2141bd4'
};
const expectedPlacementPairs=[
 [ids[0],'AS09.3-R02'],[ids[0],'AS09.3-R01'],[ids[1],'AS09.3-E01'],
 [ids[2],'AS09.3-E01'],[ids[2],'AS09.3-C01'],[ids[3],'AS09.3-C01'],[ids[4],'AS09.3-H00']
];
test('AS09.3 exact approved canon, full AS09.2 snapshot preservation, seven placements and all master hashes',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineTree,tree);assert.equal(record.production,production);assert.equal(record.baselineCI,499);
 if(process.env.CI){assert.equal(git('rev-parse',baseline+'^{tree}'),tree);assert.equal(git('rev-parse',acceptedAS093+'^{tree}'),acceptedAS093Tree);}
 assert.deepEqual(record.newArticles,[]);assert.deepEqual(record.revisedArticles,ids);
 assert.deepEqual(record.approvedProofs,['AS09.3-R01','AS09.3-R02','AS09.3-E01','AS09.3-C01',...Array.from({length:12},(_,i)=>'AS09.3-H'+String(i+1).padStart(2,'0'))]);
 assert.deepEqual(record.paused,['EM09','AS10']);
 assert.equal(record.targetArticles,498);assert.equal(record.publicRoutes,510);assert.equal(record.existingArtworkPlacements,128);assert.equal(record.targetArtworkPlacements,135);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.recoveryPending,11);
 const archival=['sources/editorial/as09-3-references/proof_manifest.json','sources/editorial/as09-3-references/generation_prompts.json'];
 const allowed=[...ids.map(article),...Object.keys(masterHashes),...archival,'PHASE-6-WORK-PLAN.md','sources/editorial/expansion-ledger.json',manifest,'tests/as09-2-authorised-expansion.test.mjs','tests/as09-3-authorised-expansion.test.mjs','scripts/check-site.mjs','scripts/audit-editorial.mjs','scripts/check-whole-site-browser.mjs','scripts/check-er03-browser.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);
 assert.deepEqual(git('diff','--name-only',tree,acceptedAS093Tree,'--').split('\n').sort(),allowed,'complete snapshot diff, no unrelated changes');
 const baseArticles=Object.fromEntries(git('ls-tree','-r',tree,'src/content/articles/').split('\n').map(l=>[l.split('\t')[1],l.split(' ')[2].split('\t')[0]]));
 const live=git('ls-tree','-r','--name-only',acceptedAS093Tree,'src/content/articles/').split('\n').filter(n=>n.endsWith('.md')).sort();
 assert.equal(live.length,498);assert.deepEqual(live,Object.keys(baseArticles).sort());
 for(const p of live)if(!ids.map(article).includes(p))assert.equal(blob(read(p)),baseArticles[p],p+' exact preservation');
 assert.deepEqual(record.edits.map(x=>x.id),ids);
 for(const e of record.edits){
   const path=article(e.id),before=historical(path).toString('utf8');
   assert.equal(blob(Buffer.from(before)),e.baselineBlob);
   let expected=before;
   for(const x of e.changes){assert.equal(expected.split(x.before).length,2);expected=expected.replace(x.before,x.after);}
   assert.equal(text(path),expected);assert.equal(text(path),record.expectedSources[e.id]);
   assert.deepEqual(expected.split('\n').filter(l=>/^#{2,4} /.test(l)),before.split('\n').filter(l=>/^#{2,4} /.test(l)));
   assert.deepEqual(expected.split('\n').filter(l=>l.startsWith('|')),before.split('\n').filter(l=>l.startsWith('|')));
   assert.deepEqual(expected.split('\n---\n')[0],before.split('\n---\n')[0],'original frontmatter and relationship roster preserved');
 }
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json').toString('utf8'));
 for(const id of ids)if(ledger.articles[id])ledger.articles[id].sources.push(...record.authorDecisions);
 ledger.workPackages['AS09.3']=record.workPackage;
 assert.deepEqual(JSON.parse(text('sources/editorial/expansion-ledger.json')),ledger);
 for(const [p,hash] of Object.entries(masterHashes)){assert.equal(record.artworkSha256[p],hash);assert.equal(sha(read(p)),hash);}
 for(const p of archival)assert.equal(sha(read(p)),record.artworkSha256[p]);
 const proofArchive=JSON.parse(text(archival[0]));
 assert.equal(record.reviewPdfSha256,proofArchive.review_pdf_sha256);
 for(const f of proofArchive.files){const asset=record.assets[f.id];assert.equal(asset.sha256,f.sha256);assert.equal(asset.sourceFile,f.file);assert.equal(asset.bytes,read(asset.path).length);assert.equal(sha(read(asset.path)),f.sha256);}
 assert.deepEqual(record.newArtworkPlacements.map(x=>[x.article,x.proof]),expectedPlacementPairs);
 for(const item of record.newArtworkPlacements){
   const src=item.asset.replace(/^public\//,'');
   assert.equal(text(article(item.article)).split('src="/Galatonia/'+src+'"').length-1,1,item.id);
   assert.ok(text(article(item.article)).includes('id="'+item.id+'"'));
   assert.ok(text(article(item.article)).includes('<figcaption>'+item.caption+'</figcaption>'));
 }
 for(const [path,hash] of Object.entries(masterHashes).filter(([p])=>p.startsWith('public/'))){
   const src=path.replace(/^public\//,'');
   assert.deepEqual(live.filter(p=>text(p).includes('src="/Galatonia/'+src+'"')).sort(),record.newArtworkPlacements.filter(x=>x.asset===path).map(x=>article(x.article)).sort());
 }
 assert.equal(Object.values(artworkByArticle).flat().length,126);
 assert.equal(sha(read('public/images/archon-national-flag.png')),'1900acef6e0f823681cc9220345dbbd4fd6f69f439c7d5f50ced7707863324b3');
 assert.equal(sha(read('sources/editorial/as09-national-flag-master.svg')),'68e0d24cb7682404d1bf7e54a80e1a3bf0c3f44bb7bf8a8cf3543b44d0be3c22');
 assert.deepEqual(live.filter(p=>text(p).includes('images/archon-national-flag.png')),[article('archon-sphere'),article('flag-of-the-archon-sphere')].sort());
 assert.equal(git('diff','--name-only',tree,acceptedAS093Tree,'--','src/components','src/data','src/layouts','src/lib','src/styles','.github','phase-viii','sources/master-timeline'),'');
 assert.deepEqual(git('diff','--name-only',tree,acceptedAS093Tree,'--','public').split('\n').sort(),Object.keys(masterHashes).filter(p=>p.startsWith('public/')).sort());
 assert.match(text(article(ids[0])),/Private First Class \| PFC/);
 assert.match(text(article(ids[4])),/precise adoption dates of Clan devices/);
});
