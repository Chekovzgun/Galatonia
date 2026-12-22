import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const record=JSON.parse(read('sources/editorial/archon-flagship-stage-a.json'));
const baseline='188377a4a3834da277b3fcd64dcee4667fc41bc3';
const acceptedTree='40216af9862628bb841ac591070e5a41564dc45e';
const acceptedHead='80d4d927ed4ca1b1dcef5d233581640cdbe9f6d1';
const git=(...a)=>execFileSync('git',a,{encoding:'utf8',maxBuffer:20*1024*1024});
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const links=s=>[...s.matchAll(/\]\(([^)]+)\)/g)].map(m=>m[1]);
const lines=(s,re)=>s.split('\n').filter(l=>re.test(l));
test('Flagship Stage A: exact sixteen authorised paragraph replacements, all non-target bytes, links and artwork preserved',()=>{
 assert.equal(record.baseline,'ff550c150e66fb6e4f0bbfd081d1008102aca571');assert.equal(record.baselineTree,baseline);
 if(process.env.CI){assert.equal(git('rev-parse',record.baseline+'^{tree}').trim(),baseline);assert.equal(git('rev-parse',acceptedHead+'^{tree}').trim(),acceptedTree);}
 const path='src/content/articles/archon-sphere.md';
 assert.equal(record.sourcePath,path);
 assert.equal(record.baselineBlob,'9bc8af61c89b02877c0a9fe235a77474752a9832');
 const before=git('show',baseline+':'+path),after=git('show',acceptedTree+':'+path);
 assert.equal(read('sources/editorial/archon-flagship-stage-a.json'),git('show',acceptedTree+':sources/editorial/archon-flagship-stage-a.json'));
 assert.equal(blob(before),record.baselineBlob);assert.equal(blob(after),record.targetBlob);
 assert.deepEqual(record.edits.map(e=>e.id),Array.from({length:16},(_,i)=>'A'+String(i+1).padStart(2,'0')));
 let expected=before;
 for(const e of record.edits){
   assert.notEqual(e.before,e.after);assert.equal(expected.split(e.before).length,2,e.id);
   assert.ok(existsSync(new URL('../src/content/articles/'+e.source+'.md',import.meta.url)),e.source);
   expected=expected.replace(e.before,e.after);
 }
 assert.equal(after,expected);
 assert.deepEqual(links(after),links(before),'all internal link occurrences, destinations and order');
 assert.equal(after.split('\n---\n')[0],before.split('\n---\n')[0],'frontmatter unchanged');
 assert.deepEqual(lines(after,/^#{2,6} /),lines(before,/^#{2,6} /),'heading and anchor roster unchanged');
 assert.deepEqual(lines(after,/<figure|<img|<figcaption|^\|/),lines(before,/<figure|<img|<figcaption|^\|/),'embedded artwork and tables unchanged');
 const allowed=[path,'.github/workflows/pages.yml','sources/editorial/archon-flagship-stage-a.json','tests/archon-flagship-stage-a.test.mjs','tests/in-world-visual-captions.test.mjs','tests/as09-6-consolidation.test.mjs','scripts/check-site.mjs','scripts/check-er03-browser.mjs','scripts/check-em05-browser.mjs','scripts/check-whole-site-browser.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);
 assert.deepEqual(git('diff','--name-only',baseline,acceptedTree,'--').trim().split('\n').sort(),allowed);
 assert.equal(git('diff','--name-only',baseline,acceptedTree,'--','public','src/data','phase-viii','sources/master-timeline'),'');
 const install=record.browserDependencyCorrection;
 assert.equal(install.path,'.github/workflows/pages.yml');assert.deepEqual(git('diff','--name-only',baseline,acceptedTree,'--','.github').trim().split('\n'),[install.path]);
 const oldWorkflow=git('show',baseline+':'+install.path);
 assert.equal(oldWorkflow.split(install.before).length,2);
 assert.equal(git('show',acceptedTree+':'+install.path),oldWorkflow.replace(install.before,install.after),'only isolated installation delta; every test, artifact and deployment gate remains unchanged');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedTree,'--','src/content/articles').trim().split('\n'),[path]);
 assert.equal(record.canonicalCodices,498);assert.equal(record.publicRoutes,510);assert.equal(record.artworkPlacements,145);
 assert.equal(record.unresolvedHistoricalQuestions.length,7);
});
