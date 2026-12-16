import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS081='19323c3a369bf3a9b0da48d48d57a01dc4da2f3e';
const read=p=>execFileSync('git',['show',acceptedAS081+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const record=JSON.parse(read('sources/editorial/phase-6-as08-1-military-doctrine.json'));
const baseline='117db7b37b5613621ad0009f5257f7701de3d2ed';
const historical=p=>git('show',baseline+':'+p);
const path=id=>'src/content/articles/'+id+'.md';
test('AS08.1 exact approved additive edits, immutable AS07 production checkpoint and artwork',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineCI,487);
 assert.deepEqual(record.newArticles,["archon-defence-doctrine","archon-military-professional-thought"]);
 assert.deepEqual(record.revisedArticles,["archon-armed-forces","archon-general-headquarters","archon-land-forces","archon-maritime-forces","archon-aerial-forces","archon-infantry-doctrine","archon-military-training-and-education","archon-military-historical-figures","archonian-strategic-interests"]);
 assert.equal(read('sources/editorial/phase-6-as07-8-contemporary-geopolitics.json'),historical('sources/editorial/phase-6-as07-8-contemporary-geopolitics.json'),'AS07.8 approval record immutable');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedAS081,'--').trim().split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS081,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,474);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));
 const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 for(const id of record.newArticles){const source=read(path(id));assert.equal(source,record.newSources[id]);assert.match(source,/^status: canon$/m);assert.doesNotMatch(source,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=source.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));const section=source.match(/^section: (.+)$/m)[1];ledger.articles[id]={section,status:'canon',related,workPackage:'AS08.1 — Military doctrine and strategic philosophy',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(path(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const p=path(edit.id),original=historical(p),i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const c of edit.changes){assert.equal(expected.split(c.before).length,2);expected=expected.replace(c.before,c.after);}assert.equal(read(p),expected,p+' exact approved source');assert.equal(record.expectedSources[edit.id],expected);assert.deepEqual(headings(read(p)),headings(original));for(const l of edit.links)assert.ok(read(path(l)).includes('/Galatonia/articles/'+edit.id+'/'));if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS08.1']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const h=headings(read(path(id)));assert.deepEqual(h,headings(historical(path(id))));const slugger=new GithubSlugger();const anchors=h.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));}
 assert.equal(read('sources/editorial/phase-6-as07-consolidation.json'),historical('sources/editorial/phase-6-as07-consolidation.json'),'AS07 consolidation immutable');
 assert.match(read(path('archon-defence-doctrine')),/The Matriarch Council determines defence policy, authorises war and approves military resources/);
 assert.match(read(path('archon-defence-doctrine')),/retain infantry as the foundation of their permanent organisation/);
 assert.match(read(path('archon-defence-doctrine')),/the Sphere possesses no sovereign coastline/);
 assert.match(read(path('archon-military-professional-thought')),/criticism concerned technological determinism rather than opposition to mechanisation/);
 assert.match(read(path('archon-military-professional-thought')),/rather than formally constituted ideological factions/);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
