import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS076='d28076d3ae29e33f5ddcb2c5d351ed8d24e33d86';
const read=p=>execFileSync('git',['show',acceptedAS076+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const record=JSON.parse(read('sources/editorial/phase-6-as07-6-misan-gnomish-dwarven-relations.json'));
const baseline='96f638a9b5f7aba6e063e78d1362cffd86a98ab4';
const historical=p=>git('show',baseline+':'+p);
const path=id=>'src/content/articles/'+id+'.md';
test('AS07.6 exact approved additive edits, immutable AS07.5 checkpoint and artwork',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineCI,482);
 assert.deepEqual(record.newArticles,["archon-misan-relations","archon-misan-commercial-and-riverine-relations","archon-gnomish-relations","archon-gnomish-technological-and-industrial-relations","archon-dwarven-relations","archon-dwarven-commercial-and-industrial-relations"]);
 assert.deepEqual(record.revisedArticles,["archon-sphere","misan-republic","cradle-parliament","dwarven-city-states","council-of-city-elders","foreign-relations-of-the-archon-sphere","archonian-foreign-policy","archonian-strategic-interests","archonian-diplomatic-service","archonian-international-trade","galatonia-in-1762","war-munition-bloc-intervention"]);
 assert.equal(read('sources/editorial/phase-6-as07-5-second-loretician-archon-war.json'),historical('sources/editorial/phase-6-as07-5-second-loretician-archon-war.json'),'AS07.5 approval record immutable');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedAS076,'--').trim().split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS076,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,461);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));
 const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 for(const id of record.newArticles){const source=read(path(id));assert.equal(source,record.newSources[id]);assert.match(source,/^status: canon$/m);assert.doesNotMatch(source,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=source.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));const section=source.match(/^section: (.+)$/m)[1];ledger.articles[id]={section,status:'canon',related,workPackage:'AS07.6 — Misan, Gnomish and Dwarven relations',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(path(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const p=path(edit.id),original=historical(p),i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const c of edit.changes){assert.equal(expected.split(c.before).length,2);expected=expected.replace(c.before,c.after);}assert.equal(read(p),expected,p+' exact approved source');assert.equal(record.expectedSources[edit.id],expected);assert.deepEqual(headings(read(p)),headings(original));for(const l of edit.links)assert.ok(read(path(l)).includes('/Galatonia/articles/'+edit.id+'/'));if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS07.6']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const h=headings(read(path(id)));assert.deepEqual(h,headings(historical(path(id))));const slugger=new GithubSlugger();const anchors=h.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));}
 assert.match(read(path('archon-misan-commercial-and-riverine-relations')),/do not confer jurisdiction over Thalassian communities/);
 assert.match(read(path('archon-gnomish-relations')),/Gnomish citizens of the Sphere possess constitutional rights/);
 assert.match(read(path('archon-gnomish-relations')),/rather than belligerency by the entire Cradle/);
 assert.match(read(path('archon-dwarven-relations')),/without becoming a permanent national government/);
 assert.match(read(path('archon-dwarven-commercial-and-industrial-relations')),/do not constitute a collective Dwarven alliance/);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
