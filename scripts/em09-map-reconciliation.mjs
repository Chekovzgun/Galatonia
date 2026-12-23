// Preserve the exact historic EM09 signatures while positively verifying the two approved map renders.
import assert from 'node:assert/strict';
import reconciliation from '../sources/editorial/em09-production-reconciliation.json' with { type:'json' };
export { reconciliation };
export function historicalMapHash(route, liveSHA256) {
 const map=reconciliation.renderedPreservation.mapRoutes[route];
 if(!map)return liveSHA256;
 assert.equal(liveSHA256,map.productionSHA256,route+' must match verified production map exactly');
 return map.historicSHA256;
}
