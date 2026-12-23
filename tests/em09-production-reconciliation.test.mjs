import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {historicalMapHash,reconciliation as r} from '../scripts/em09-map-reconciliation.mjs';
import {regionalMapCorrection as map} from '../src/lib/archon-regional-map.mjs';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:30*1024*1024}).trimEnd();
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8').trimEnd();
const names=s=>s?s.split('\n').sort():[];
const unique=a=>[...new Set(a)].sort();
const old='d9d2dec61a9f3357ee0fd7cc5fd1c002a87ccc5b',prod='e6f45a41a9c111fd29e9581f13d974a86cf2b501',base='4f8be993c3b8f3e9a2d2d298db1b512d6e52bb20';
const acceptedReconciliation='c7c62205310b0709987d0c65ae7d05ab923220f4';
// Re-run the complete immutable reconciliation checks against CI #528; EM09.8 independently pins its live delta.
const reconciledRead=p=>git('show',acceptedReconciliation+':'+p);
const derivatives=map.asset.derivatives.map(d=>d.path).sort();
test('Reconciliation: both exact parent trees, additive map and EM09 scopes, no unrelated live changes',()=>{
 assert.deepEqual([r.em09Parent.commit,r.em09Parent.tree,r.productionParent.commit,r.productionParent.tree,r.productionParent.ci,r.originalProduction.tree],['0ac3cf9da23688a502dce2f349319c78d04ba4de',old,'99cfa3a2018f782048c58f25e5e64902b4623bc7',prod,527,base]);
 if(process.env.CI){
  assert.equal(git('rev-parse',r.em09Parent.commit+'^{tree}'),old);
  assert.equal(git('rev-parse',r.productionParent.commit+'^{tree}'),prod);
  // Both histories must be ancestors; no rebasing, rewriting, or replacing the accepted map history.
  for(const parent of [r.em09Parent.commit,r.productionParent.commit])git('merge-base','--is-ancestor',parent,'HEAD');
 }
 const additional=unique([...Array.from({length:7},(_,i)=>'scripts/check-em09'+(i+1)+'-browser.mjs'),'scripts/em09-map-reconciliation.mjs','sources/editorial/em09-production-reconciliation.json','tests/em09-production-reconciliation.test.mjs',...['1-loretician','2-misan','3-cradle','4-algonian','7-mesomaic'].map(s=>'tests/em09-'+s+'-flagship.test.mjs')]);
 assert.deepEqual(r.additionalQAPaths,additional);
 assert.deepEqual(r.allowedPaths,unique([...map.allowedPaths,...additional]));
 assert.deepEqual(names(git('diff','--name-only',base,prod,'--')),map.allowedPaths);
 assert.deepEqual(names(git('diff','--name-only',old,acceptedReconciliation,'--')),r.allowedPaths);
 // Exact preservation of all old codices, original artwork, canonical data and accepted presentation components.
 assert.equal(git('diff','--name-only',old,acceptedReconciliation,'--','src/content/articles','src/data','phase-viii','sources/master-timeline','src/components','src/lib/em06-public-artwork.mjs','src/lib/visual-captions.mjs','sources/editorial/in-world-visual-captions.json','sources/editorial/as09-6-master-recovery.json'),'');
 assert.deepEqual(names(git('diff','--name-only',old,'--','public')),derivatives);
 assert.equal(git('diff','--name-only',prod,'--','public','src/content/articles','src/data','phase-viii','sources/master-timeline'),'');
 // All production-only inputs are identical, including master, derivatives, records, overlay, and preserved QA.
 const shared=['.github/workflows/pages.yml','scripts/check-whole-site-browser.mjs','src/pages/articles/[...id].astro','tests/archon-regional-map.test.mjs'];
 for(const p of map.allowedPaths.filter(p=>!shared.includes(p))){
  assert.equal(git('hash-object',p),git('rev-parse',prod+':'+p),p+' exact production blob');
 }
 for(const p of ['sources/editorial/em09-1-loretician-flagship.json','sources/editorial/em09-2-misan-flagship.json','sources/editorial/em09-3-cradle-flagship.json','sources/editorial/em09-4-algonian-flagship.json','sources/editorial/em09-5-league-flagship.json','sources/editorial/em09-6-dwarven-flagship.json','sources/editorial/em09-7-mesomaic-flagship.json'])assert.equal(git('hash-object',p),git('rev-parse',old+':'+p),p+' historic record unchanged');
 const template='src/pages/articles/[...id].astro';
 const oldTemplate=git('show',old+':'+template);
 assert.equal(reconciledRead(template),oldTemplate.replace("import { artworkByArticle } from '../../lib/em06-public-artwork.mjs';","import { publicArtworkByArticle as artworkByArticle, publicVisualCaption } from '../../lib/archon-regional-map.mjs';").replace("caption:visualCaption(sitePath('em06/'","caption:publicVisualCaption(sitePath('em06/'"),'only the two production map integration edits');
 const workflow='.github/workflows/pages.yml';
 const productionWorkflow=git('show',prod+':'+workflow);
 const mapStep=productionWorkflow.match(/      - name: Preserve Archon regional cartography evidence\n[\s\S]*?(?=      - run: node scripts\/check-search-browser.mjs)/)[0];
 assert.equal(reconciledRead(workflow),git('show',old+':'+workflow).replace('      - run: node scripts/check-search-browser.mjs',mapStep+'      - run: node scripts/check-search-browser.mjs'),'all prior CI stages plus exact map stage');
 assert.match(read(workflow),/github\.event_name != 'pull_request' && github\.ref == 'refs\/heads\/main'/);
 const whole='scripts/check-whole-site-browser.mjs';
 assert.equal(reconciledRead(whole),git('show',old+':'+whole).replace('// R09:',"import { regionalMapCorrection } from '../src/lib/archon-regional-map.mjs';\n// R09:").replace('  const removedPlacement=removal.removedPlacement;',"  const reconciliation=JSON.parse(await readFile(new URL('../sources/editorial/em09-production-reconciliation.json',import.meta.url),'utf8'));\n  const removedPlacement=removal.removedPlacement;").replace('...em097.allowedPaths])','...em097.allowedPaths,...regionalMapCorrection.allowedPaths,...reconciliation.allowedPaths])'),'exact cumulative source allowlist, prior checks preserved');
 assert.deepEqual(r.counts,map.counts);
 assert.equal(r.release.AS10,'closed');assert.equal(r.release.draftPR,32);assert.equal(r.release.productionUnchanged,true);
});
test('Reconciliation: historical hash substitutions require byte-identical production map and preserve complete live signature',()=>{
 const {mapRoutes,flagshipRoutes,publicRoutes,originalEM09UnchangedRoutes,productionUnchangedRoutes}=r.renderedPreservation;
 assert.deepEqual(Object.keys(mapRoutes),['articles/archon-sphere/index.html','articles/archon-territories/index.html']);
 assert.equal(publicRoutes,510);assert.equal(originalEM09UnchangedRoutes,508);assert.equal(productionUnchangedRoutes,503);
 assert.equal(Object.keys(flagshipRoutes).length,7);
 for(const [route,hashes] of Object.entries(mapRoutes)){
  assert.notEqual(hashes.historicSHA256,hashes.productionSHA256);
  assert.equal(historicalMapHash(route,hashes.productionSHA256),hashes.historicSHA256);
  assert.throws(()=>historicalMapHash(route,hashes.historicSHA256),/must match verified production map exactly/);
 }
 const untouched='articles/mesomaic-matriarchy/index.html',digest='a'.repeat(64);
 assert.equal(historicalMapHash(untouched,digest),digest);
 assert.equal(mapRoutes['articles/archon-sphere/index.html'].historicSHA256,JSON.parse(read('sources/editorial/em09-7-mesomaic-flagship.json')).renderedPreservation.archonRouteSHA256);
 for(const n of [1,2,3,4,5,6,7]){
  const p='scripts/check-em09'+n+'-browser.mjs',s=reconciledRead(p),before=git('show',old+':'+p);
  // Every existing semantic/browser gate after the static check is unchanged (except evidence metadata).
  const originalBrowser=before.slice(before.indexOf("if(process.argv.includes('--static-only'))")).split('\n');
  const browser=s.slice(s.indexOf("if(process.argv.includes('--static-only'))")).split('\n');
  assert.deepEqual(browser.filter(l=>!l.includes('JSON.stringify({article:slug,')),originalBrowser.filter(l=>!l.includes('JSON.stringify({article:slug,')),p+' browser interaction assertions unchanged');
  assert.match(s,/historicalMapHash\(route,sha\(bytes\)\)/);
 }
 assert.match(read('scripts/check-em097-browser.mjs'),/reconciliation\.renderedPreservation\.reconciledAllRoutesSHA256/);
});
