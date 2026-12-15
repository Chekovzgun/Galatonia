import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS082='6bf6d006bb668851076e84ba6c45be3cfb67a4d0';
const read=p=>execFileSync('git',['show',acceptedAS082+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const record=JSON.parse(read('sources/editorial/phase-6-as08-2-recruitment-education.json'));
const baseline='19323c3a369bf3a9b0da48d48d57a01dc4da2f3e';
const historical=p=>git('show',baseline+':'+p);
const path=id=>'src/content/articles/'+id+'.md';
test('AS08.2 exact approved additive edits, immutable AS08.1 checkpoint and artwork',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineCI,488);
 assert.deepEqual(record.newArticles,["archon-recruit-integration-and-military-education","archon-military-instructional-personnel","archon-professional-military-development"]);
 assert.deepEqual(record.revisedArticles,["archon-armed-forces","archon-general-headquarters","archon-military-personnel-and-recruitment","archon-military-training-and-education","archon-enlisted-career-progression","archon-officer-career-development","richvern-military-academy","archon-land-forces-training-establishments","archon-maritime-training-establishments","archon-aviation-training-establishments","archon-military-identity-and-traditions"]);
 assert.equal(read('sources/editorial/phase-6-as08-1-military-doctrine.json'),historical('sources/editorial/phase-6-as08-1-military-doctrine.json'),'AS08.1 approval record immutable');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedAS082,'--').trim().split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS082,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,477);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));
 const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 for(const id of record.newArticles){const source=read(path(id));assert.equal(source,record.newSources[id]);assert.match(source,/^status: canon$/m);assert.doesNotMatch(source,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=source.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));const section=source.match(/^section: (.+)$/m)[1];ledger.articles[id]={section,status:'canon',related,workPackage:'AS08.2 — Recruitment, training and professional education',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(path(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const p=path(edit.id),original=historical(p),i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const c of edit.changes){assert.equal(expected.split(c.before).length,2);expected=expected.replace(c.before,c.after);}assert.equal(read(p),expected,p+' exact approved source');assert.equal(record.expectedSources[edit.id],expected);assert.deepEqual(headings(read(p)),headings(original));for(const l of edit.links)assert.ok(read(path(l)).includes('/Galatonia/articles/'+edit.id+'/'));if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS08.2']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const h=headings(read(path(id)));assert.deepEqual(h,headings(historical(path(id))));const slugger=new GithubSlugger();const anchors=h.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));}
 assert.equal(read('sources/editorial/phase-6-as07-consolidation.json'),historical('sources/editorial/phase-6-as07-consolidation.json'),'AS07 consolidation immutable');
 assert.match(read(path('archon-recruit-integration-and-military-education')),/initial enlisted bond is five years/);
 assert.match(read(path('archon-recruit-integration-and-military-education')),/discretionary personnel management/);
 assert.match(read(path('archon-military-instructional-personnel')),/does not create a separate rank/);
 assert.match(read(path('archon-professional-military-development')),/Neither pathway establishes automatic professional precedence/);
 assert.match(read(path('archon-professional-military-development')),/adds three years to their service bond/);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
