// Keep every earlier route signature valid only when the authorised new Concord render matches exactly.
import assert from 'node:assert/strict';
import em098 from '../sources/editorial/em09-8-thalassian-flagship.json' with {type:'json'};
export const thalassianRoute='articles/thalassian-concord/index.html';
export function historicalThalassianHash(route, liveHash){
 if(route!==thalassianRoute)return liveHash;
 assert.equal(liveHash,em098.renderedPreservation.newRouteSHA256,'exact author-approved Thalassian render');
 return em098.renderedPreservation.originalRouteSHA256;
}
