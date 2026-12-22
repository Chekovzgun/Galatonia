import {phaseVIIIProduction,historicalSource,historicalBlob} from '../scripts/phase-viii-approved-snapshot.mjs';
// EM02: additive preservation and source checks, independent of earlier gates.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {nationalProfiles} from '../src/lib/national-profiles.mjs';
const historicalProfileSource=execFileSync('git',['show',phaseVIIIProduction+':src/lib/national-profiles.mjs'],{encoding:'utf8'});
const {nationalProfiles:historicalProfiles}=await import('data:text/javascript;base64,'+Buffer.from(historicalProfileSource).toString('base64'));
test('EM02 pilot facts are sourced; only authorised Archon reconstruction differs from original corpus',()=>{
 const baseline='45a4279b34f9350955c67891cb09c723c4ef2058';
 const changes=execFileSync('git',['diff','--name-only',baseline,phaseVIIIProduction,'--','src/content/articles/'],{encoding:'utf8'}).trim();
 assert.equal(changes,'src/content/articles/archon-sphere.md');
 assert.equal(readFileSync(new URL('../phase-viii/archon-sphere-baseline.md',import.meta.url),'utf8'),execFileSync('git',['show',baseline+':src/content/articles/archon-sphere.md'],{encoding:'utf8'}));
 assert.equal(historicalSource('src/content/articles/archon-sphere.md'),readFileSync(new URL('../phase-viii/em07-approved-article.md',import.meta.url),'utf8'));
 assert.deepEqual(Object.keys(nationalProfiles),['archon-sphere']);
 const profile=nationalProfiles['archon-sphere'];
 assert.equal(profile.media.length,0);
 const original=historicalProfiles['archon-sphere'];
 const rows=original.groups.flatMap(group=>group.rows);
 for(const group of original.groups){const live=profile.groups.find(g=>g.title===group.title);assert.ok(live,group.title);assert.deepEqual(live.rows.slice(0,group.rows.length),group.rows);}
 assert.equal(profile.referenceYear,original.referenceYear);assert.equal(profile.atlas,original.atlas);
 assert.equal(rows.length,16);
 assert.equal(new Set(rows.map(row=>row.label)).size,16);
 for(const row of rows){
  const source=readFileSync(new URL('../src/content/articles/'+row.source+'.md',import.meta.url),'utf8');
  assert.ok(source.includes(row.evidence),row.label+' source evidence');
 }
 assert.ok(readFileSync(new URL('../src/content/articles/'+profile.atlas+'.md',import.meta.url),'utf8').includes('Regional continental atlas'));
});
