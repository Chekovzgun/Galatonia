import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {artworkByArticle as old,artworkAssets as oldAssets,artworkBytes as oldBytes} from '../src/lib/em06-artwork.mjs';
import {artworkByArticle,artworkAssets,artworkBytes,recoveryRegister,inventorySummary} from '../src/lib/em06-expanded-artwork.mjs';
test('Consolidated recovery preserves every prior placement and all source and image bytes',()=>{
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trimEnd();
 assert.equal(git('diff','--name-only','e58e64dfebfd5863418e0c2dd86e464e44ad4136','--','src/content/articles/','src/data/','public/','sources/','src/lib/em06-artwork.mjs','src/components/ContextualArtwork.astro'),'');
 assert.equal(git('ls-files','src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,434);
 for(const [id,items] of Object.entries(old))assert.deepEqual(artworkByArticle[id].slice(0,items.length),items);
 for(const name of Object.keys(oldAssets)){assert.deepEqual(artworkAssets[name],oldAssets[name]);assert.ok(artworkBytes(name).equals(oldBytes(name)));}
 const rows=Object.entries(artworkByArticle).flatMap(([article,items])=>items.map(item=>({article,...item})));
 assert.equal(rows.length,112);assert.equal(Object.keys(artworkByArticle).length,51);assert.equal(Object.keys(artworkAssets).length,118);
 assert.equal(new Set(rows.map(f=>f.id)).size,59);assert.equal(recoveryRegister.records.length,26);assert.equal(inventorySummary.archiveRecords,59+5+34);
 for(const [id,items] of Object.entries(artworkByArticle)){
  const raw=readFileSync('src/content/articles/'+id+'.md','utf8');
  const headings=raw.split('\n').filter(s=>/^#{2,4} /.test(s)).map(s=>s.replace(/^#+ /,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
  assert.equal(new Set(items.map(f=>f.id)).size,items.length);
  for(const f of items){assert.ok(headings.includes(f.target),id+' '+f.target);assert.ok(f.caption&&f.alt);for(const d of f.derivatives)assert.equal(artworkBytes(d.path.split('/').at(-1)).length,d.bytes);}
 }
 for(const id of ['archon-sphere','archon-armed-forces'])for(const n of ['092','093','094','095','096','097'])assert.ok(artworkByArticle[id].some(f=>f.id==='EM06-M'+n),id+' military '+n);
 assert.equal(artworkByArticle['archon-sphere'].length,41);assert.equal(artworkByArticle['archon-armed-forces'].length,14);
 for(const f of rows)assert.ok(!inventorySummary.held.includes(f.id));
});
