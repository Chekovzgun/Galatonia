import {phaseVIIIProduction,historicalSource,historicalBlob} from '../scripts/phase-viii-approved-snapshot.mjs';
// EM02: additive preservation and source checks, independent of earlier gates.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {nationalProfiles} from '../src/lib/national-profiles.mjs';
test('EM02 pilot facts are sourced; only authorised Archon reconstruction differs from original corpus',()=>{
 const baseline='45a4279b34f9350955c67891cb09c723c4ef2058';
 const changes=execFileSync('git',['diff','--name-only',baseline,phaseVIIIProduction,'--','src/content/articles/'],{encoding:'utf8'}).trim();
 assert.equal(changes,'src/content/articles/archon-sphere.md');
 assert.equal(readFileSync(new URL('../phase-viii/archon-sphere-baseline.md',import.meta.url),'utf8'),execFileSync('git',['show',baseline+':src/content/articles/archon-sphere.md'],{encoding:'utf8'}));
 assert.equal(historicalSource('src/content/articles/archon-sphere.md'),readFileSync(new URL('../phase-viii/em07-approved-article.md',import.meta.url),'utf8'));
 assert.deepEqual(Object.keys(nationalProfiles),['archon-sphere']);
 const profile=nationalProfiles['archon-sphere'];
 assert.equal(profile.media.length,0);
 const rows=profile.groups.flatMap(group=>group.rows);
 assert.equal(rows.length,16);
 assert.equal(new Set(rows.map(row=>row.label)).size,16);
 for(const row of rows){
  const source=readFileSync(new URL('../src/content/articles/'+row.source+'.md',import.meta.url),'utf8');
  assert.ok(source.includes(row.evidence),row.label+' source evidence');
 }
 assert.ok(readFileSync(new URL('../src/content/articles/'+profile.atlas+'.md',import.meta.url),'utf8').includes('Regional continental atlas'));
});
