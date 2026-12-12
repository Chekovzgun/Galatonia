import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('EM03 staged reconstruction retains full original source and every mapped passage',()=>{
 const m=JSON.parse(read('phase-viii/archon-sphere-passage-map.json'));
 const archive=read(m.archive), draft=read(m.candidate);
 const source=execFileSync('git',['show',m.baselineCommit+':'+m.sourcePath],{encoding:'utf8'});
 assert.equal(archive,source);assert.equal(read(m.sourcePath),archive);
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
