import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS086='8281ee414452261ef4b8b4cd0a90777545168a85';
const read=p=>execFileSync('git',['show',acceptedAS086+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const record=JSON.parse(read('sources/editorial/phase-6-as08-6-support-service-culture.json'));
const baseline='5357eeb77fff082af62384094cbc4f7bbcad6c3a';
const historical=p=>git('show',baseline+':'+p);
const path=id=>'src/content/articles/'+id+'.md';
test('AS08.6 exact approved additive edits, immutable AS08.5 checkpoint and artwork',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineCI,492);
 assert.deepEqual(record.newArticles,["archon-military-logistics-and-sustainment-culture","archon-military-engineering-and-technical-service-culture","archon-military-medical-service-culture","faith-healers-in-archon-military-service"]);
 assert.deepEqual(record.revisedArticles,["archon-armed-forces","archon-military-support-institutions","archon-logistics-company","archon-battalion-headquarters-company","archon-combat-support-company","archon-divisional-support-regiment","archon-corps-sustainment-regiment","archon-specialised-support-battalions","archon-military-training-and-education","archon-river-stations","archon-air-station-establishments","faith-magic"]);
 assert.equal(read('sources/editorial/phase-6-as08-5-aerial-forces-culture.json'),historical('sources/editorial/phase-6-as08-5-aerial-forces-culture.json'),'AS08.5 approval record immutable');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedAS086,'--').trim().split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS086,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,491);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));
 const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 for(const id of record.newArticles){const source=read(path(id));assert.equal(source,record.newSources[id]);assert.match(source,/^status: canon$/m);assert.doesNotMatch(source,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=source.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));const section=source.match(/^section: (.+)$/m)[1];ledger.articles[id]={section,status:'canon',related,workPackage:'AS08.6 — Logistics, engineering and medical services',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(path(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const p=path(edit.id),original=historical(p),i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const c of edit.changes){assert.equal(expected.split(c.before).length,2);expected=expected.replace(c.before,c.after);}assert.equal(read(p),expected,p+' exact approved source');assert.equal(record.expectedSources[edit.id],expected);assert.deepEqual(headings(read(p)),headings(original));for(const l of edit.links)assert.ok(read(path(l)).includes('/Galatonia/articles/'+edit.id+'/'));if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS08.6']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const h=headings(read(path(id)));assert.deepEqual(h,headings(historical(path(id))));const slugger=new GithubSlugger();const anchors=h.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));}
 assert.equal(read('sources/editorial/phase-6-as07-consolidation.json'),historical('sources/editorial/phase-6-as07-consolidation.json'),'AS07 consolidation immutable');
 assert.match(read(path('archon-military-logistics-and-sustainment-culture')), /implementation responsibilities are distinct from battalion headquarters planning/);
 assert.match(read(path('archon-military-engineering-and-technical-service-culture')), /Conventional mechanical maintenance and mana sustainment are separate professional functions/);
 assert.match(read(path('archon-military-medical-service-culture')), /40-person Medical Element/);
 assert.match(read(path('faith-healers-in-archon-military-service')), /two to three Faith Healers per medical element/);
 assert.match(read(path('faith-healers-in-archon-military-service')), /excluded from military personnel establishment totals/);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
