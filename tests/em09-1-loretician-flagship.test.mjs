import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {loreticianProfile,loreticianChronology,loreticianGeography,loreticianGuide} from '../src/lib/loretician-reference-presentation.mjs';
import {nationalProfiles} from '../src/lib/national-profiles.mjs';
import {nationalExhibits} from '../src/lib/national-exhibits.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trimEnd();
const blob=s=>createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const list=s=>s?s.split('\n').sort():[];
const article=s=>'src/content/articles/'+s+'.md';
const record=JSON.parse(read('sources/editorial/em09-1-loretician-flagship.json'));
const base='4f8be993c3b8f3e9a2d2d298db1b512d6e52bb20';
// EM09.1 was accepted at CI #518; retain the exact historical comparison. EM09.2 independently checks the live delta.
const accepted='4ae8252e722fe8a1c999a96fb8fd7c9bc93ce150';
test('EM09.1 exact authorised opt-in scope; all 498 article sources, assets and historical records unchanged',()=>{
 assert.equal(record.productionBaseline,'cd9be80907231d0ee98d0e0a60ed4a1d7305dbd0');assert.equal(record.productionTree,base);assert.equal(record.productionCI,517);
 if(process.env.CI)assert.equal(git('rev-parse',record.productionBaseline+'^{tree}'),base);
 const allowed=['.github/workflows/pages.yml','scripts/check-em091-browser.mjs','scripts/check-whole-site-browser.mjs','sources/editorial/em09-1-loretician-flagship.json','src/components/LoreticianNationalReferences.astro','src/components/LoreticianSpecialistGuide.astro','src/lib/loretician-reference-presentation.mjs','src/pages/articles/[...id].astro','tests/archon-flagship-stage-e.test.mjs','tests/em09-1-loretician-flagship.test.mjs'].sort();
 assert.deepEqual(record.allowedPaths,allowed);assert.deepEqual(list(git('diff','--name-only',base,accepted,'--')),allowed);
 assert.deepEqual(git('diff','--name-only',base,'--','src/content/articles','public','src/data','phase-viii','sources/master-timeline','src/lib/visual-captions.mjs','src/lib/em06-public-artwork.mjs','src/lib/national-profiles.mjs','src/lib/national-exhibits.mjs','src/lib/archon-reference-presentation.mjs','src/components/NationalProfile.astro','src/components/NationalExhibits.astro','src/components/HistoricalReferenceGuide.astro','sources/editorial/as09-6-master-recovery.json').split('\n').sort(),["public/em06/archon-regional-map-1448w.webp","public/em06/archon-regional-map-720w.webp"]);
 assert.equal(git('ls-tree','-r','--name-only',base,'src/content/articles').split('\n').length,498);
 assert.equal(record.articleBlob,'56a5c2533cb183a1f836275f0dfc9b64eba28653');
 const s=read(article(record.article));assert.equal(blob(s),record.articleBlob);
 assert.equal(s.split('\n').filter(l=>/^#{2,3} /.test(l)).length,23);
 assert.equal(s.split('\n---\n')[0].split('\n').filter(l=>/^  - /.test(l)).length,47);
 const template='src/pages/articles/[...id].astro';let live=git('show',accepted+':'+template);
 const exactAdds=[
  "import LoreticianNationalReferences from '../../components/LoreticianNationalReferences.astro';\nimport LoreticianSpecialistGuide from '../../components/LoreticianSpecialistGuide.astro';\nimport { loreticianProfile } from '../../lib/loretician-reference-presentation.mjs';\n",
  "{entry.id === 'loretician-empire' && <LoreticianNationalReferences />}",
  "{entry.id === 'loretician-empire' && <LoreticianSpecialistGuide />}"
 ];
 for(const a of exactAdds){assert.equal(live.split(a).length,2);live=live.replace(a,'');}
 live=live.replace("const nationalProfile = nationalProfiles[entry.id] ?? (entry.id === 'loretician-empire' ? loreticianProfile : undefined);","const nationalProfile = nationalProfiles[entry.id];");
 assert.equal(live,git('show',base+':'+template),'exact original template with only explicitly gated additions');
 assert.deepEqual(Object.keys(nationalProfiles),['archon-sphere']);assert.deepEqual(Object.keys(nationalExhibits),['archon-sphere']);
 assert.deepEqual([record.canonicalCodices,record.publicRoutes,record.artworkPlacements,record.captionedVisualPlacements],[498,510,145,146]);
 for(const [p,expected] of Object.entries(record.sourceBlobs)){assert.equal(blob(read(p)),expected,p);assert.equal(git('rev-parse',base+':'+p),expected,p);}
 for(const [key,value] of Object.entries({AS10:'closed',newCanon:false,productionUnchanged:true,releaseRequiresSeparateAuthorApproval:true,civilianStateEmblem:'deferred',officialSeal:'deferred',outstandingArtworkMasterRecovery:11}))assert.equal(record.release[key],value);
 const workflow=git('show',accepted+':.github/workflows/pages.yml');assert.match(workflow,/run: node scripts\/check-em091-browser\.mjs/);assert.match(workflow,/path: qa-em091\//);assert.equal(workflow.replace(/      - name: Run EM09\.1 Loretician flagship visual checks\n[\s\S]*?(?=      - name: Preserve EM05 national exhibit evidence)/,'' ).trimEnd(),git('show',base+':.github/workflows/pages.yml'),'only additional QA steps');
});
test('EM09.1 exact source-backed facts, chronology and reference destinations; no invented facts or artwork',()=>{
 assert.equal(loreticianProfile.referenceYear,'1762 A.Di.');assert.equal(loreticianProfile.groups.length,3);assert.equal(loreticianProfile.media.length,0);
 const rows=loreticianProfile.groups.flatMap(g=>g.rows);assert.equal(rows.length,11);
 assert.deepEqual(rows.map(r=>r.label),['Established','Predecessor','Head of state','Aristocracy','Location','Principal people','Human communities','Geographical landmarks','Magical traditions','Distinctive military institution','Scientific tradition']);
 for(const r of rows){const source=read(article(r.source));assert.ok(source.includes(r.evidence),r.label);for(const evidence of r.additionalEvidence??[])assert.ok(source.includes(evidence),r.label);assert.ok(record.sourceBlobs[article(r.source)]);}
 const timeline=JSON.parse(read('src/data/timeline.json')).events;assert.equal(timeline.length,200);
 assert.deepEqual(loreticianChronology.map(r=>r.date),['25–5 B.A.','491–540 A.Di.','567 A.Di.','1274–1282 A.Di.','1471–1476 A.Di.','1612–1620 A.Di.']);
 assert.deepEqual(loreticianChronology.flatMap(r=>r.events.map(e=>e.id)),['event-058','event-089','event-092','event-140','event-151','event-154','event-167','event-174']);
 for(const row of loreticianChronology){for(const e of row.events){const t=timeline.find(t=>t.id===e.id);assert.ok(t);assert.equal(e.title,t.title);assert.equal(e.date,t.date.label);}if(row.events.length===1)assert.equal(row.date,row.events[0].date);}
 assert.match(read(article('armistice-of-1620')),/ended hostilities in 1620 A\.Di\./);
 assert.equal(loreticianGeography.links.length,3);assert.equal(loreticianGeography.links[0].source,'atlas-of-the-known-world');
 assert.equal(loreticianGuide.length,6);const guide=loreticianGuide.flatMap(g=>g.links);assert.equal(guide.length,17);assert.equal(new Set(guide.map(l=>l.href)).size,17);
 for(const link of [...guide,...loreticianGeography.links]){assert.equal(link.href,'/Galatonia/articles/'+link.source+'/');assert.ok(record.sourceBlobs[article(link.source)]);assert.ok(read(article(link.source)).includes('title: "'+link.label+'"'));}
 assert.doesNotMatch(JSON.stringify([loreticianProfile.groups.map(g=>g.rows.map(r=>r.value)),loreticianChronology,loreticianGeography.note,loreticianGuide]),/canonical|author.approved|worldbuilding|editorial|placeholder|illustrative/i);
});
