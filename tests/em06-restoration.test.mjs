import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {artworkByArticle,artworkAssets,artworkBytes} from '../src/lib/em06-public-artwork.mjs';
import {restoredRegister,restoredByArticle,restoredAssets} from '../src/lib/em06-restoration.mjs';
test('Restored archive, complete roster, source targets, and military coverage',()=>{
 assert.equal(restoredRegister.records.length,29);
 assert.equal(Object.keys(restoredAssets).length,58);
 assert.equal(Object.values(artworkByArticle).flat().length,126);
 assert.equal(Object.keys(artworkAssets).length,124);
 assert.equal(new Set(Object.values(artworkByArticle).flat().map(f=>f.id)).size,62);
 for(const [article,figures] of Object.entries(restoredByArticle)){
  const headings=readFileSync('src/content/articles/'+article+'.md','utf8').split('\n').filter(l=>/^#{2,4} /.test(l)).map(l=>l.replace(/^#+ /,'').replace(/–/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
  for(const f of figures){assert(headings.includes(f.target),article+' '+f.target);assert(f.caption.includes('illustrative, not independent evidence of canon'));assert(f.alt);for(const d of f.derivatives)assert.equal(artworkBytes(d.path.split('/').at(-1)).length,d.bytes);}
 }
 for(const id of ['092','093','094','095','096','098','097'])for(const article of ['archon-sphere','archon-armed-forces'])assert(artworkByArticle[article].some(f=>f.id==='EM06-M'+id),article+' missing military artwork '+id);
});
