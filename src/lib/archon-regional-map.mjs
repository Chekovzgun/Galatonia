// Author-approved additive cartography. Leave the historical EM06 and caption registries immutable.
import assert from 'node:assert/strict';
import record from '../../sources/editorial/archon-regional-map-correction.json' with {type:'json'};
import {artworkByArticle as frozenArtwork, artworkAssets as frozenAssets} from './em06-public-artwork.mjs';
import {visualCaption as frozenCaption, visualCaptionRegistry as frozenCaptions} from './visual-captions.mjs';

export const regionalMapCorrection=record;
const {asset,placements,counts}=record;
const byArticle={...frozenArtwork};
for(const {article,target} of placements){
 assert.ok(byArticle[article]&&!byArticle[article].some(item=>item.id===asset.id));
 byArticle[article]=[...byArticle[article],{id:asset.id,target,title:asset.title,caption:asset.caption,alt:asset.alt,derivatives:asset.derivatives}];
}
export const publicArtworkByArticle=Object.freeze(byArticle);
const assets={...frozenAssets};
for(const derivative of asset.derivatives){
 const name=derivative.path.split('/').at(-1);
 assert.ok(!Object.hasOwn(assets,name),'Cartographic asset collision '+name);
 assets[name]=derivative;
}
export const publicArtworkAssets=Object.freeze(assets);
assert.equal(Object.values(publicArtworkByArticle).flat().length,counts.contextualPlacements);
assert.equal(Object.keys(publicArtworkByArticle).length,counts.contextualArticles);
assert.equal(Object.keys(publicArtworkAssets).length,counts.contextualDerivatives);
const entry={src:'/Galatonia/em06/'+asset.derivatives[0].path.split('/').at(-1),medium:'map',previousCaption:asset.caption,caption:asset.caption,routes:placements.map(p=>'articles/'+p.article+'/index.html')};
export const publicVisualCaptionRegistry=Object.freeze({...frozenCaptions,artworkPlacements:counts.artworkPlacements,captionedVisualPlacements:counts.captionedVisualPlacements,distinctVisuals:counts.distinctVisuals,entries:[...frozenCaptions.entries,entry]});
export function publicVisualCaption(src,previous){
 const path=src.startsWith('/Galatonia/')?src:'/Galatonia/'+src.replace(/^\/+/, '');
 if(path!==entry.src)return frozenCaption(src,previous);
 assert.equal(previous,entry.previousCaption,'Unexpected original regional map caption');
 return entry.caption;
}
