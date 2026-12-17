import {phaseVIIIProduction,historicalSource,historicalBlob} from '../scripts/phase-viii-approved-snapshot.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
test('EM04 exact approved history, chronology and every EM03 passage retained',()=>{
 const path='src/content/articles/archon-sphere.md',proposal='phase-viii/em04-archon-history-proposal.md',ledger='phase-viii/em04-archon-history-evidence.json',approved='phase-viii/em04-approved-article.md';
 const base=read('phase-viii/archon-sphere-reconstruction-draft.md'),current=read(approved),next=read(proposal),m=JSON.parse(read(ledger));
 assert.equal(git('hash-object','phase-viii/archon-sphere-reconstruction-draft.md'),'73e6f0a116972ced3354b308f963811a6e7c2e2d');
 assert.equal(git('hash-object',proposal),'cada6bcec8f415949ee53750ed6d2e5690f7f836');
 assert.equal(git('hash-object',ledger),'1d79db9111a4519b9208badf918babf435447c5e');
 assert.equal(git('hash-object',approved),'9be86adc2051b09f4cf4d4219be645361832c1d0');
 assert.equal(historicalSource(path),read('phase-viii/em07-approved-article.md'));
 const start=base.indexOf('## History\n\n'),end=base.indexOf('\n## Geography\n',start);
 assert.ok(start>=0&&end>start);
 assert.equal(base.slice(start+12,end).trim(),m.originalHistory.trim());
 assert.equal(current,base.slice(0,start)+next.trimEnd()+'\n'+base.slice(end));
 const blocks=s=>s.trim().split(/\n\s*\n/).filter(b=>!/^#+ /.test(b));
 const original=blocks(m.originalHistory),revised=blocks(next);
 assert.equal(original.length,13);assert.equal(revised.length,25);
 for(const b of original)assert.equal(revised.filter(a=>a===b).length,1);
 const headings=next.split('\n').filter(l=>/^### /.test(l));assert.equal(headings.length,12);
 assert.equal(m.additions.length,12);
 const timeline=JSON.parse(read('src/data/timeline.json'));
 assert.equal(timeline.events.length,200);assert.equal(timeline.eras.length,15);
 const events=new Map(timeline.events.map(e=>[e.id,e]));
 assert.equal(new Set(m.additions.flatMap(a=>a.events.map(e=>e.id))).size,19);
 for(const a of m.additions){
   const section=next.split('### '+a.heading+'\n\n')[1].split(/\n### /)[0];
   assert.ok(section.includes(a.prose),a.heading);
   for(const e of a.events){const actual=events.get(e.id);assert.equal(actual.date.label,e.date);assert.equal(actual.title,e.title);assert.equal(actual.description,e.description);assert.ok(a.prose.includes('/Galatonia/history/#'+e.id));}
   for(const s of a.sources){
     // EM04 records original historical provenance, not the later AS07.2–3 or AS09.2 expansions.
     // Keep the exact checksum at its frozen checkpoint, and require the cited passage in the live article too.
     if(['src/content/articles/great-settlement.md','src/content/articles/third-arkos-civil-war.md','src/content/articles/first-loretician-archon-war.md','src/content/articles/second-loretician-archon-war.md'].includes(s.path)){
       assert.equal(historicalBlob(s.path),s.blob);
       assert.ok(historicalSource(s.path).includes(s.passage));
     }else{
       assert.equal(git('hash-object',s.path),s.blob);
     }
     assert.ok(read(s.path).includes(s.passage),s.path+' original cited passage retained');
   }
 }
});
