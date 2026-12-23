// EM09 final consolidation: prove the release candidate matches the accepted eight-flagship site
// and bind every fresh focused browser capture to a single review manifest.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {resolve,relative,join} from 'node:path';
import ledger from '../sources/editorial/em09-9-consolidation.json' with {type:'json'};
const sha=b=>createHash('sha256').update(b).digest('hex');
const root=resolve('dist'),out=resolve('qa-em099');
const preservation=ledger.preservation, totals=ledger.totals;
const routePaths=(await readdir(root,{recursive:true,withFileTypes:true})).filter(x=>x.isFile()&&x.name==='index.html').map(x=>relative(root,join(x.parentPath,x.name))).sort();
assert.equal(routePaths.length,totals.publicRoutes);
assert.equal(routePaths.filter(p=>p.startsWith('articles/')).length,totals.canonicalCodices);
const hashes={},production={},unchanged={};
const signature=entries=>sha(Object.keys(entries).sort().map(p=>p+'\t'+entries[p]+'\n').join(''));
for(const path of routePaths){
 const digest=sha(await readFile(resolve(root,path)));
 hashes[path]=digest;
 const flagship=preservation.flagshipRoutes[path];
 if(flagship){assert.equal(digest,flagship.developmentSHA256,path+' accepted flagship exact bytes');assert.notEqual(digest,flagship.productionSHA256,path+' authorised delta');production[path]=flagship.productionSHA256;}
 else{production[path]=digest;unchanged[path]=digest;}
 if(preservation.mapRoutes[path])assert.equal(digest,preservation.mapRoutes[path],path+' approved production regional map exact bytes');
}
assert.equal(Object.keys(unchanged).length,502);
assert.equal(Object.keys(preservation.flagshipRoutes).length,8);
assert.equal(signature(hashes),preservation.acceptedAllRoutesSHA256,'all 510 routes identical to exact accepted EM09.8');
assert.equal(signature(unchanged),preservation.unchangedProductionRoutesSHA256,'502 unchanged production routes');
assert.equal(signature(production),preservation.productionAllRoutesSHA256,'reconstruct exact 510-route production signature with original flagship hashes');
console.log('EM09.9: all 510 accepted development routes byte-identical; 502 unchanged production routes, eight exact authorised flagship renders and two exact production map routes.');
if(process.argv.includes('--static-only'))process.exit(0);
const configs=[['no-js-390',390],...[320,390,768,1024,1440].flatMap(w=>['light','dark'].map(t=>[w+'-'+t,w]))];
const evidence=[];
for(const [i,stage] of ledger.acceptedFlagships.entries()){
 const path=resolve('qa-em09'+(i+1)),manifestBytes=await readFile(join(path,'manifest.json')),m=JSON.parse(manifestBytes);
 const expected=stage.metrics;
 assert.equal(m.article,stage.article);
 assert.deepEqual([m.profileRows,m.chronologyRows,m.chronologyAnchors,m.specialistGroups,m.specialistLinks,m.screenshots],[expected.profileFacts,expected.chronologyRows,expected.chronologyAnchorReferences,expected.specialistGroups,expected.specialistLinks,expected.targetedCaptures]);
 // EM09.1's historic manifest counted chronology among the two exhibits; all later stages separate it.
 assert.equal(m.exhibits,i===0?expected.referencePanels:expected.contextualExhibits);
 if(i>0)assert.equal(m.referencePanels,expected.referencePanels);
 assert.deepEqual([m.scopeArticles,m.configurations,m.verifiedProductionMapRoutes,m.originalMarkup,m.noJavaScript,m.semanticChecks,m.captureGeometry],[498,10,2,'identical','passed','passed','passed']);
 assert.equal(m.captures.length,expected.targetedCaptures);
 const expectedFiles=configs.flatMap(([prefix])=>stage.panels.map(panel=>prefix+'-'+panel+'.png')).sort();
 assert.deepEqual(m.captures.map(c=>c.file).sort(),expectedFiles,'complete focused matrix: '+stage.stage);
 assert.deepEqual((await readdir(path)).filter(f=>f.endsWith('.png')).sort(),expectedFiles);
 const captures=[];
 for(const c of m.captures){
  const config=configs.find(([prefix])=>c.file===prefix+'-'+c.panel+'.png');
  assert.ok(config);assert.equal(c.width,config[1]);assert.ok(stage.panels.includes(c.panel));
  const b=await readFile(join(path,c.file));assert.ok(b.length>33);
  assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(b.subarray(12,16).toString(),'IHDR');const width=b.readUInt32BE(16),height=b.readUInt32BE(20);
  assert.ok(width>0&&height>0&&Math.abs(width-c.geometry.width)<=2&&Math.abs(height-c.geometry.height)<=2,c.file+' exact capture dimensions');
  captures.push({file:c.file,panel:c.panel,viewport:c.width,width,height,sha256:sha(b)});
 }
 evidence.push({stage:stage.stage,article:stage.article,sourceDirectory:'qa-em09'+(i+1),manifestSHA256:sha(manifestBytes),metrics:expected,captures});
}
assert.equal(evidence.reduce((n,e)=>n+e.captures.length,0),totals.targetedCaptures);
await mkdir(out,{recursive:true});
await writeFile(join(out,'manifest.json'),JSON.stringify({stage:ledger.stage,acceptedBaseline:ledger.acceptedDevelopment.commit,productionBaseline:ledger.production.commit,totals,signature:{production:signature(production),development:signature(hashes),unchangedProduction:signature(unchanged)},flagshipRoutes:preservation.flagshipRoutes,mapRoutes:preservation.mapRoutes,verification:{routeRoster:'passed',staticRoutePreservation:'passed',allEightFreshFocusedBrowserManifests:'passed',captureFileRoster:'passed',captureHeaderAndDimensions:'passed'},evidence},null,2)+'\n');
await writeFile(join(out,'route-hashes.json'),JSON.stringify(hashes,null,2)+'\n');
console.log('EM09.9: consolidated all eight fresh browser manifests, 462 targeted capture checksums and dimensions; 510 route hashes retained in release-review artifact.');
