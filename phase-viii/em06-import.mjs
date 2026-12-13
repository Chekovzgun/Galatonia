// EM06 Stage VIII: verify and stage the initial artwork cohort, without publishing it.
// Usage: node phase-viii/em06-import.mjs <extracted-bundle> [--stage]
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, renameSync, rmSync, lstatSync, realpathSync } from 'node:fs';
import { resolve, join, dirname, basename, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const baseline = '1a15e938b3ef5abb8ed18bb6a2d40dc17bee4d89';
const manifestHash = '6dd14c5f537c4b758f942e56cb10e992dcef588741e36aefae54950c93d6272b';
const expected = '001 002 003 006 039 049 053 060 061 063 066 067 068 069 079 081 089'.split(' ').map(x => 'EM06-M'+x);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const [input, mode, ...extra] = process.argv.slice(2);
assert(input && (!mode || mode === '--stage') && !extra.length, 'Usage: node em06-import.mjs <extracted-bundle> [--stage]');
const root = realpathSync(input);
function file(relative) {
  assert(typeof relative === 'string' && !relative.includes('\\') && !relative.split('/').some(x => !x || x === '.' || x === '..'), 'Unsafe input path');
  const path = resolve(root, relative);
  assert(path.startsWith(root+sep) && realpathSync(path).startsWith(root+sep) && lstatSync(path).isFile(), 'Input must be a regular file within bundle');
  return readFileSync(path);
}
const manifest = file('publication-register.json');
assert.equal(digest(manifest), manifestHash, 'Frozen Stage VII register digest');
const register = JSON.parse(manifest);
assert.equal(register.baseline, baseline);
const selected = register.records.filter(r => r.derivatives?.length);
assert.deepEqual(selected.map(r=>r.archiveRecordId).sort(), expected.sort());
const outputs = new Map();
function add(path, bytes, hash, size) {
  assert.equal(bytes.length, size, path+' size');
  assert.equal(digest(bytes), hash, path+' SHA-256');
  assert(!outputs.has(path), 'Duplicate destination '+path);
  outputs.set(path, bytes);
}
const placements=[];
for (const r of selected) {
  assert(['archive-only','initial-contextual-candidate'].includes(r.selection));
  assert.equal(r.integrated, false);
  assert.equal(r.publicationReady, false);
  const id=r.archiveRecordId.toLowerCase();
  assert(r.masterPath.startsWith('masters/approved/'));
  const master='masters/'+id+'-'+basename(r.masterPath);
  add(master,file(r.masterPath),r.masterSha256,r.masterVerification.bytes);
  assert.equal(r.derivatives.length,2);
  const derivatives=r.derivatives.map(d=>{
    assert(new RegExp('^derivatives/'+id+'-[0-9]+w\\.webp$').test(d.path));
    const bytes=file(d.path);
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    add(d.path,bytes,d.sha256,d.bytes);
    return {path:d.path,width:d.width,height:d.height,sha256:d.sha256,bytes:d.bytes};
  });
  placements.push({id:r.archiveRecordId,title:r.title,master,masterSha256:r.masterSha256,derivatives,selection:r.selection,caption:r.proposedCaption,alt:r.altText,flagshipSection:r.flagshipSelectedSection,supportingArticle:r.supportingSelected?r.supportingArticle:null,supportingSection:r.supportingSelected?r.supportingSection:null,limitation:r.limitationOrAction,publicationReady:false});
}
assert.equal(outputs.size,51);
assert.equal(placements.filter(x=>x.flagshipSection).length,6);
assert.equal(placements.filter(x=>x.supportingArticle).length,15);
const evidence={baseline,manifestHash,verifiedMasters:17,verifiedDerivatives:34,flagshipPlacements:6,supportingPlacements:15,status:'staged only; no public files or source edits; rendered acceptance pending',placements};
if (mode==='--stage') {
  const repo=execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
  assert.equal(execFileSync('git',['branch','--show-current'],{cwd:repo,encoding:'utf8'}).trim(),'codex/phase-viii-encyclopaedic-showcase');
  execFileSync('git',['merge-base','--is-ancestor',baseline,'HEAD'],{cwd:repo});
  assert.equal(execFileSync('git',['status','--porcelain'],{cwd:repo,encoding:'utf8'}).trim(),'','Require clean checkout; keep extracted bundle outside checkout');
  const parent=join(repo,'phase-viii');
  assert(lstatSync(parent).isDirectory() && !lstatSync(parent).isSymbolicLink());
  const target=join(parent,'artwork-staging');
  assert(!existsSync(target),'Staging destination already exists; never overwrite');
  const tmp=mkdtempSync(join(parent,'.em06-import-'));
  try {
    for (const [path,bytes] of outputs) { const dest=join(tmp,path); mkdirSync(dirname(dest),{recursive:true}); writeFileSync(dest,bytes,{flag:'wx'}); }
    writeFileSync(join(tmp,'publication-register.json'),manifest,{flag:'wx'});
    writeFileSync(join(tmp,'import-evidence.json'),JSON.stringify(evidence,null,2)+'\n',{flag:'wx'});
    renameSync(tmp,target);
  } catch(error) { rmSync(tmp,{recursive:true,force:true}); throw error; }
  console.log('Staged at '+target+'; no commit made.');
}
console.log(JSON.stringify({...evidence,placements:undefined},null,2));
