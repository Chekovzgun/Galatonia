// EM06 build-time reader. Exact frozen transport validation is independent of the unchanged upload test.
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
const archives={
 'Galatonia_EM06_Phone_1.zip':'fc3475c58fa003573822e000b75bdb60045d813def16d0c93f8f1467c4ecc450',
 'Galatonia_EM06_Phone_2.zip':'b21b4c588aefdd01661f1af4c265270112cd5de8598ebef93e23f55254f58931',
 'Galatonia_EM06_Phone_3_retry.zip':'66c4dbc3cba9c9bbf7002010b407cf88ce439db09b8582160dd98b65a2c9cd5d'
};
const manifest='6dd14c5f537c4b758f942e56cb10e992dcef588741e36aefae54950c93d6272b';
const evidence='5b2c8a5e7d4a6b41e8b73625ca79510ab9f24b1226bb372938e6e5239b655080';
const baseline='1a15e938b3ef5abb8ed18bb6a2d40dc17bee4d89';
// The three frozen transport ZIPs use stored entries only; fail closed on any other format.
function collect(bytes,files){
 let p=0; const names=[];
 while(p+30<=bytes.length&&bytes.readUInt32LE(p)===0x04034b50){
  assert.equal(bytes.readUInt16LE(p+6),0,'ZIP flags');
  assert.equal(bytes.readUInt16LE(p+8),0,'Stored ZIP entry');
  const size=bytes.readUInt32LE(p+18); assert.equal(size,bytes.readUInt32LE(p+22));
  const n=bytes.readUInt16LE(p+26),x=bytes.readUInt16LE(p+28),start=p+30+n+x;
  assert.ok(start+size<=bytes.length,'Entry bounds');
  const name=bytes.toString('utf8',p+30,p+30+n),parts=name.split('/');
  assert.equal(parts.shift(),'artwork-staging');
  assert.ok(parts.length&&parts.every(s=>s&&s!=='.'&&s!=='..'&&!s.includes('\\')&&!s.includes(':')),'Safe path');
  const rel=parts.join('/'); assert.ok(!files.has(rel),'Duplicate '+rel);
  files.set(rel,bytes.subarray(start,start+size)); names.push(name); p=start+size;
 }
 const centralStart=p;
 for(const name of names){
  assert.ok(p+46<=bytes.length); assert.equal(bytes.readUInt32LE(p),0x02014b50);
  const n=bytes.readUInt16LE(p+28),x=bytes.readUInt16LE(p+30),c=bytes.readUInt16LE(p+32);
  assert.equal(bytes.toString('utf8',p+46,p+46+n),name); p+=46+n+x+c;
 }
 assert.equal(bytes.length,p+22,'EOCD bounds'); assert.equal(bytes.readUInt32LE(p),0x06054b50);
 assert.equal(bytes.readUInt16LE(p+4),0); assert.equal(bytes.readUInt16LE(p+6),0);
 assert.equal(bytes.readUInt16LE(p+8),names.length); assert.equal(bytes.readUInt16LE(p+10),names.length);
 assert.equal(bytes.readUInt32LE(p+12),p-centralStart); assert.equal(bytes.readUInt32LE(p+16),centralStart);
 assert.equal(bytes.readUInt16LE(p+20),0);
}
function verify(){
 const files=new Map();
 for(const [name,expected] of Object.entries(archives)){
  const bytes=readFileSync(resolve(process.cwd(),'phase-viii',name));
  assert.equal(hash(bytes),expected,name+' transport SHA-256'); collect(bytes,files);
 }
 assert.equal(files.size,53);
 const registerBytes=files.get('publication-register.json'), evidenceBytes=files.get('import-evidence.json');
 assert.equal(hash(registerBytes),manifest); assert.equal(hash(evidenceBytes),evidence);
 const reg=JSON.parse(registerBytes),ev=JSON.parse(evidenceBytes);
 assert.equal(reg.baseline,baseline);assert.equal(ev.baseline,baseline);assert.equal(ev.manifestHash,manifest);
 const selected=new Map(reg.records.filter(r=>r.derivatives?.length).map(r=>[r.archiveRecordId,r]));
 assert.equal(selected.size,17);assert.equal(ev.placements.length,17);
 const used=new Set(['publication-register.json','import-evidence.json']);
 for(const item of ev.placements){
  const r=selected.get(item.id); assert.ok(r,item.id);selected.delete(item.id);
  assert.equal(item.publicationReady,false);assert.equal(r.publicationReady,false);assert.equal(r.integrated,false);
  const m=item.master,b=files.get(m);assert.ok(m.startsWith('masters/')&&!used.has(m));
  assert.equal(hash(b),item.masterSha256);assert.equal(hash(b),r.masterSha256);assert.equal(b.length,r.masterVerification.bytes);used.add(m);
  assert.equal(item.derivatives.length,2);assert.equal(r.derivatives.length,2);
  item.derivatives.forEach((d,i)=>{
   const rd=r.derivatives[i],n=d.path,b=files.get(n);assert.ok(n.startsWith('derivatives/')&&!used.has(n));
   for(const k of ['path','sha256','bytes','width','height'])assert.equal(d[k],rd[k]);
   assert.equal(hash(b),d.sha256);assert.equal(b.length,d.bytes);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');used.add(n);
  });
 }
 assert.equal(selected.size,0);assert.deepEqual([...used].sort(),[...files.keys()].sort());
 assert.equal(ev.placements.filter(x=>x.flagshipSection).length,6);assert.equal(ev.placements.filter(x=>x.supportingArticle).length,15);
 return {files,placements:ev.placements};
}

const {files,placements}=verify();
const slug=title=>title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const byArticle=Object.create(null), assets=Object.create(null);
function place(article,section,item){
 const target=slug(section.split(' > ').at(-1));
 const derivatives=[...item.derivatives].sort((a,b)=>a.width-b.width);
 assert(derivatives[0].width<derivatives[1].width);
 for(const d of derivatives){
  const name=d.path.split('/').at(-1);
  assert(/^[a-z0-9-]+\.webp$/.test(name));
  assets[name]=d;
 }
 const caveat=item.id==='EM06-M002'?' Regional cartographic reference; scale and distances are not established.':item.id==='EM06-M003'?' Grid reference only; exact coordinates and scale are not established.':'';
 (byArticle[article]??=[]).push({id:item.id,target,title:item.title,caption:item.caption+caveat,alt:item.alt,derivatives});
}
for(const item of placements){
 if(item.selection==='archive-only'){assert(!item.flagshipSection&&!item.supportingArticle);continue;}
 assert.equal(item.selection,'initial-contextual-candidate');
 assert(item.caption?.trim()&&item.alt?.trim());
 if(item.flagshipSection)place('archon-sphere',item.flagshipSection,item);
 if(item.supportingArticle)place(item.supportingArticle,item.supportingSection??'Early associations',item);
}
assert.equal(Object.keys(byArticle).length,14);
assert.equal(Object.values(byArticle).flat().length,21);
assert.equal(Object.keys(assets).length,30);
export const artworkByArticle=Object.freeze(byArticle);
export const artworkAssets=Object.freeze(assets);
export function artworkBytes(name){
 const entry=artworkAssets[name];assert(entry,'Not an authorised contextual derivative');
 const bytes=files.get(entry.path);assert.equal(hash(bytes),entry.sha256);return bytes;
}
