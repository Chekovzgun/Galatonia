import {phaseVIIIProduction,historicalSource,historicalBlob} from '../scripts/phase-viii-approved-snapshot.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {nationalExhibits,cellParts} from '../src/lib/national-exhibits.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const hash=p=>execFileSync('git',['hash-object',p],{encoding:'utf8'}).trim();
test('EM05 seven source-grounded exhibits; all accepted article sources preserved',()=>{
 assert.deepEqual(Object.keys(nationalExhibits),['archon-sphere']);
 const all=nationalExhibits['archon-sphere'];assert.equal(all.length,7);
 assert.equal(hash('phase-viii/em05-information-visualisation-evidence.json'),'bedf4286d683870790166dd46ecc2b1d8238c3f4');
 assert.equal(execFileSync('git',['diff','--name-only','14ca5ac82ee7e942103c391031aa82a46e4f163e',phaseVIIIProduction,'--','src/content/articles/','src/data/','public/','sources/'],{encoding:'utf8'}).trim(),'src/content/articles/archon-sphere.md');
 const source=read('src/content/articles/archon-sphere.md');
 assert.equal(hash('phase-viii/em04-approved-article.md'),'9be86adc2051b09f4cf4d4219be645361832c1d0');
 assert.equal(historicalBlob('src/content/articles/archon-sphere.md'),'1975bac6e4607192782ed5b48e20666131fd29d0');
 for(const e of all){for(const s of e.source?[e.source]:e.sources??[]){assert.equal(historicalBlob(s.path),s.blob);if(s.passage)assert.ok(read(s.path).includes(s.passage));for(const t of s.tables??(s.table?[s.table]:[]))assert.ok(read(s.path).includes(t.join('\n')));}
 assert.ok(source.split('\n').some(l=>/^#{2,3} /.test(l)&&l.replace(/^#+ /,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')===e.target));
 for(const t of e.tables)for(const row of t.rows)assert.equal(row.length,t.headers.length);
 }
 const seats=all[0].values;assert.deepEqual(seats.map(r=>r.total),[36,30,18,18,18]);for(const [k,v] of Object.entries({territorial:80,community:40,total:120,share:100}))assert.equal(seats.reduce((sum,r)=>sum+r[k],0),v);
 assert.equal(all[2].tables[0].rows.length,5);assert.equal(all[2].tables[1].rows.length,11);assert.equal(all[4].tables[0].rows.length,6);assert.equal(all[6].tables[0].rows.length,11);
 const events=JSON.parse(read('src/data/timeline.json')).events;assert.equal(all[3].events.length,16);for(const e of all[3].events){const s=events.find(x=>x.id===e.id);assert.equal(e.date,s.date.label);assert.equal(e.title,s.title);assert.equal(e.description,s.description);}
 assert.equal(cellParts('[Example](/Galatonia/articles/example/)').href,'/Galatonia/articles/example/');
});
