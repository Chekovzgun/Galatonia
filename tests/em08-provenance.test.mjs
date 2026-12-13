import test from 'node:test';
import assert from 'node:assert/strict';
import {provenanceInventory} from '../scripts/em08-provenance-inventory.mjs';
test('EM08 additive guide, exact corpus preservation and historical provenance inventory',()=>{
 const inventory=provenanceInventory();
 assert.equal(inventory.articleCount,434);
 assert.equal(inventory.guideLinkCount,18);
 assert.equal(inventory.artworkPlacementCount,39);
 assert.ok(inventory.quotationCount>=2);
});
