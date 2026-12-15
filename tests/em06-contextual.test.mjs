import {phaseVIIIProduction,historicalSource,historicalBlob} from '../scripts/phase-viii-approved-snapshot.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { artworkByArticle, artworkAssets, artworkBytes } from '../src/lib/em06-artwork.mjs';
test('EM06 contextual roster, frozen source, no archive-only derivatives',()=>{
 assert.equal(Object.keys(artworkByArticle).length,30);
 assert.equal(artworkByArticle['archon-sphere'].length,7);
 assert.equal(Object.values(artworkByArticle).flat().length,39);
 assert.equal(Object.keys(artworkAssets).length,66);
 for(const id of ['EM06-M054','EM06-M056','EM06-M057','EM06-M058']){
  const figure=Object.values(artworkByArticle).flat().find(f=>f.id===id);
  assert(figure,id+' portrait retained');
  assert.deepEqual(figure.derivatives.map(d=>[d.width,d.height]),[[720,960],[1086,1448]],id+' original-resolution portrait retained');
 }
 assert.equal(new Set(Object.values(artworkByArticle).flat().map(f=>f.id)).size,33);
 assert.equal(artworkByArticle['archon-sphere'].find(f=>f.id==='EM06-M082').title,'Municipal waterworks');
 assert.equal(artworkByArticle['archon-military-training-and-education'].find(f=>f.id==='EM06-M097').title,'Recruit familiarisation');
 assert.deepEqual(artworkByArticle['archonian-everyday-life'].map(f=>f.id).sort(),['EM06-M021','EM06-M084']);
 // EM07 author-approved flagship change: keep the EM06-era archive exact,
 // and allow only the specifically locked EM07 source in the live corpus.
 const archon='src/content/articles/archon-sphere.md';
 const em06Base='0b448037aeee91d5e294a98e1c04dd38bdbfbc89';
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8'});
 assert.equal(git('diff','--name-only',em06Base,phaseVIIIProduction,'--','src/content/articles/','src/data/','public/','sources/').trim(),archon);
 assert.equal(readFileSync('phase-viii/em04-approved-article.md','utf8'),git('show',em06Base+':'+archon));
 assert.equal(git('hash-object','phase-viii/em04-approved-article.md').trim(),'9be86adc2051b09f4cf4d4219be645361832c1d0');
 assert.equal(git('hash-object','phase-viii/em07-approved-article.md').trim(),'1975bac6e4607192782ed5b48e20666131fd29d0');
 assert.equal(historicalBlob(archon),'1975bac6e4607192782ed5b48e20666131fd29d0');
 assert.equal(historicalSource(archon),readFileSync('phase-viii/em07-approved-article.md','utf8'));
 // Artwork implementation, register and transport archives remain exactly as accepted at CI #454.
 assert.equal(git('diff','--name-only','cab9a3726b6e74df458d79a0dfbc5c8daa3bd907','--','src/lib/em06-artwork.mjs','src/components/ContextualArtwork.astro','phase-viii/Galatonia_EM06_Final_Display.zip','phase-viii/Galatonia_EM06_Phone_1.zip','phase-viii/Galatonia_EM06_Phone_2.zip','phase-viii/Galatonia_EM06_Phone_3_retry.zip').trim(),'');
 const assetRoute='src/pages/em06/[asset].webp.ts';
 assert.equal(readFileSync(assetRoute,'utf8'),git('show','cab9a3726b6e74df458d79a0dfbc5c8daa3bd907:'+assetRoute).replace('em06-artwork.mjs','em06-public-artwork.mjs'));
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
