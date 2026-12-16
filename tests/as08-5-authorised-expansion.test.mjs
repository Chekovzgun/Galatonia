import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS085='5357eeb77fff082af62384094cbc4f7bbcad6c3a';
const read=p=>execFileSync('git',['show',acceptedAS085+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const record=JSON.parse(read('sources/editorial/phase-6-as08-5-aerial-forces-culture.json'));
const baseline='c7bf3158841695723e67ebd5bf61ff4c1a483908';
const historical=p=>git('show',baseline+':'+p);
const path=id=>'src/content/articles/'+id+'.md';
test('AS08.5 exact approved additive edits, immutable AS08.4 checkpoint and artwork',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineCI,491);
 assert.deepEqual(record.newArticles,["archon-aerial-forces-professional-culture","archon-flying-personnel-and-squadron-culture","archon-aviation-engineering-and-ground-service-culture"]);
 assert.deepEqual(record.revisedArticles,["archon-armed-forces","archon-aerial-forces","archon-military-aircraft","archon-aerial-squadrons-and-flights","archon-aviation-groups","archon-air-station-establishments","archon-aviation-training-establishments","14th-kestrel-squadron","celene-arkwright","the-air-war-of-1616"]);
 assert.equal(read('sources/editorial/phase-6-as08-4-maritime-forces-culture.json'),historical('sources/editorial/phase-6-as08-4-maritime-forces-culture.json'),'AS08.4 approval record immutable');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedAS085,'--').trim().split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS085,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,487);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));
 const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 for(const id of record.newArticles){const source=read(path(id));assert.equal(source,record.newSources[id]);assert.match(source,/^status: canon$/m);assert.doesNotMatch(source,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=source.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));const section=source.match(/^section: (.+)$/m)[1];ledger.articles[id]={section,status:'canon',related,workPackage:'AS08.5 — Aerial Forces and service culture',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(path(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const p=path(edit.id),original=historical(p),i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const c of edit.changes){assert.equal(expected.split(c.before).length,2);expected=expected.replace(c.before,c.after);}assert.equal(read(p),expected,p+' exact approved source');assert.equal(record.expectedSources[edit.id],expected);assert.deepEqual(headings(read(p)),headings(original));for(const l of edit.links)assert.ok(read(path(l)).includes('/Galatonia/articles/'+edit.id+'/'));if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS08.5']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const h=headings(read(path(id)));assert.deepEqual(h,headings(historical(path(id))));const slugger=new GithubSlugger();const anchors=h.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));}
 assert.equal(read('sources/editorial/phase-6-as07-consolidation.json'),historical('sources/editorial/phase-6-as07-consolidation.json'),'AS07 consolidation immutable');
 assert.match(read(path('archon-aerial-forces-professional-culture')), /1589–1651 A.Di./);
 assert.match(read(path('archon-aerial-forces-professional-culture')), /infantry-first character/);
 assert.match(read(path('archon-flying-personnel-and-squadron-culture')), /Above the Horizon/);
 assert.match(read(path('archon-flying-personnel-and-squadron-culture')), /Flying qualifications remain distinct from military rank/);
 assert.match(read(path('archon-aviation-engineering-and-ground-service-culture')), /hybrid propeller-driven Volume Engine/);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
