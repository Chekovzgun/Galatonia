import GithubSlugger from 'github-slugger';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {phaseVIIIProduction,historicalSource} from '../scripts/phase-viii-approved-snapshot.mjs';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS071='a2fa4f81d2095eb2ff4097bb3200c47e3d28de19';
const read=p=>execFileSync('git',['show',acceptedAS071+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trim();
const pathFor=id=>'src/content/articles/'+id+'.md';
const record=JSON.parse(read('sources/editorial/phase-6-as07-1-foreign-policy.json'));
test('AS07.1 author-approved exact expansion, immutable corpus and artwork',()=>{
 assert.equal(record.baseline,phaseVIIIProduction);assert.equal(record.baselineCI,469);
 assert.deepEqual(record.newArticles,["foreign-relations-of-the-archon-sphere","archonian-foreign-policy","archonian-international-agreements","archonian-strategic-interests"]);assert.deepEqual(record.revisedArticles,["archon-sphere","archonian-diplomatic-service","archonian-civilian-government","matriarch-council","directorate-of-state-intelligence","archon-general-headquarters","archonian-international-trade","galatonia-in-1762"]);
 assert.deepEqual(git('diff','--name-only',phaseVIIIProduction,acceptedAS071,'--').split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS071,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,438);
 const ledger=JSON.parse(historicalSource('sources/editorial/expansion-ledger.json'));
 for(const id of record.newArticles){const actual=read(pathFor(id));assert.equal(actual,record.newSources[id]);assert.match(actual,/^status: canon$/m);assert.doesNotMatch(actual,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=actual.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));ledger.articles[id]={section:'organisations',status:'canon',related,workPackage:'AS07.1 — foreign policy and diplomatic framework',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(pathFor(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const path=pathFor(edit.id),original=historicalSource(path);const i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const change of edit.changes){assert.equal(expected.split(change.before).length,2);expected=expected.replace(change.before,change.after);}assert.equal(read(path),expected,path+' exact authorised edits');if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS07.1']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 const live=read(pathFor('archon-sphere')),old=historicalSource(pathFor('archon-sphere'));const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));assert.deepEqual(headings(live),headings(old));for(const b of old.split('\n---\n')[1].trim().split(/\n\s*\n/))assert.ok(live.includes(b),'preserved flagship passage');
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const liveHeadings=headings(read(pathFor(id))),baselineHeadings=headings(historicalSource(pathFor(id)));assert.deepEqual(liveHeadings,baselineHeadings,id+' unchanged illustrated heading sequence');const slugger=new GithubSlugger();const h=liveHeadings.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(h.includes(f.target),id+' '+f.target);}
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
