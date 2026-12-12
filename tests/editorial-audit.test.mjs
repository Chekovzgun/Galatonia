import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {scanArticle} from '../scripts/audit-editorial.mjs';
const config=JSON.parse(await readFile(new URL('../sources/editorial/phase-7-editorial-rules.json',import.meta.url),'utf8'));
const terminology=JSON.parse(await readFile(new URL('../sources/editorial/phase-7-terminology.json',import.meta.url),'utf8'));
test('editorial audit flags candidates without mutating source and reports original lines',()=>{
 const source=['---','title: "Example"','summary: "Example historical military organization and government."','---','The Example historical military organization and government.','', 'Details remain unspecified.','', '## Related context','', 'The Archonian Armed Forces are an example.'].join('\n');
 const r=scanArticle('example',source,config,terminology);
 for(const [category,line] of [['spelling',3],['development-language',7],['related-context',9],['terminology-variant',11],['duplicate-lead',5]])assert.ok(r.findings.some(f=>f.category===category&&f.line===line),category);
 assert.equal(source.split('\n')[6],'Details remain unspecified.');
});
test('canonical date formats and code fences are not date or spelling errors',()=>{
 const r=scanArticle('date',['---','title: "Date"','---','843–851 A.Di. and 25–5 B.A.','', '\x60\x60\x60','organization','\x60\x60\x60'].join('\n'),config,terminology);
 assert.ok(!r.findings.some(f=>['date-notation','spelling'].includes(f.category)));
});
