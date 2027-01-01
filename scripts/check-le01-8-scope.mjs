import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import record from '../sources/editorial/le01-8-regional-geography-identities-and-settlements.json' with {type:'json'};
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trimEnd();
const parent='1cfe3959f2b674cb99dbbb57a03a2d141a7ca92f';
const path=id=>'src/content/articles/'+id+'.md';
assert.equal(record.baseline.commit,parent);
assert.equal(git('rev-parse',parent+'^{tree}'),record.baseline.tree);
assert.equal(git('rev-parse','HEAD^'),parent,'one consolidated commit on the accepted head');
assert.equal(record.baseline.production,'76e4e9df626ddb29406bd4154b802deb8c444e4d');
assert.equal(record.baseline.ci,545);
const changed=git('diff','--name-only',parent,'HEAD').split('\n').filter(Boolean).sort();
assert.deepEqual(changed,[...record.allowedPaths].sort(),'exact approved LE01.8 scope');
assert.equal(record.newArticles.length,3);
assert.equal(record.revisions.length,10);
assert.equal(record.publication.codices,524);
assert.equal(record.publication.routes,536);
assert.equal(record.publication.visualAssets,0);
assert.equal(record.publication.dataCharts,1);
assert.equal(record.release.AS10,'closed');
for(const item of [...record.newArticles,...record.revisions]){
  const p=path(item.id);
  assert.equal(git('rev-parse','HEAD:'+p),item.blob,p+' accepted source blob');
  const current=readFileSync(p,'utf8');
  assert.doesNotMatch(current,/\b(?:author approval|pending canonisation|development scope|placeholder canon)\b/i);
  if(item.beforeBlob){
    assert.equal(git('rev-parse',parent+':'+p),item.beforeBlob);
    // Reconstitute the complete original article plus only the approved reciprocal links and insertion.
    const orig=execFileSync('git',['show',parent+':'+p],{encoding:'utf8'});
    assert.equal(orig.split(item.anchor).length,2,item.id+' unique passage');
    const expected=orig.replace(/\n---\n/,'\n'+item.related.map(x=>'  - '+x).join('\n')+'\n---\n').replace(item.anchor,item.anchor+'\n\n'+item.insertion);
    assert.equal(current,expected,item.id+' original passages preserved');
  } else {
    assert.match(current,/^status: canon$/m);
    assert.equal(item.section,item.id==='loretician-regional-identities-and-communities'?'peoples':'geography');
    assert.match(current,new RegExp('^section: '+item.section+'$','m'));
  }
}
const ids=readdirSync('src/content/articles').filter(x=>x.endsWith('.md')).map(x=>x.slice(0,-3));
assert.equal(ids.length,524);
const graph=new Map(ids.map(id=>{
  const s=readFileSync(path(id),'utf8');
  const front=s.split('---\n')[1];
  assert.ok(front,id+' frontmatter');
  const related=front.match(/(?:^|\n)related:\n((?:  - [^\n]+\n?)+)/);
  if(!related){
    // Legacy navigation-only guides may omit related metadata entirely.
    // Only byte-identical pre-existing guides without a related field may do so.
    assert.doesNotMatch(front,/^related:/m,id+' unsupported related metadata');
    assert.ok(!record.newArticles.some(x=>x.id===id) && !record.revisions.some(x=>x.id===id),id+' approved article must have related metadata');
    assert.equal(git('rev-parse','HEAD:'+path(id)),git('rev-parse',parent+':'+path(id)),id+' legacy guide unchanged');
    return [id,[]];
  }
  const values=Array.from(related[1].matchAll(/^  - (.+)$/gm),m=>m[1]);
  assert.equal(values.length,new Set(values).size,id+' duplicate related');
  return [id,values];
}));
for(const [id,related] of graph)for(const target of related){
  assert.notEqual(id,target);
  assert.ok(graph.has(target),id+' unknown '+target);
  assert.ok(graph.get(target).includes(id),id+' missing reciprocal '+target);
}
for(const [p,sha] of Object.entries(record.implementationBlobs)){
  assert.equal(git('rev-parse','HEAD:'+p),sha,p+' approved implementation blob');
}
// The complete archived CI job is unchanged between the checkout of the archival checkpoint
// and restoration of the candidate. The accepted PR35 publication-scope gate is run at its own head.
const p='.github/workflows/pages.yml';
const prev=execFileSync('git',['show',parent+':'+p],{encoding:'utf8'});
const current=readFileSync(p,'utf8');
const anchor='          git checkout --detach 49d5f89ed95f8ae1dbc41e48986e09860076452a\n';
const end='      - name: Restore exact publication candidate';
assert.equal(current.split(anchor)[1].split(end)[0],prev.split(anchor)[1].split(end)[0],'all original historical CI steps unchanged');
const deploy='      - uses: actions/upload-pages-artifact@v3';
assert.equal(current.slice(current.indexOf(deploy)),prev.slice(prev.indexOf(deploy)),'production-only deployment unchanged');
assert.match(current,/git checkout --detach 64adf9425c3d96b48cc27536932b7ac6e3d94e5d\n          node scripts\/check-text-only-scope\.mjs/);
assert.match(current,/ref: \$\{\{ github\.event\.pull_request\.head\.sha \|\| github\.sha \}\}/);
assert.match(current,/git checkout --detach 6e7c56a33a15d4d76cb9e26a046503d0d2f69de1\n          node scripts\/check-le01-1-scope\.mjs/);
assert.match(current,/python3 scripts\/check-le01-1-rendered\.py "\$RUNNER_TEMP\/le01-archive-dist" dist/);
assert.match(current,/python3 scripts\/check-le01-2-rendered\.py "\$RUNNER_TEMP\/le01-1-dist" dist/);
assert.match(current,/python3 scripts\/check-le01-3-rendered\.py "\$RUNNER_TEMP\/le01-2-dist" dist/);
assert.match(current,/git checkout --detach 08b3b16fd199121cd2527d0d2f1b3b7563b91a99\n          node scripts\/check-le01-2-scope\.mjs/);
assert.match(current,/python3 scripts\/check-le01-4-rendered\.py "\$RUNNER_TEMP\/le01-3-dist" dist/);
assert.match(current,/git checkout --detach 1ec31d858e2a75e9ff8e9f4dfd43580a4fecf5f6\n          node scripts\/check-le01-3-scope\.mjs/);
assert.match(current,/python3 scripts\/check-le01-5-rendered\.py "\$RUNNER_TEMP\/le01-4-dist" dist/);
assert.match(current,/git checkout --detach a255efa7dc9e3e1846f18bd4a5425d7191ea4c95\n          node scripts\/check-le01-4-scope\.mjs/);
assert.match(current,/python3 scripts\/check-le01-6-rendered\.py "\$RUNNER_TEMP\/le01-5-dist" dist/);
assert.match(current,/git checkout --detach 325cd1c85bdab22c57cd9fc9b854452e8d481fa5\n          node scripts\/check-le01-5-scope\.mjs/);
assert.match(current,/git checkout --detach 42bc1bec4b3104b26cbf814dd52c32cb1a199f90\n          node scripts\/check-le01-6-scope\.mjs/);
assert.match(current,/python3 scripts\/check-le01-7-rendered\.py "\$RUNNER_TEMP\/le01-6-dist" dist/);
assert.match(current,/git checkout --detach 1cfe3959f2b674cb99dbbb57a03a2d141a7ca92f\n          node scripts\/check-le01-7-scope\.mjs/);
assert.match(current,/python3 scripts\/check-le01-8-rendered\.py "\$RUNNER_TEMP\/le01-7-dist" dist/);
assert.match(current,/--expected-codices 524/);
for(const f of ['scripts/check-le01-1-scope.mjs','scripts/check-le01-1-rendered.py','sources/editorial/le01-1-imperial-government.json','scripts/check-le01-2-scope.mjs','scripts/check-le01-2-rendered.py','sources/editorial/le01-2-imperial-house.json','scripts/check-le01-3-scope.mjs','scripts/check-le01-3-rendered.py','sources/editorial/le01-3-subjecthood-law-and-civil-society.json','scripts/check-le01-4-scope.mjs','scripts/check-le01-4-rendered.py','sources/editorial/le01-4-economy-commerce-and-industry.json','scripts/check-le01-5-scope.mjs','scripts/check-le01-5-rendered.py','sources/editorial/le01-5-education-magic-and-religious-life.json','scripts/check-le01-6-scope.mjs','scripts/check-le01-6-rendered.py','sources/editorial/le01-6-imperial-defence-and-military-institutions.json','scripts/check-le01-7-scope.mjs','scripts/check-le01-7-rendered.py','sources/editorial/le01-7-foreign-policy-and-diplomatic-relations.json']){
  assert.equal(git('rev-parse','HEAD:'+f),git('rev-parse',parent+':'+f),f+' accepted safeguard unchanged');
}
console.log('LE01.8 exact scope, passage preservation, 524-article reciprocal graph and historical gates verified.');
