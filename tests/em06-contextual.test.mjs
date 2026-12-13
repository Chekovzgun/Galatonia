import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { artworkByArticle, artworkAssets, artworkBytes } from '../src/lib/em06-artwork.mjs';
test('EM06 contextual roster, frozen source, no archive-only derivatives',()=>{
 assert.equal(Object.keys(artworkByArticle).length,14);
 assert.equal(artworkByArticle['archon-sphere'].length,6);
 assert.equal(Object.values(artworkByArticle).flat().length,21);
 assert.equal(Object.keys(artworkAssets).length,30);
 assert.equal(execFileSync('git',['diff','--name-only','0b448037aeee91d5e294a98e1c04dd38bdbfbc89','--','src/content/articles/','src/data/','public/','sources/'],{encoding:'utf8'}).trim(),'');
 for(const [id,figures] of Object.entries(artworkByArticle)){
  const text=readFileSync('src/content/articles/'+id+'.md','utf8');
  const headings=text.split('\n').filter(s=>/^#{2,4} /.test(s)).map(s=>s.replace(/^#+ /,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
  for(const f of figures){
   assert(headings.includes(f.target),id+' '+f.target);assert(f.alt&&f.caption);
   assert(!['EM06-M001','EM06-M068'].includes(f.id));
   for(const d of f.derivatives)assert.equal(artworkBytes(d.path.split('/').at(-1)).length,d.bytes);
  }
 }
});
