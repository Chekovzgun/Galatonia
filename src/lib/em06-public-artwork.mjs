// Additive flagship placement roster. The accepted Phase VIII reader and asset hashes remain frozen.
import assert from 'node:assert/strict';
import {artworkByArticle as frozen, artworkAssets as frozenAssets, artworkBytes as frozenBytes} from './em06-artwork.mjs';
import {restoredByArticle,restoredAssets,restoredBytes} from './em06-restoration.mjs';
export const artworkAssets=Object.freeze({...frozenAssets,...restoredAssets});
export function artworkBytes(name){return Object.hasOwn(frozenAssets,name)?frozenBytes(name):restoredBytes(name);}
export const additionalPlacements=Object.freeze({
  "archon-sphere": {
    "EM06-M039": "third-arkos-civil-war-and-foundation",
    "EM06-M040": "first-arkos-civil-war",
    "EM06-M034": "second-arkos-civil-war",
    "EM06-M049": "early-constitutional-development",
    "EM06-M053": "third-arkos-civil-war-and-foundation",
    "EM06-M044": "industrialisation",
    "EM06-M056": "science-and-technology",
    "EM06-M060": "regions-and-settlements",
    "EM06-M061": "national-identity-and-heritage",
    "EM06-M063": "regions-and-settlements",
    "EM06-M069": "physical-geography",
    "EM06-M070": "matriarch-council",
    "EM06-M054": "military-identity",
    "EM06-M097": "personnel-and-recruitment",
    "EM06-M021": "economy",
    "EM06-M083": "intergenerational-relationships",
    "EM06-M084": "population-and-society",
    "EM06-M086": "education-and-professional-life",
    "EM06-M087": "society",
    "EM06-M088": "culture",
    "EM06-M090": "culture",
    "EM06-M091": "culture",
    "EM06-M067": "regional-cultural-identities"
  },
  "archon-armed-forces": {
    "EM06-M039": "imperial-heritage-and-the-civil-wars",
    "EM06-M097": "training-and-education",
    "EM06-M054": "founding-military-leadership",
    "EM06-M057": "industrialisation-and-mechanisation",
    "EM06-M058": "military-identity-and-traditions",
    "EM06-M056": "equipment-traditions"
  }
});
const source=new Map(Object.values(frozen).flat().map(f=>[f.id,f]));
const current=Object.fromEntries(Object.entries(frozen).map(([article,items])=>[article,[...items]]));
for(const [article,placements] of Object.entries(additionalPlacements)){
 const items=current[article]??=[];
 for(const [id,target] of Object.entries(placements)){
  assert(source.has(id),'Unknown frozen artwork '+id);
  assert(!items.some(f=>f.id===id),'Duplicate article artwork '+article+' '+id);
  items.push({...source.get(id),target});
 }
}
for(const [article,items] of Object.entries(frozen))assert.deepEqual(current[article].slice(0,items.length),items);
assert.equal(Object.values(current).flat().length,68,'Retain all draft redistribution placements');
for(const [article,figures] of Object.entries(restoredByArticle)){const items=current[article]??=[];for(const f of figures){assert(!items.some(i=>i.id===f.id));items.push(f);}}
assert.equal(Object.keys(current).length,52);
assert.equal(Object.values(current).flat().length,126);
assert.equal(current['archon-sphere'].length,49);
assert.equal(current['archon-armed-forces'].length,17);
assert.equal(new Set(Object.values(current).flat().map(f=>f.id)).size,62);
assert.equal(Object.keys(artworkAssets).length,124);
for(const [name,d] of Object.entries(frozenAssets))assert.deepEqual(artworkAssets[name],d);
export const artworkByArticle=Object.freeze(current);
