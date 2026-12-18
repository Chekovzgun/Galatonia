import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const production='dac2de1d6b989651b498d3e8cbce7e0f88c7cab6';
const snapshot='9a8cfadb34e7f77aa7b3dc08829837b1a66d30bd';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const historical=p=>execFileSync('git',['show',snapshot+':'+p],{maxBuffer:20*1024*1024});
const acceptedAS092Tree='b72fc84908ee28c45acc6df7368bd86cdb174947';
const acceptedAS092='448805cacdbea4c8cc82a69c7f847b57e3c02d56';
// Preserve all prior assertions against the exact accepted AS09.2 snapshot; AS09.3 independently checks the entire live tree.
const read=p=>execFileSync('git',['show',acceptedAS092Tree+':'+p],{maxBuffer:20*1024*1024});
const text=p=>read(p).toString('utf8');
const record=JSON.parse(text('sources/editorial/phase-6-as09-2-national-flag.json'));
const article=id=>'src/content/articles/'+id+'.md';
const sha=b=>createHash('sha256').update(b).digest('hex');
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const paths=['archon-sphere','archonian-national-identity','great-settlement','archonian-civic-celebrations','archonian-remembrance-traditions','archonian-foreign-policy'];
const flag='flag-of-the-archon-sphere';
const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
test('AS09.2 exact author-approved additions, frozen AS08 baseline, authentic flag and existing artwork retention',()=>{
 assert.equal(record.baseline,production);assert.equal(record.baselineTree,snapshot);assert.equal(record.baselineCI,497);
 // CI has full Git history, so require the immutable production commit to resolve to the recorded tree.
 if(process.env.CI){assert.equal(git('rev-parse',production+'^{tree}'),snapshot);assert.equal(git('rev-parse',acceptedAS092+'^{tree}'),acceptedAS092Tree);}
 assert.deepEqual(record.newArticles,[flag]);assert.deepEqual(record.revisedArticles,paths);
 assert.equal(record.targetArticles,498);assert.equal(record.publicRoutes,510);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.existingArtworkPlacements,126);
 assert.deepEqual(record.paused,['EM09','AS10']);assert.equal(record.recoveryPending,11);
 const allowed=[...paths.map(article),article(flag),'public/images/archon-national-flag.png','sources/editorial/as09-national-flag-master.svg','sources/editorial/expansion-ledger.json','sources/editorial/phase-6-as09-2-national-flag.json','tests/as09-2-authorised-expansion.test.mjs','tests/as08-consolidation.test.mjs','tests/em04-history.test.mjs','scripts/check-site.mjs','scripts/audit-editorial.mjs','scripts/check-er03-browser.mjs','scripts/check-em05-browser.mjs','scripts/check-whole-site-browser.mjs','PHASE-6-WORK-PLAN.md'].sort();
 assert.deepEqual(record.allowedPaths,allowed);
 assert.deepEqual(git('diff','--name-only',snapshot,acceptedAS092Tree,'--').split('\n').sort(),allowed,'only explicitly approved changes from complete production tree');
 const tree=Object.fromEntries(git('ls-tree','-r',snapshot,'src/content/articles/').split('\n').map(l=>[l.split('\t')[1],l.split(' ')[2].split('\t')[0]]));
 assert.equal(Object.keys(tree).length,497);
 const live=git('ls-tree','-r','--name-only',acceptedAS092Tree,'src/content/articles/').split('\n').filter(n=>n.endsWith('.md')).sort();
 assert.deepEqual(live,[...Object.keys(tree),article(flag)].sort());
 for(const p of Object.keys(tree))if(!paths.map(article).includes(p))assert.equal(blob(read(p)),tree[p],p+' protected exactly');
 for(const edit of record.edits){
   assert.ok(paths.includes(edit.id));const p=article(edit.id),original=historical(p).toString('utf8');
   assert.equal(blob(Buffer.from(original)),edit.baselineBlob);
   const i=original.indexOf('\n---\n',4);
   let expected=original.slice(0,i)+'\n  - '+flag+original.slice(i);
   if(edit.figure)expected=expected.replace('\nrelated:\n','\n'+edit.figure+'related:\n');
   assert.equal(expected.split(edit.anchor).length,2);
   expected=expected.replace(edit.anchor,edit.beforeAnchor?edit.insertion+edit.anchor:edit.anchor+edit.insertion);
   assert.equal(text(p),expected);assert.equal(text(p),record.expectedSources[edit.id]);
   assert.deepEqual(headings(original),headings(expected));
   for(const paragraph of original.split('\n---\n')[1].trim().split(/\n\s*\n/))assert.ok(expected.includes(paragraph),edit.id+' original passage retained');
   assert.ok(expected.includes('/Galatonia/articles/'+flag+'/'));
 }
 assert.equal(text(article(flag)),record.newSources[flag]);assert.match(text(article(flag)),/^status: canon$/m);
 assert.match(text(article(flag)),/852 A\.Di\./);assert.match(text(article(flag)),/Great Settlement.*851 A\.Di\./);
 for(const id of paths)assert.ok(text(article(flag)).includes('/Galatonia/articles/'+id+'/'));
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json').toString('utf8'));
 ledger.articles[flag]={section:'nations',status:'canon',related:paths,workPackage:'AS09.2 — National flag and civic identity',sources:record.authorDecisions,withheld:record.withheld};
 for(const id of paths)if(ledger.articles[id]){ledger.articles[id].related.push(flag);ledger.articles[id].sources.push(...record.authorDecisions);}
 ledger.workPackages['AS09.2']=record.workPackage;
 assert.deepEqual(JSON.parse(text('sources/editorial/expansion-ledger.json')),ledger);
 assert.deepEqual(record.artworkSha256,{'public/images/archon-national-flag.png':'1900acef6e0f823681cc9220345dbbd4fd6f69f439c7d5f50ced7707863324b3','sources/editorial/as09-national-flag-master.svg':'68e0d24cb7682404d1bf7e54a80e1a3bf0c3f44bb7bf8a8cf3543b44d0be3c22'});
 for(const [p,hash] of Object.entries(record.artworkSha256))assert.equal(sha(read(p)),hash);
 assert.deepEqual(record.newArtworkPlacements,[flag,'archon-sphere'].map(id=>({article:id,location:'infobox figure',asset:'public/images/archon-national-flag.png'})));
 assert.deepEqual(live.filter(p=>text(p).includes('images/archon-national-flag.png')),[article('archon-sphere'),article(flag)].sort());
 assert.equal(Object.values(artworkByArticle).flat().length,126);
 assert.equal(git('diff','--name-only',snapshot,acceptedAS092Tree,'--','src/components','src/data','src/layouts','src/lib','src/styles','.github','phase-viii','sources/master-timeline'),'');
 assert.equal(git('diff','--name-only',snapshot,acceptedAS092Tree,'--','public'),'public/images/archon-national-flag.png');
 assert.equal(git('diff','--name-only',snapshot,acceptedAS092Tree,'--',article('archon-military-symbols-and-formation-heritage')),'');
 assert.match(record.proofApproval,/AS09\.2-02 and AS09\.2-03 deferred/);
});
