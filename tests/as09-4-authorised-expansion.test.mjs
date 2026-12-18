import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const baseline='131688f280b028e63292b1abacbc28344c5c834d';
const tree='26687b86e71338e4ace99717c7a2b9186d541a1b';
const production='dac2de1d6b989651b498d3e8cbce7e0f88c7cab6';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const historical=p=>execFileSync('git',['show',tree+':'+p],{maxBuffer:20*1024*1024});
const acceptedAS094='9e35f8998e0d76e2673dab1a6c80ebef026c46ff';
const acceptedAS094Tree='1590341542f5edfc58753c58a28ff683118b99dc';
// Retain every AS09.4 assertion against its immutable accepted snapshot; AS09.5 independently protects the entire live tree.
const read=p=>execFileSync('git',['show',acceptedAS094Tree+':'+p],{maxBuffer:20*1024*1024});
const text=p=>read(p).toString('utf8');
const article=id=>'src/content/articles/'+id+'.md';
const hash=b=>createHash('sha256').update(b).digest('hex');
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const manifest='sources/editorial/phase-6-as09-4-documentary-identity.json';
const proofManifest='sources/editorial/as09-4-proof-manifest.json';
const record=JSON.parse(text(manifest));
const ids=['arkosian-articles-of-settlement','great-settlement','archon-sphere','lorraine-voltrune'];
const targets=['constitutional-settlement','constitutional-outcome','third-arkos-civil-war-and-foundation','doctrine-of-common-service'];
const placements=[
  ['AS09.4-D01','public/images/as094-d01-arkosian-articles-of-settlement.png','58c0911f61c4678c6908ea006e8117f1a29dccb8a10113769b8039b098a03439','00e512569d4ed174794f43ec03d48bcd242d2d91'],
  ['AS09.4-D02','public/images/as094-d02-great-settlement.png','9ee2fc575279bc3074d30281c1aebcd13c4c4a52dee64279052156981e6cb8e2','647848f242aa9455f28a48f4ebd9b837daf4cbc5'],
  ['AS09.4-D03','public/images/as094-d03-archon-sphere.png','a56972f81cda0e484374bcb35a022dd994d48ac2e6ae31fc3dc4f74631bad0bd','9bc8af61c89b02877c0a9fe235a77474752a9832'],
  ['AS09.4-D04','public/images/as094-d04-lorraine-voltrune.png','0efae8362aeb1607e5f9ff8208b9afacc59052e3fb2f8582f45b5c7bc2014eb1','3acc95bff40979bc7868b017adb223976a63eeaf']
];
test('AS09.4 exact documentary proofs, four additive contextual figures, complete AS09.3 tree and 135 existing placements preserved',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineTree,tree);assert.equal(record.production,production);assert.equal(record.baselineCI,501);
 if(process.env.CI){assert.equal(git('rev-parse',baseline+'^{tree}'),tree);assert.equal(git('rev-parse',acceptedAS094+'^{tree}'),acceptedAS094Tree);}
 assert.deepEqual(record.newArticles,[]);assert.deepEqual(record.revisedArticles,ids);
 assert.deepEqual(record.approvedProofs,placements.map(x=>x[0]));
 assert.deepEqual(record.paused,['EM09','AS10']);assert.equal(record.recoveryPending,11);
 assert.equal(record.targetArticles,498);assert.equal(record.publicRoutes,510);
 assert.equal(record.existingArtworkPlacements,135);assert.equal(record.targetArtworkPlacements,139);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);
 const allowed=[...ids.map(article),...placements.map(x=>x[1]),manifest,proofManifest,'PHASE-6-WORK-PLAN.md','sources/editorial/expansion-ledger.json','tests/as09-3-authorised-expansion.test.mjs','tests/as09-4-authorised-expansion.test.mjs','scripts/check-site.mjs','scripts/audit-editorial.mjs','scripts/check-whole-site-browser.mjs','scripts/check-er03-browser.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);
 assert.deepEqual(git('diff','--name-only',tree,acceptedAS094Tree,'--').split('\n').sort(),allowed,'complete accepted-tree diff; no unrelated changes');
 const baseArticles=Object.fromEntries(git('ls-tree','-r',tree,'src/content/articles/').split('\n').map(l=>[l.split('\t')[1],l.split(' ')[2].split('\t')[0]]));
 const live=git('ls-tree','-r','--name-only',acceptedAS094Tree,'src/content/articles/').split('\n').filter(n=>n.endsWith('.md')).sort();
 assert.equal(live.length,498);assert.deepEqual(live,Object.keys(baseArticles).sort());
 for(const p of live)if(!ids.map(article).includes(p))assert.equal(blob(read(p)),baseArticles[p],p+' exact preservation');
 assert.deepEqual(record.edits.map(x=>x.id),ids);assert.deepEqual(record.newArtworkPlacements.map(x=>x.article),ids);
 assert.equal(record.newArtworkPlacements.length,4);assert.equal(record.provenance.length,4);
 const proof=JSON.parse(text(proofManifest));assert.equal(hash(read(proofManifest)),record.artworkSha256[proofManifest]);
 assert.equal(proof.proofs.length,4);
 for(let i=0;i<4;i++){
   const item=record.newArtworkPlacements[i],edit=record.edits[i],path=article(item.article),before=historical(path).toString('utf8'),[id,asset,sha,oldBlob]=placements[i];
   assert.equal(item.proof,id);assert.equal(item.asset,asset);assert.equal(item.target,targets[i]);
   assert.equal(item.width,1920);assert.equal(item.height,1440);assert.equal(item.sha256,sha);
   assert.equal(record.artworkSha256[asset],sha);assert.equal(hash(read(asset)),sha);
   assert.equal(proof.proofs[i].sha256,sha);assert.equal(proof.proofs[i].file,item.sourceFile);
   assert.equal(blob(Buffer.from(before)),oldBlob);assert.equal(edit.baselineBlob,oldBlob);
   assert.equal(edit.changes.length,1);
   const change=edit.changes[0];assert.equal(before.split(change.before).length,2);
   const expected=before.replace(change.before,change.after);const actual=text(path);
   assert.equal(actual,expected);assert.equal(actual,record.expectedSources[item.article]);
   const href='/Galatonia/'+asset.replace(/^public\//,'');
   assert.equal(item.fullResolutionLink,href);
   const found=[...actual.matchAll(new RegExp('<figure class="article-illustration" id="'+item.id+'">[\\s\\S]*?<\\/figure>','g'))];
   assert.equal(found.length,1);
   assert.ok(found[0][0].includes('src="'+href+'"'));assert.ok(found[0][0].includes('href="'+href+'"'));
   assert.ok(found[0][0].includes('alt="'+item.alt+'"'));assert.ok(found[0][0].includes('<figcaption>'+item.caption+'</figcaption>'));
   // Independently remove the one approved figure; every original character, passage, link and heading must remain.
   const f=found[0][0]; const restored=i===1?actual.replace('\n'+f+'\n',''):actual.replace(f+'\n\n','');
   assert.equal(restored,before,item.article+' only exact figure insertion');
   assert.deepEqual(live.filter(p=>text(p).includes('src="'+href+'"')),[path]);
 }
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json').toString('utf8'));
 for(const id of ids)if(ledger.articles[id])ledger.articles[id].sources.push(...record.authorDecisions);
 ledger.workPackages['AS09.4']=record.workPackage;
 assert.deepEqual(JSON.parse(text('sources/editorial/expansion-ledger.json')),ledger);
 const flag=JSON.parse(historical('sources/editorial/phase-6-as09-2-national-flag.json'));
 const heraldry=JSON.parse(historical('sources/editorial/phase-6-as09-3-institutional-heraldry.json'));
 assert.equal(Object.values(artworkByArticle).flat().length,126);
 assert.equal(126+flag.newArtworkPlacements.length+heraldry.newArtworkPlacements.length,135);
 assert.equal(135+record.newArtworkPlacements.length,139);
 for(const [p,h] of Object.entries({...flag.artworkSha256,...heraldry.artworkSha256}))assert.equal(hash(read(p)),h,p+' prior master preserved');
 assert.deepEqual(git('diff','--name-only',tree,acceptedAS094Tree,'--','public').split('\n').sort(),placements.map(x=>x[1]).sort());
 assert.equal(git('diff','--name-only',tree,acceptedAS094Tree,'--','src/components','src/data','src/layouts','src/lib','src/pages','src/styles','.github','phase-viii','sources/master-timeline'),'');
 assert.deepEqual(record.provenance[2].incorporatedAssets.map(a=>a.sha256),['7d1156388273765fbdd2127af564a3437959f6088d8cbe254d9aa2982a370e73','1900acef6e0f823681cc9220345dbbd4fd6f69f439c7d5f50ced7707863324b3']);
 assert.deepEqual(record.provenance[3].incorporatedAssets.map(a=>a.sha256),['d5d67801b6f0ac61ddc709fb2b019fea54eee9b4e6521503c8c6a7ad58ec2af3']);
 assert.match(text(article('lorraine-voltrune')),/<blockquote><p>The uniform belongs to the Sphere, not to the blood of the one who wears it\.<\/p><\/blockquote>/);
});
