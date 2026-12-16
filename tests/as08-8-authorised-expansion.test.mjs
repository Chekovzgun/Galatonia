import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import GithubSlugger from 'github-slugger';
import {artworkByArticle} from '../src/lib/em06-public-artwork.mjs';
const acceptedAS088='10dd3a99603caeda2be096cd3da9f283928d59b0';
const read=p=>execFileSync('git',['show',acceptedAS088+':'+p],{encoding:'utf8',maxBuffer:20*1024*1024});
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const record=JSON.parse(read('sources/editorial/phase-6-as08-8-veterans-civilian-relations.json'));
const baseline='9686863d5f8aaa4221f682aa32edfe410af0a7f6';
const historical=p=>git('show',baseline+':'+p);
const path=id=>'src/content/articles/'+id+'.md';
test('AS08.8 exact approved additive edits, immutable AS08.7 checkpoint and artwork',()=>{
 assert.equal(record.baseline,baseline);assert.equal(record.baselineCI,494);
 assert.deepEqual(record.newArticles,["archon-veterans-and-civilian-reintegration", "archon-veterans-welfare-and-service-recognition", "archon-veterans-communities-and-civilian-military-relations"]);
 assert.deepEqual(record.revisedArticles,["archon-armed-forces", "archon-military-personnel-and-recruitment", "archon-professional-military-development", "archon-campaign-and-service-medals", "archon-military-identity-and-traditions", "browncoats", "archonian-employment-standards", "archonian-retirement-and-pensions", "archonian-social-welfare", "archonian-healthcare-and-welfare", "archonian-civilian-associations", "archonian-remembrance-traditions"]);
 assert.equal(read('sources/editorial/phase-6-as08-7-traditions-service-life.json'),historical('sources/editorial/phase-6-as08-7-traditions-service-life.json'),'AS08.7 approval record immutable');
 assert.deepEqual(git('diff','--name-only',baseline,acceptedAS088,'--').trim().split('\n').sort(),record.allowedPaths.slice().sort());
 assert.equal(git('ls-tree','-r','--name-only',acceptedAS088,'src/content/articles/').split('\n').filter(p=>p.endsWith('.md')).length,497);
 const ledger=JSON.parse(historical('sources/editorial/expansion-ledger.json'));
 const headings=s=>s.split('\n').filter(l=>/^#{2,4} /.test(l));
 for(const id of record.newArticles){const source=read(path(id));assert.equal(source,record.newSources[id]);assert.match(source,/^status: canon$/m);assert.doesNotMatch(source,/remains? unspecified|not yet established|future development|author approval|requires separate historical treatment/i);const related=source.match(/\nrelated:\n((?:  - [^\n]+\n)+)/)[1].trimEnd().split('\n').map(l=>l.slice(4));const section=source.match(/^section: (.+)$/m)[1];ledger.articles[id]={section,status:'canon',related,workPackage:'AS08.8 — Veterans and civilian–military relations',sources:record.authorDecisions,withheld:record.withheld};for(const r of related)assert.ok(read(path(r)).includes('/Galatonia/articles/'+id+'/'));}
 for(const edit of record.edits){const p=path(edit.id),original=historical(p),i=original.indexOf('\n---\n',4);let expected=original.slice(0,i)+'\n'+edit.links.map(id=>'  - '+id).join('\n')+original.slice(i);for(const c of edit.changes){assert.equal(expected.split(c.before).length,2);expected=expected.replace(c.before,c.after);}assert.equal(read(p),expected,p+' exact approved source');assert.equal(record.expectedSources[edit.id],expected);assert.deepEqual(headings(read(p)),headings(original));for(const l of edit.links)assert.ok(read(path(l)).includes('/Galatonia/articles/'+edit.id+'/'));if(ledger.articles[edit.id]){ledger.articles[edit.id].related.push(...edit.links);ledger.articles[edit.id].sources.push(...record.authorDecisions);}}
 ledger.workPackages['AS08.8']=record.workPackage;assert.deepEqual(JSON.parse(read('sources/editorial/expansion-ledger.json')),ledger);
 assert.equal(Object.values(artworkByArticle).flat().length,126);for(const [id,figures] of Object.entries(artworkByArticle)){const h=headings(read(path(id)));assert.deepEqual(h,headings(historical(path(id))));const slugger=new GithubSlugger();const anchors=h.map(x=>slugger.slug(x.replace(/^#+ /,'')));for(const f of figures)assert.ok(anchors.includes(f.target));}
 assert.equal(read('sources/editorial/phase-6-as07-consolidation.json'),historical('sources/editorial/phase-6-as07-consolidation.json'),'AS07 consolidation immutable');
 assert.match(read(path('archon-veterans-and-civilian-reintegration')), /initial five-year bond/);
 assert.match(read(path('archon-veterans-and-civilian-reintegration')), /adds three years/);
 assert.match(read(path('archon-veterans-welfare-and-service-recognition')), /Military service pensions are distinct/);
 assert.match(read(path('archon-veterans-welfare-and-service-recognition')), /Medal of the First Bond recognises honourable completion/);
 assert.match(read(path('archon-veterans-communities-and-civilian-military-relations')), /12 Elaris/);
 assert.match(read(path('archon-veterans-communities-and-civilian-military-relations')), /Former service does not confer independent governmental authority/);
 assert.deepEqual(record.acceptedAS087,{"head":"9686863d5f8aaa4221f682aa32edfe410af0a7f6","ci":494,"regressionArtifact":17038520664,"articleCount":494,"protectedBlobs":555,"routeCount":506,"visits":1012,"internalLinks":23962,"fragments":5149,"expandedConfigurations":1976,"screenshots":1208,"failures":0});
 assert.equal(record.masterTimelineChanges,0);assert.equal(record.atlasChanges,0);assert.equal(record.artworkChanges,0);
});
