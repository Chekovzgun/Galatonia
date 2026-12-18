import {phaseVIIIProduction,historicalSource,historicalBlob} from '../scripts/phase-viii-approved-snapshot.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {artworkByArticle} from '../src/lib/em06-artwork.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const hash=p=>execFileSync('git',['hash-object',p],{encoding:'utf8'}).trim();
test('EM07 exact approved refinement, original passages and provenance preserved',()=>{
 const m=JSON.parse(read('phase-viii/em07-refinement-evidence.json')),base=read('phase-viii/em04-approved-article.md'),current=historicalSource('src/content/articles/archon-sphere.md'),approved=read('phase-viii/em07-approved-article.md');
 assert.equal(hash('phase-viii/em07-refinement-evidence.json'),'e61e7335d632ff4fce74a550cd3bf1bd1c177a9d');
 assert.equal(hash('phase-viii/em04-approved-article.md'),'9be86adc2051b09f4cf4d4219be645361832c1d0');
 assert.equal(hash('phase-viii/em07-approved-article.md'),'1975bac6e4607192782ed5b48e20666131fd29d0');
 assert.equal(historicalBlob('src/content/articles/archon-sphere.md'),'1975bac6e4607192782ed5b48e20666131fd29d0');
 assert.equal(current,approved);
 let reconstructed=base;
 for(const edit of m.edits){assert.equal(reconstructed.split(edit.before).length,2);reconstructed=reconstructed.replace(edit.before,edit.after);}
 assert.equal(current,reconstructed);
 for(const e of m.evidence)for(const s of e.sources){
   // AS09.5 U01 authorises one exact illustration, not a change to the cited passage.
   // Reverse only that additive insertion and verify the original source blob and passage.
   if(s.path==='src/content/articles/archonian-cultural-traditions.md'){
     const record=JSON.parse(read('sources/editorial/phase-6-as09-5-civilian-visual-culture.json'));
     const edit=record.edits.find(x=>x.id==='archonian-cultural-traditions');
     assert.equal(edit.baselineBlob,s.blob);assert.equal(edit.changes.length,1);
     const change=edit.changes[0],live=read(s.path);assert.equal(live.split(change.after).length,2);
     const restored=live.replace(change.after,change.before),bytes=Buffer.from(restored);
     assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),s.blob);
     assert.equal(restored,historicalSource(s.path));assert.ok(restored.includes(s.passage),e.id+' original source');
   }else{assert.equal(hash(s.path),s.blob);assert.ok(read(s.path).includes(s.passage),e.id+' source');}
 }
 const blocks=s=>s.split('\n---\n')[1].trim().split(/\n\s*\n/).filter(b=>!/^#+ /.test(b));
 const heads=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 const old=heads(base),next=heads(current);
 assert.equal(old.length,55);assert.equal(next.length,58);
 assert.deepEqual(next.filter(h=>old.includes(h)),old);
 assert.equal(blocks(base).length,119);assert.equal(blocks(current).length,120);
 const passageMap=JSON.parse(read('phase-viii/archon-sphere-passage-map.json'));
 assert.equal(passageMap.mappedPassages.length,87);
 for(const p of passageMap.mappedPassages)assert.equal(blocks(current).filter(b=>b===p.originalText).length,1,p.id);
 const v=JSON.parse(read('sources/editorial/phase-5-nations-archon.json'));
 for(const r of [...v.edits,...v.integrations])assert.ok(current.includes(r.replacement??r.added));
 const links=s=>[...s.matchAll(/\]\(([^)]+)\)/g)].map(x=>x[1]);
 for(const l of new Set(links(base)))assert.ok(links(current).includes(l),l);
 assert.equal(current.split('\n---\n')[0],base.split('\n---\n')[0]);
 assert.deepEqual(current.split('\n').filter(l=>l.startsWith('|')),base.split('\n').filter(l=>l.startsWith('|')));
 assert.equal(artworkByArticle['archon-sphere'].length,7);
 for(const item of artworkByArticle['archon-sphere'])assert.ok(next.some(h=>h.replace(/^#+ /,'').toLowerCase().replace(/[^a-z0-9]+/g,'-')===item.target),item.id+' preserved target');
 assert.equal(Object.values(artworkByArticle).flat().length,39);
 assert.equal(execFileSync('git',['diff','--name-only','780f38e3e1a5404c5c717457965394de8b60b17a',phaseVIIIProduction,'--','src/content/articles/','public/','src/data/','sources/'],{encoding:'utf8'}).trim(),'src/content/articles/archon-sphere.md');
});
