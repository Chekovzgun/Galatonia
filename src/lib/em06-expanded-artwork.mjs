// Additive recovery registry: original EM06 reader, assets and placements remain frozen.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {artworkByArticle as previous,artworkAssets as previousAssets,artworkBytes as previousBytes} from './em06-artwork.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const archive=Buffer.concat(["phase-viii/em06-recovery/part-00.bin","phase-viii/em06-recovery/part-01.bin","phase-viii/em06-recovery/part-02.bin","phase-viii/em06-recovery/part-03.bin","phase-viii/em06-recovery/part-04.bin","phase-viii/em06-recovery/part-05.bin","phase-viii/em06-recovery/part-06.bin","phase-viii/em06-recovery/part-07.bin","phase-viii/em06-recovery/part-08.bin","phase-viii/em06-recovery/part-09.bin","phase-viii/em06-recovery/part-10.bin","phase-viii/em06-recovery/part-11.bin","phase-viii/em06-recovery/part-12.bin","phase-viii/em06-recovery/part-13.bin","phase-viii/em06-recovery/part-14.bin"].map(p=>readFileSync(resolve(process.cwd(),p))));
assert.equal(archive.length,6633755);
assert.equal(hash(archive),'a3650cdbfe8b6be7a1b33e141d73aae23390ff517493b61ed543a3fed9297d53');
function collect(bytes,files){
 let p=0; const names=[];
 while(p+30<=bytes.length&&bytes.readUInt32LE(p)===0x04034b50){
  assert.equal(bytes.readUInt16LE(p+6),0,'ZIP flags');
  assert.equal(bytes.readUInt16LE(p+8),0,'Stored ZIP entry');
  const size=bytes.readUInt32LE(p+18); assert.equal(size,bytes.readUInt32LE(p+22));
  const n=bytes.readUInt16LE(p+26),x=bytes.readUInt16LE(p+28),start=p+30+n+x;
  assert.ok(start+size<=bytes.length,'Entry bounds');
  const name=bytes.toString('utf8',p+30,p+30+n),parts=name.split('/');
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

const files=new Map();collect(archive,files);assert.equal(files.size,53);
const registerBytes=files.get('recovery-register.json');
assert.equal(hash(registerBytes),'62e51c946a87f95a3a0978c935cc6cfa164737d3330bd6b5224c8b3153d6632a');
export const recoveryRegister=JSON.parse(registerBytes);
assert.equal(recoveryRegister.schema,1);assert.equal(recoveryRegister.baseline,'e58e64dfebfd5863418e0c2dd86e464e44ad4136');
const newIds='009 010 013 023 024 042 043 045 046 048 052 065 071 072 074 075 076 077 078 080 092 093 094 095 096 098'.split(' ').map(n=>'EM06-M'+n);
const heldIds='004 005 008 011 064'.split(' ').map(n=>'EM06-M'+n);
assert.deepEqual(recoveryRegister.records.map(r=>r.id).sort(),newIds);
const byArticle=Object.fromEntries(Object.entries(previous).map(([id,items])=>[id,[...items]]));
const assets={...previousAssets},catalog=new Map(Object.values(previous).flat().map(f=>[f.id,f]));
const newBytes=new Map(),used=new Set(['recovery-register.json']);
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function place(article,target,id){
 const item=catalog.get(id);assert.ok(item,article+' '+id);
 assert.ok(/^[a-z0-9-]+$/.test(article)&&/^[a-z0-9-]+$/.test(target));
 assert.ok(!(byArticle[article]??[]).some(f=>f.id===id),'Duplicate article placement: '+article+' '+id);
 (byArticle[article]??=[]).push({id,target,title:item.title,caption:item.caption,alt:item.alt,derivatives:item.derivatives});
}
for(const record of recoveryRegister.records){
 assert.ok(!catalog.has(record.id));assert.match(record.authorStatus,/^approved/);
 assert.match(record.originalSha256,/^[a-f0-9]{64}$/);
 assert.ok(record.originalBytes>0&&record.caption&&record.alt&&record.priorLimitation&&record.sources.length);
 assert.equal(record.derivatives.length,2);assert.equal(record.derivatives[0].width,720);
 assert.ok(record.derivatives[1].width>720&&record.derivatives[1].width<=1440);
 for(const d of record.derivatives){
  assert.equal(d.path,'derivatives/'+record.id.toLowerCase()+'-'+d.width+'w.webp');
  const name=d.path.split('/').at(-1),data=files.get(d.path);
  assert.ok(data&&!used.has(d.path)&&!Object.hasOwn(assets,name));assert.equal(data.length,d.bytes);assert.equal(hash(data),d.sha256);
  assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');
  assert.ok(Number.isSafeInteger(d.height)&&d.height>0);
  used.add(d.path);assets[name]=d;newBytes.set(name,data);
 }
 catalog.set(record.id,record);
 if(record.supportingArticle!=='archon-sphere')place(record.supportingArticle,slug(record.supportingSection),record.id);
}
assert.deepEqual([...used].sort(),[...files.keys()].sort());
const flagship={
  "039": "third-arkos-civil-war-and-foundation",
  "049": "early-constitutional-development",
  "034": "second-arkos-civil-war",
  "044": "industrialisation",
  "040": "first-arkos-civil-war",
  "070": "matriarch-council",
  "056": "industry-and-technology",
  "083": "population-and-society",
  "084": "population-and-society",
  "086": "education-and-professional-life",
  "087": "society",
  "088": "culture",
  "091": "culture",
  "090": "national-identity-and-heritage",
  "097": "personnel-and-recruitment",
  "060": "regions-and-settlements",
  "023": "pre-imperial-arkos",
  "024": "arkos-empire",
  "042": "second-arkos-civil-war",
  "045": "first-loretician-archon-war",
  "046": "second-loretician-archon-war",
  "048": "reconstruction-and-civilian-mechanisation",
  "065": "regions-and-settlements",
  "071": "office-of-the-archon",
  "072": "law-and-constitutional-rights",
  "074": "civilian-administration",
  "092": "personnel-and-recruitment",
  "093": "land-forces",
  "094": "military-identity",
  "095": "aerial-forces",
  "096": "land-forces",
  "077": "industry-and-technology",
  "078": "economy",
  "080": "aviation"
};
const armed={
  "054": "founding-military-leadership",
  "057": "industrialisation-and-mechanisation",
  "058": "military-identity-and-traditions",
  "056": "equipment-traditions",
  "097": "training-and-education",
  "092": "personnel-and-recruitment",
  "093": "infantry-and-supporting-institutions",
  "094": "training-and-education",
  "095": "aerial-forces",
  "096": "equipment-traditions",
  "098": "military-heritage-and-records",
  "075": "military-premises",
  "045": "the-age-of-gunpowder-and-the-first-loretician-archon-war",
  "046": "the-second-loretician-archon-war"
};
for(const [n,target] of Object.entries(flagship))place('archon-sphere',target,'EM06-M'+n);
for(const [n,target] of Object.entries(armed))place('archon-armed-forces',target,'EM06-M'+n);
const all=Object.values(byArticle).flat();
assert.equal(byArticle['archon-sphere'].length,41);assert.equal(byArticle['archon-armed-forces'].length,14);
assert.equal(Object.keys(byArticle).length,51);assert.equal(all.length,112);assert.equal(new Set(all.map(f=>f.id)).size,59);
assert.equal(Object.keys(assets).length,118);assert.ok(all.every(f=>!heldIds.includes(f.id)));
for(const [id,items] of Object.entries(previous))assert.deepEqual(byArticle[id].slice(0,items.length),items,id+' original placements unchanged');
export const artworkByArticle=Object.freeze(byArticle);
export const artworkAssets=Object.freeze(assets);
export function artworkBytes(name){
 if(!newBytes.has(name))return previousBytes(name);
 const data=newBytes.get(name);assert.equal(hash(data),assets[name].sha256);return data;
}
export const inventorySummary=Object.freeze({archiveRecords:98,previousUnique:33,recoveredUnique:26,publishedCandidateUnique:59,placements:112,articles:51,derivatives:118,flagship:41,armedForces:14,held:heldIds,alternativesOrArchiveOnly:34});
