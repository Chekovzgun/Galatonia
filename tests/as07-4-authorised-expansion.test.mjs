import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS074='6c219dc29dcce59fe04f49583319ca7282fa68da';
const read=p=>execFileSync('git',['show',acceptedAS074+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const record=JSON.parse(read('sources/editorial/phase-6-as07-4-first-loretician-archon-war.json'));
const baseline='40ef94f7417838d3ca283eb8cbd6a1f3a72ca0dd';
const historical=p=>git('show',baseline+':'+p);
const path=id=>'src/content/articles/'+id+'.md';
test('AS07.4 exact approved additive edits, immutable AS07.3 checkpoint and artwork',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineCI,479);
 assert.deepEqual(record.newArticles,["the-armed-peace","military-institutions-of-the-first-loretician-archon-war","industrial-and-administrative-legacy-of-the-first-loretician-archon-war","settlement-of-1282"]);
 assert.deepEqual(record.revisedArticles,["first-loretician-archon-war","archon-sphere","loretician-empire","archon-armed-forces","loretician-military-institutions","archon-military-equipment","loretician-firearms","archon-industrial-supply","garuda-rifles","edric-veyr","directorate-of-state-intelligence","archon-loretician-frontier-disputes","post-war-archon-loretician-relations"]);
 assert.equal(read('sources/editorial/phase-6-as07-3-loretician-rivalry.json'),historical('sources/editorial/phase-6-as07-3-loretician-rivalry.json'),'AS07.3 approval record immutable');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedAS074,'--').trim().split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS074,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,449);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));
 const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 for(const id of record.newArticles){const source=read(path(id));assert.equal(source,record.newSources[id]);assert.match(source,/^status: canon$/m);assert.doesNotMatch(source,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=source.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));const section=source.match(/^section: (.+)$/m)[1];ledger.articles[id]={section,status:'canon',related,workPackage:'AS07.4 — First Loretician–Archon War',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(path(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const p=path(edit.id),original=historical(p),i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const c of edit.changes){assert.equal(expected.split(c.before).length,2);expected=expected.replace(c.before,c.after);}assert.equal(read(p),expected,p+' exact approved source');assert.equal(record.expectedSources[edit.id],expected);assert.deepEqual(headings(read(p)),headings(original));for(const l of edit.links)assert.ok(read(path(l)).includes('/Galatonia/articles/'+edit.id+'/'));if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS07.4']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const h=headings(read(path(id)));assert.deepEqual(h,headings(historical(path(id))));const slugger=new GithubSlugger();const anchors=h.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));}
 const war=read(path('first-loretician-archon-war')),military=read(path('military-institutions-of-the-first-loretician-archon-war'));
 for(const source of [war,military]){
   assert.match(source,/General Isolde Landgaard, a female High Elf/);
   assert.match(source,/High Commander Soren Trask, (?:also )?a female High Elf/);
   assert.match(source,/martial valour/);assert.match(source,/Incantation Magic/);
 }
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
