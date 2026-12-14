import {phaseVIIIProduction,historicalSource,historicalBlob} from '../scripts/phase-viii-approved-snapshot.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('EM03 public migration retains the full original archive and every mapped passage',()=>{
 const m=JSON.parse(read('phase-viii/archon-sphere-passage-map.json'));
 const archive=read(m.archive), draft=read(m.candidate);
 const source=execFileSync('git',['show',m.baselineCommit+':'+m.sourcePath],{encoding:'utf8'});
 assert.equal(m.sourcePath,'src/content/articles/archon-sphere.md');
 assert.equal(m.baselineCommit,'45a4279b34f9350955c67891cb09c723c4ef2058');
 assert.equal(m.sourceBlob,'69ac1653c78d21f6391c65212169817b7f7063c4');
 assert.equal(archive,source);
 assert.equal(historicalSource(m.sourcePath),read('phase-viii/em07-approved-article.md'));
 assert.equal(execFileSync('git',['show','7ae1dfa2a07f3a615773a23971cb6d30c8529b79:'+m.sourcePath],{encoding:'utf8'}),draft);
 // Lock the author-approved staging archive, passage map and reconstruction bytes to CI #422.
 for(const path of [m.archive,m.candidate,'phase-viii/archon-sphere-passage-map.json'])assert.equal(read(path),execFileSync('git',['show','c2c13d1fdd74b9f5b64882c8d678256fb14a1945:'+path],{encoding:'utf8'}),path+' approved staged bytes');
 assert.equal(execFileSync('git',['hash-object',m.candidate],{encoding:'utf8'}).trim(),'73e6f0a116972ced3354b308f963811a6e7c2e2d');
 const front=s=>s.slice(0,s.indexOf('\n---\n')+5);
 assert.equal(front(draft),front(archive));
 const body=s=>s.slice(s.indexOf('\n---\n')+5).trim().split(/\n\s*\n/);
 const original=body(archive).filter(b=>!/^#+ /.test(b));
 assert.equal(original.length,87);assert.equal(m.mappedPassages.length,87);
 assert.deepEqual(m.mappedPassages.map(p=>p.originalText),original);
 const draftBlocks=body(draft);let section='Lead';const bySection=new Map();for(const b of draftBlocks){if(/^#+ /.test(b))section=b;else {if(!bySection.has(section))bySection.set(section,[]);bySection.get(section).push(b);}}
 for(const p of m.mappedPassages){assert.ok(bySection.get(p.destinationHeading)?.includes(p.originalText),p.id);assert.equal(draftBlocks.filter(b=>b===p.originalText).length,1,p.id+' retained once');}
 const headings=new Set(draftBlocks.filter(b=>/^#+ /.test(b)).map(b=>b.replace(/^#+ /,'')));
 for(const h of m.originalHeadings)assert.ok(headings.has(h),h);
 for(const link of m.originalDistinctBodyLinks)assert.ok(draft.includes(']('+link+')'),link);
 for(const a of m.additions){assert.ok(read(a.sourcePath).includes(a.sourcePassage));assert.ok(draft.includes(a.proposedText));}
});
