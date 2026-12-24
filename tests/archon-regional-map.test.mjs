import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {artworkByArticle as frozenArtwork,artworkAssets as frozenAssets} from '../src/lib/em06-public-artwork.mjs';
import {visualCaptionRegistry as frozenCaptions} from '../src/lib/visual-captions.mjs';
import {regionalMapCorrection as r,publicArtworkByArticle as artwork,publicArtworkAssets as assets,publicVisualCaptionRegistry as captions,publicVisualCaption} from '../src/lib/archon-regional-map.mjs';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const read=p=>readFileSync(new URL('../'+p,import.meta.url));
const sha=b=>createHash('sha256').update(b).digest('hex');
const paths=s=>s.trim()?s.trim().split('\n').sort():[];
test('Author-approved regional map is a single additive correction with exact assets, locations and preserved historical records',()=>{
 assert.equal(r.baseline,'cd9be80907231d0ee98d0e0a60ed4a1d7305dbd0');assert.equal(r.baselineTree,'4f8be993c3b8f3e9a2d2d298db1b512d6e52bb20');assert.equal(r.baselineCI,517);
 const productionTree='e6f45a41a9c111fd29e9581f13d974a86cf2b501';
 const productionCommit='99cfa3a2018f782048c58f25e5e64902b4623bc7';
 if(process.env.CI){assert.equal(git('rev-parse',r.baseline+'^{tree}'),r.baselineTree);assert.equal(git('rev-parse',productionCommit+'^{tree}'),productionTree);}
 const first=process.env.CI?git('log','--diff-filter=A','--format=%H',productionCommit,'--','sources/editorial/archon-regional-map-correction.json').split('\n').at(-1):productionTree;
 assert.match(first,/^[0-9a-f]{40}$/);
 assert.deepEqual(paths(git('diff','--name-only',r.baselineTree,productionTree,'--')),r.allowedPaths);
 assert.deepEqual(paths(git('diff','--name-only',r.baselineTree,first,'--')),r.allowedPaths);
 assert.deepEqual(paths(git('diff','--name-only',r.baselineTree,first,'--','src/content/articles','src/data','phase-viii','sources/master-timeline','src/components','src/lib/em06-public-artwork.mjs','src/lib/visual-captions.mjs','sources/editorial/in-world-visual-captions.json')),[]);
 const assetsToAdd=[r.asset.master,...r.asset.derivatives];
 assert.deepEqual(paths(git('diff','--name-only',r.baselineTree,first,'--','public')),r.asset.derivatives.map(d=>d.path).sort());
 for(const d of assetsToAdd){
  const b=read(d.path);assert.equal(b.length,d.bytes);assert.equal(sha(b),d.sha256);
  assert.equal(git('hash-object',d.path),d.gitBlob);
  if(d.path.endsWith('.png')){assert.equal(b.readUInt32BE(16),d.width);assert.equal(b.readUInt32BE(20),d.height)}
  else {assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP')}
 }
 assert.deepEqual(r.placements,[{article:'archon-sphere',target:'regions-and-settlements'},{article:'archon-territories',target:'regional-identities'}]);
 for(const [id,figures] of Object.entries(frozenArtwork)){
  const current=artwork[id];assert.deepEqual(current.slice(0,figures.length),figures,id);
  const placement=r.placements.find(p=>p.article===id);
  assert.equal(current.length,figures.length+(placement?1:0),id);
  if(placement){
   const f=current.at(-1);assert.equal(f.id,r.asset.id);assert.equal(f.target,placement.target);assert.equal(f.caption,r.asset.caption);
   const text=read('src/content/articles/'+id+'.md').toString('utf8');
   assert.ok(text.split('\n').filter(l=>/^#{2,4} /.test(l)).map(l=>l.replace(/^#+ /,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')).includes(placement.target));
  }
 }
 assert.equal(Object.values(frozenArtwork).flat().length,126);
 assert.equal(Object.values(artwork).flat().length,128);
 assert.equal(Object.keys(assets).length,126);
 for(const [n,d] of Object.entries(frozenAssets))assert.deepEqual(assets[n],d);
 assert.deepEqual(captions.entries.slice(0,-1),frozenCaptions.entries);
 assert.equal(frozenCaptions.artworkPlacements,145);assert.equal(captions.artworkPlacements,147);
 assert.equal(captions.distinctVisuals,78);assert.equal(captions.captionedVisualPlacements,148);
 const entry=captions.entries.at(-1);
 assert.equal(publicVisualCaption(entry.src,r.asset.caption),r.asset.caption);
 assert.throws(()=>publicVisualCaption(entry.src,'unapproved caption'));
 assert.deepEqual(entry.routes,r.placements.map(p=>'articles/'+p.article+'/index.html'));
 assert.match(entry.caption,/not administrative divisions/);assert.match(entry.caption,/not to scale/);
 assert.equal(r.counts.canonicalCodices,498);assert.equal(r.counts.publicRoutes,510);
 assert.equal(r.release.productionUnchanged,true);assert.equal(r.release.exactHeadCIRequired,true);assert.equal(r.release.renderedAcceptanceRequired,true);
});
