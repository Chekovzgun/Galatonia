import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {visualCaption, visualCaptionRegistry as record,rehypeInWorldCaptions} from '../src/lib/visual-captions.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
test('Author-directed in-world visual captions retain the exact production source, archive, artwork and routes',()=>{
 const base='9357d1e3605da57a538cf8fffd94d7e7fb7d8135';
 assert.equal(record.baselineTree,base);
 assert.equal(record.baseline,'1c4996d9b929c372244d50547ffd02279b4464e1');
 if(process.env.CI)assert.equal(git('rev-parse',record.baseline+'^{tree}'),base);
 const acceptedTree='188377a4a3834da277b3fcd64dcee4667fc41bc3';
 if(process.env.CI)assert.equal(git('rev-parse','ff550c150e66fb6e4f0bbfd081d1008102aca571^{tree}'),acceptedTree);
 const allowed=['sources/editorial/in-world-visual-captions.json','src/lib/visual-captions.mjs','astro.config.mjs','src/components/Gallery.astro','src/components/NationalProfile.astro','src/components/Atlas.astro','src/pages/articles/[...id].astro','scripts/check-site.mjs','scripts/check-whole-site-browser.mjs','scripts/check-em06-browser.mjs','scripts/check-er03-browser.mjs','scripts/check-er11-typography-browser.mjs','scripts/check-er11-illustrations-browser.mjs','tests/as09-6-consolidation.test.mjs','tests/in-world-visual-captions.test.mjs','scripts/check-in-world-captions.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);
 assert.deepEqual(git('diff','--name-only',base,acceptedTree,'--').split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',base,acceptedTree,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','.github'),'','all protected sources and image assets unchanged');
 assert.equal(record.canonicalCodices,498);assert.equal(record.publicRoutes,510);assert.equal(record.artworkPlacements,145);
 assert.equal(record.entries.length,77);assert.equal(new Set(record.entries.map(x=>x.src)).size,77);
 assert.equal(record.entries.reduce((n,x)=>n+x.routes.length,0),146);
 assert.equal(record.entries.filter(x=>x.previousCaption!==x.caption).length,70);
 assert.equal(record.entries.reduce((n,x)=>n+(x.previousCaption!==x.caption?x.routes.length:0),0),136);
 assert.ok(record.entries.every(x=>x.caption.trim()&&!/\b(?:illustrative|canon|canonical|artist[’']s interpretation)\b/i.test(x.caption)));
 assert.ok(record.entries.every(x=>visualCaption(x.src,x.previousCaption)===x.caption));
 for(const x of record.entries){
  const original=git('ls-tree',base,'public/'+x.src.replace('/Galatonia/',''));
  if(original)assert.equal(git('hash-object','public/'+x.src.replace('/Galatonia/','')),original.split(' ')[2].split('\t')[0]);
 }
 const item=record.entries.find(x=>x.src.includes('as094-d04'));
 const original='<figure id="proof"><img src="'+item.src+'" alt="unchanged"/><figcaption>'+item.previousCaption+'</figcaption></figure>';
 const quote='<figure><blockquote>Unchanged quote</blockquote><figcaption>— Author</figcaption></figure>';
 const tree={type:'root',children:[{type:'raw',value:original+quote}]};
 rehypeInWorldCaptions()(tree);
 assert.equal(tree.children[0].value,original.replace(item.previousCaption,item.caption)+quote);
 assert.throws(()=>visualCaption(item.src,'unapproved caption'));
});
