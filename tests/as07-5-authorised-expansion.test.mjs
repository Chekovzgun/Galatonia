import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS075='96f638a9b5f7aba6e063e78d1362cffd86a98ab4';
const read=p=>execFileSync('git',['show',acceptedAS075+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const record=JSON.parse(read('sources/editorial/phase-6-as07-5-second-loretician-archon-war.json'));
const baseline='6c219dc29dcce59fe04f49583319ca7282fa68da';
const historical=p=>git('show',baseline+':'+p);
const path=id=>'src/content/articles/'+id+'.md';
test('AS07.5 exact approved additive edits, immutable AS07.4 checkpoint and artwork',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineCI,480);
 assert.deepEqual(record.newArticles,["trench-warfare-of-the-second-loretician-archon-war","the-air-war-of-1616","war-munition-bloc-intervention","origins-of-continental-armoured-warfare","armistice-of-1620","post-war-military-reform-and-continental-reconstruction"]);
 assert.deepEqual(record.revisedArticles,["second-loretician-archon-war","archon-sphere","loretician-empire","archon-armed-forces","loretician-military-institutions","military-transport-and-mechanisation","archon-military-equipment","archon-aerial-forces","archon-industrial-supply","fa-97-pattern-landship","14th-kestrel-squadron","maereth-voss","celene-arkwright","levina-lorkurt","samuel-tarson","loretician-archon-arms-race","post-war-archon-loretician-relations"]);
 assert.equal(read('sources/editorial/phase-6-as07-4-first-loretician-archon-war.json'),historical('sources/editorial/phase-6-as07-4-first-loretician-archon-war.json'),'AS07.4 approval record immutable');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedAS075,'--').trim().split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS075,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,455);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));
 const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 for(const id of record.newArticles){const source=read(path(id));assert.equal(source,record.newSources[id]);assert.match(source,/^status: canon$/m);assert.doesNotMatch(source,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=source.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));const section=source.match(/^section: (.+)$/m)[1];ledger.articles[id]={section,status:'canon',related,workPackage:'AS07.5 — Second Loretician–Archon War',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(path(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const p=path(edit.id),original=historical(p),i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const c of edit.changes){assert.equal(expected.split(c.before).length,2);expected=expected.replace(c.before,c.after);}assert.equal(read(p),expected,p+' exact approved source');assert.equal(record.expectedSources[edit.id],expected);assert.deepEqual(headings(read(p)),headings(original));for(const l of edit.links)assert.ok(read(path(l)).includes('/Galatonia/articles/'+edit.id+'/'));if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS07.5']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const h=headings(read(path(id)));assert.deepEqual(h,headings(historical(path(id))));const slugger=new GithubSlugger();const anchors=h.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));}
 const war=read(path('second-loretician-archon-war'));
 assert.match(war,/Serenity Valley was a disputed territory that had changed hands between the Archon Sphere and the Loretician Empire over generations/);
 assert.match(war,/mysterious disappearance of a Loretician outpost/);
 assert.match(war,/circumstances of the disappearance remain a historical mystery/);
 assert.match(read(path('war-munition-bloc-intervention')),/did not make all Gnomish communities, enterprises or other Blocs belligerents/);
 assert.match(read(path('origins-of-continental-armoured-warfare')),/first domestically produced Archon tank, which entered production in 1623 A.Di./);
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
