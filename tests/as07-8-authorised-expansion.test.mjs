import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS078='0acdc12f39e79e2f600e38ed7c1fe6b0796e3f32';
const read=p=>execFileSync('git',['show',acceptedAS078+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const record=JSON.parse(read('sources/editorial/phase-6-as07-8-contemporary-geopolitics.json'));
const baseline='1ca31049fcbf87ee1383855233e43e6e9adafb54';
const historical=p=>git('show',baseline+':'+p);
const path=id=>'src/content/articles/'+id+'.md';
test('AS07.8 exact approved additive edits, immutable AS07.7 checkpoint and artwork',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineCI,484);
 assert.deepEqual(record.newArticles,["the-uneasy-peace","the-mechanised-arms-race","contemporary-geopolitics-of-the-known-world","continental-industrial-interdependence","intensification-of-strategic-competition","regional-security-and-diplomatic-independence"]);
 assert.deepEqual(record.revisedArticles,["archon-sphere","galatonia-in-1762","nations-and-civilisations","loretician-empire","misan-republic","algonian-tri-city-kingdom","cradle-parliament","dwarven-city-states","council-of-city-elders","mesomaic-matriarchy","thalassian-concord","foreign-relations-of-the-archon-sphere","archonian-foreign-policy","archonian-strategic-interests","industrial-development-and-technical-exchange"]);
 assert.equal(read('sources/editorial/phase-6-as07-7-mesomaic-relations.json'),historical('sources/editorial/phase-6-as07-7-mesomaic-relations.json'),'AS07.7 approval record immutable');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedAS078,'--').trim().split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS078,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,472);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));
 const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 for(const id of record.newArticles){const source=read(path(id));assert.equal(source,record.newSources[id]);assert.match(source,/^status: canon$/m);assert.doesNotMatch(source,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=source.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));const section=source.match(/^section: (.+)$/m)[1];ledger.articles[id]={section,status:'canon',related,workPackage:'AS07.8 — Contemporary geopolitics and the Uneasy Peace',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(path(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const p=path(edit.id),original=historical(p),i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const c of edit.changes){assert.equal(expected.split(c.before).length,2);expected=expected.replace(c.before,c.after);}assert.equal(read(p),expected,p+' exact approved source');assert.equal(record.expectedSources[edit.id],expected);assert.deepEqual(headings(read(p)),headings(original));for(const l of edit.links)assert.ok(read(path(l)).includes('/Galatonia/articles/'+edit.id+'/'));if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS07.8']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const h=headings(read(path(id)));assert.deepEqual(h,headings(historical(path(id))));const slugger=new GithubSlugger();const anchors=h.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));}
 assert.match(read(path('the-uneasy-peace')),/a geopolitical condition rather than an international peace treaty/);
 assert.match(read(path('contemporary-geopolitics-of-the-known-world')),/not equivalent centralised nation-states/);
 assert.match(read(path('regional-security-and-diplomatic-independence')),/absence of a unified foreign policy/);
 assert.match(read(path('continental-industrial-interdependence')),/without diminishing the autonomy of participating Dwarven cities/);
 const consolidation=JSON.parse(read('sources/editorial/phase-6-as07-consolidation.json'));
 assert.equal(consolidation.packages.length,8);
 assert.equal(consolidation.productionBaseline,'69702f42ae22ac86af0f74a74a90f83a14efd98e');
 assert.equal(consolidation.productionArticles,434);
 assert.equal(consolidation.targetArticles,472);
 assert.equal(consolidation.newCodices,38);
 assert.equal(consolidation.revisionOccurrences,97);
 assert.equal(consolidation.uniqueRevisedArticles,49);
 for(const p of consolidation.packages){
   assert.deepEqual(p.newArticles,ledger.workPackages[p.id].newArticles);
   assert.deepEqual(p.revisedArticles,ledger.workPackages[p.id].revisedArticles);
 }
 assert.equal(new Set(consolidation.packages.flatMap(p=>p.newArticles)).size,38);
 assert.equal(consolidation.packages.reduce((s,p)=>s+p.revisedArticles.length,0),97);
 assert.equal(new Set(consolidation.packages.flatMap(p=>p.revisedArticles)).size,49);
 assert.deepEqual(consolidation.acceptedCheckpoints.map(p=>p.ci),[475,478,479,480,482,483,484]);
 assert.equal(consolidation.masterTimelineChanges,0);assert.equal(consolidation.atlasChanges,0);assert.equal(consolidation.artworkChanges,0);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
