import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {artworkByArticle as frozen} from '../src/lib/em06-artwork.mjs';
import {artworkByArticle,artworkAssets,artworkBytes,additionalPlacements} from '../src/lib/em06-public-artwork.mjs';
test('Additive artwork placement preserves every previously accepted placement, asset and article source',()=>{
 assert.equal(Object.values(frozen).flat().length,39);
 assert.equal(Object.values(artworkByArticle).flat().length,126);
 assert.equal(artworkByArticle['archon-sphere'].length,49);
 assert.equal(artworkByArticle['archon-armed-forces'].length,17);
 for(const [id,figures] of Object.entries(frozen))assert.deepEqual(artworkByArticle[id].slice(0,figures.length),figures);
 for(const [article,placements] of Object.entries(additionalPlacements)){
  const headings=readFileSync('src/content/articles/'+article+'.md','utf8').split('\n').filter(l=>/^#{2,4} /.test(l)).map(l=>l.replace(/^#+ /,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
  for(const [id,target] of Object.entries(placements)){
   assert(headings.includes(target),article+' '+target);
   const f=artworkByArticle[article].find(f=>f.id===id);
   assert.equal(f.target,target);
   for(const d of f.derivatives)assert.equal(artworkBytes(d.path.split('/').at(-1)).length,d.bytes);
  }
 }
 assert.equal(Object.keys(artworkAssets).length,124);
});
