// Exact byte-for-byte recovery of the approved original-artwork candidate archive.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {inflateRawSync} from 'node:zlib';
const sha=b=>createHash('sha256').update(b).digest('hex');
const partHashes=["3832c7c6f671e91a4dba661acfcf1d7c25960da76da9036e088f3c59bcf97bfc","7bd1ceb5bc9812fcf41c461f25a357551ca3f480be43b9c4a273f29b3605696f","35963c9aed67ace3e9a8fc167e4c3d19d1458ec7023011482e586486d4fc2d8c","37ea884147eadea4ed9316e093eac51d8ca4bbd2d2e3f322c92fc0b25110060b","8028885d9c075687c0d8357e5244aa8ec4c8eb4c34a964b8c44e800a4abdb581","f024fc28f1ba1804dbaba445e40cbe1342d3265d963cd1c8c4b71fae79d43164","6944fb905f5d4591ededaa0a9e1263a336f9719c2efcd513e42470d9466268ca","ad886faa59434c9e09e370277f68784acfcb8400806c00e453d9716441fed617","b0a89f89d61bc7235039bee0c3be481567034c1fa721d2d9f1ac1877752287cb","78116d40339d43e566be434ee3a10420c227fcc2a96936271ed956d646214a5d","1544951f6502c947c17f72bb79ac980c4541407da0e00cd9083e0a37d41a8bd4","4fe178d01669983309ba3131998fa8d9089d6950ee19202fa14a83c072ddd8bc"];
const archive=Buffer.concat(partHashes.map((expected,i)=>{
 const b=readFileSync(resolve(process.cwd(),'phase-viii/restoration-parts','em06-restoration-part-'+String(i+1).padStart(2,'0')+'.bin'));
 assert.equal(b.length,i===11?955085:1048576);
 assert.equal(sha(b),expected,'Exact archive part '+(i+1));
 return b;
}));
assert.equal(archive.length,12489421);
assert.equal(sha(archive),'22d46024643c26224f50e470cca04fe15f0699bc5e02002c25fb7dcac44e22a4');
const files=new Map();
let p=0;
while(p+30<=archive.length&&archive.readUInt32LE(p)===0x04034b50){
 const flags=archive.readUInt16LE(p+6),method=archive.readUInt16LE(p+8),compressed=archive.readUInt32LE(p+18),size=archive.readUInt32LE(p+22),n=archive.readUInt16LE(p+26),x=archive.readUInt16LE(p+28),start=p+30+n+x;
 assert.equal(flags,0);assert.ok(start+compressed<=archive.length);
 const name=archive.toString('utf8',p+30,p+30+n);
 assert(/^(?:restoration-register\.json|derivatives\/em06-m\d{3}-\d+w\.webp)$/.test(name));assert(!files.has(name));
 const raw=archive.subarray(start,start+compressed);
 assert([0,8].includes(method));const b=method===8?inflateRawSync(raw):raw;assert.equal(b.length,size);files.set(name,b);p=start+compressed;
}
assert.equal(files.size,59);assert.equal(archive.readUInt32LE(p),0x02014b50);
export const restoredRegister=JSON.parse(files.get('restoration-register.json'));
const records=restoredRegister.records;
const supporting={"023":["pre-imperial-arkos","origins-of-the-castle-domains"],"024":["arkos-empire","origins"],"042":["second-arkos-civil-war","conflict-and-outcome"],"043":["age-of-gunpowder","origins-and-development"],"045":["first-loretician-archon-war","military-history"],"046":["second-loretician-archon-war","legacy"],"048":["archon-sphere","reconstruction-and-civilian-mechanisation"],"052":["queen-toura","imperial-government-during-the-crisis"],"008":["fornstein","architectural-identity"],"009":["eisenbruck","contemporary-character"],"010":["stillbank","contemporary-character"],"064":["marenthal","contemporary-character"],"065":["fornstein","urban-society"],"011":["archonian-everyday-life","commerce-and-leisure"],"013":["fornstein","contemporary-institutions"],"071":["archonian-civilian-government","executive-secretariat"],"072":["archonian-judiciary","court-hierarchy"],"074":["archonian-constabulary","national-organisation"],"075":["fornstein-defence-house","role-and-administration"],"076":["archonian-railway-system","railway-geography"],"077":["archonian-civilian-industry","industrial-character"],"078":["archonian-civilian-industry","industrial-character"],"080":["archonian-civilian-aviation","technology-and-access"],"092":["richvern-military-academy","admissions-and-education"],"093":["archon-land-forces","personnel-and-training"],"094":["archon-military-training-and-education","initial-recruit-education"],"095":["archon-aerial-forces","ground-establishments-and-sustainment"],"096":["archon-armoured-vehicles","design-tradition"],"098":["archonian-remembrance-traditions","day-of-remembrance"]};
const flagship={"023":"pre-imperial-arkos","024":"arkos-empire","043":"age-of-gunpowder-and-frontier-rivalry","045":"first-loreticianarchon-war","046":"second-loreticianarchon-war","008":"regions-and-settlements","071":"office-of-the-archon","072":"law-and-constitutional-rights","074":"civilian-administration","076":"infrastructure","077":"industry-and-technology","013":"education-and-professional-life","092":"personnel-and-recruitment","093":"land-forces","094":"land-forces","095":"aerial-forces","096":"land-forces","098":"national-identity-and-heritage"};
const armed={"043":"the-age-of-gunpowder-and-the-first-loreticianarchon-war","045":"the-age-of-gunpowder-and-the-first-loreticianarchon-war","046":"the-second-loreticianarchon-war","048":"postwar-modernisation","075":"military-premises","092":"training-and-education","093":"land-forces","094":"training-and-education","095":"aerial-forces","096":"industrialisation-and-mechanisation","098":"military-identity-and-traditions"};
assert.equal(records.length,29);
assert.deepEqual(records.map(r=>r.id.slice(-3)).sort(),Object.keys(supporting).sort());
const assets=Object.create(null),byArticle=Object.create(null),used=new Set(['restoration-register.json']);
const caveat=' Artist’s interpretation; visible emblems, inscriptions, architecture and equipment details are illustrative, not independent evidence of canon.';
for(const r of records){
 assert(/^approved|^endorsed/.test(r.authorStatus));assert(/^[a-f0-9]{64}$/.test(r.masterSha256));
 assert(r.caption&&r.alt&&r.limitations);assert.equal(r.derivatives.length,2);
 const id=r.id.slice(-3);const derivatives=[...r.derivatives].sort((a,b)=>a.width-b.width);
 assert.equal(derivatives[0].width,720);assert.ok(derivatives[1].width>720&&derivatives[1].width<=1440);
 for(const d of derivatives){
  assert.equal(d.path,'derivatives/'+r.id.toLowerCase()+'-'+d.width+'w.webp');assert(!used.has(d.path));used.add(d.path);
  const b=files.get(d.path);assert.ok(b);assert.equal(b.length,d.bytes);assert.equal(sha(b),d.sha256);
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(d.width>0&&d.height>0);
  assets[d.path.split('/').at(-1)]=d;
 }
 // The author approved the compositions; captions do not certify invented heraldry,
 // model identifications, exact dates, or unverified building and manufacturer names.
 const caption=r.caption+caveat;
 const title=id==='046'?'Second Loretician–Archon War — aftermath':id==='008'?'Fornstein cityscape':id==='009'?'Eisenbruck industrial district':r.title;
 const [article,target]=supporting[id];assert.equal(article,r.supportingArticle);
 const place=(a,t)=>{const items=byArticle[a]??=[];assert(!items.some(f=>f.id===r.id));items.push({id:r.id,target:t,title,caption,alt:r.alt,derivatives});};
 place(article,target);if(flagship[id])place('archon-sphere',flagship[id]);if(armed[id])place('archon-armed-forces',armed[id]);
}
assert.equal(used.size,files.size);assert.equal(Object.keys(assets).length,58);
export const restoredByArticle=Object.freeze(byArticle);
export const restoredAssets=Object.freeze(assets);
export function restoredBytes(name){const d=assets[name];assert(d);const b=files.get(d.path);assert.equal(sha(b),d.sha256);return b;}
