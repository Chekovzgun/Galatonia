import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve, basename } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
const json = async p => JSON.parse(await readFile(resolve(root,p),'utf8'));
const words = s => s.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) || [];
const plain = s => s.replace(/!\[[^\]]*\]\([^)]+\)/g,' ').replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/<[^>]*>/g,' ').replace(/https?:\/\/\S+/g,' ').replace(/[*_#\x60]/g,' ').trim();
const excerpt = s => s.trim().slice(0,240);
export function scanArticle(id, source, config, terminology) {
  const lines=source.split(/\r?\n/);
  const end=lines[0]==='---'?lines.indexOf('---',1):-1;
  if(end<0)throw new Error(id+': missing frontmatter');
  const findings=[];
  const add=(category,priority,line,match,detail)=>findings.push({category,priority,line,match:excerpt(match),detail});
  const rules=config.rules.map(r=>({...r,re:new RegExp(r.pattern,'gi')}));
  const variants=terminology.variantPatterns.map(p=>new RegExp(p,'gi'));
  const heads=new Map(), counts=new Map();
  const firsts=new Map();
  const body=lines.slice(end+1);
  let tableRows=0, proseWords=0, fence=false, paragraph=[], paragraphLine=0, lead=null;
  const flush=()=>{
    if(!paragraph.length)return;
    const s=paragraph.join(' '), n=words(s).length;
    if(n>=config.thresholds.paragraphWords)add('dense-paragraph','medium',paragraphLine,s,n+' words in paragraph');
    if(!lead)lead={s,line:paragraphLine};
    paragraph=[];
  };
  function matchLine(raw,line,isMeta=false) {
    const p=plain(raw);
    for(const r of rules){
      if(isMeta&&['related-context','attribution'].includes(r.id))continue;
      const target=['related-context','attribution'].includes(r.id)?raw:p;
      for(const m of target.matchAll(r.re))add(r.id,r.priority,line,m[0],excerpt(raw));
    }
    for(const re of variants)for(const m of p.matchAll(re))add('terminology-variant','high',line,m[0],excerpt(raw));
  }
  for(let j=1;j<end;j++)if(/^(title|summary):/.test(lines[j]))matchLine(lines[j],j+1,true);
  for(let i=0;i<body.length;i++){
    const raw=body[i],line=end+2+i;
    if(/^\s*(?:\x60{3,}|~{3,})/.test(raw)){flush();fence=!fence;continue;}
    if(fence)continue;
    if(!raw.trim()){flush();continue;}
    matchLine(raw,line);
    const h=raw.match(/^#{2,6}\s+(.+?)\s*#*\s*$/);
    if(h){flush();const key=plain(h[1]).toLowerCase();if(heads.has(key))add('repeated-heading','medium',line,h[1],'First at line '+heads.get(key));else heads.set(key,line);continue;}
    if(/^\s*\|/.test(raw)){flush();if(!/^\s*\|[\s:|-]+\|\s*$/.test(raw))tableRows++;continue;}
    if(/^\s*(?:[-*+]\s|\d+\.\s|>|<|!\[)/.test(raw)){flush();continue;}
    const p=plain(raw);
    if(!p)continue;
    if(!paragraph.length)paragraphLine=line;
    paragraph.push(p);proseWords+=words(p).length;
    // Heuristic segmentation on terminal punctuation followed by whitespace and capital.
    // Strip familiar dating and common abbreviations to avoid obvious false splits.
    const s=p.replace(/\b(?:A\.Di\.|B\.A\.|Dr\.|Mr\.|Mrs\.|c\.|e\.g\.|i\.e\.)/g,' ');
    for(const sentence of s.split(/(?<=[.!?])\s+(?=[\p{Lu}])/u)){
      const n=words(sentence).length;if(n>=config.thresholds.sentenceWords)add('long-sentence','medium',line,sentence,n+' estimated words');
    }
    for(const w of config.repetitionWords){
      const n=[...p.matchAll(new RegExp('\\b'+w+'\\b','gi'))].length;
      if(n){counts.set(w,(counts.get(w)||0)+n);if(!firsts.has(w))firsts.set(w,line);}
    }
  }
  flush();
  for(const [w,n] of counts)if(n>=config.thresholds.repeatCount)add('repetition','medium',firsts.get(w),w,n+' occurrences in narrative lines');
  if(tableRows>=config.thresholds.tableRows)add('table-density','medium',end+2,id,tableRows+' non-separator table rows; '+proseWords+' narrative words');
  const summaryLine=lines.findIndex((s,i)=>i<end&&/^summary:/.test(s));
  if(lead&&summaryLine>=0){
    const a=new Set(words(plain(lines[summaryLine].replace(/^summary:\s*/,''))).map(x=>x.toLowerCase()).filter(x=>x.length>2));
    const b=new Set(words(lead.s).map(x=>x.toLowerCase()));
    const ratio=[...a].filter(x=>b.has(x)).length/Math.max(a.size,1);
    if(a.size>=config.thresholds.summaryMinimumTokens&&ratio>=config.thresholds.summaryOverlap)add('duplicate-lead','medium',lead.line,lead.s,Math.round(ratio*100)+'% of summary tokens repeated in first narrative paragraph');
  }
  return {id,metrics:{sourceLines:lines.length,narrativeWords:proseWords,tableRows,headings:heads.size},findings:findings.sort((a,b)=>a.line-b.line||a.category.localeCompare(b.category))};
}

async function main(){
  const [inventory,config,terminology]=await Promise.all([json('sources/editorial/phase-7-inventory.json'),json('sources/editorial/phase-7-editorial-rules.json'),json('sources/editorial/phase-7-terminology.json')]);
  const files=(await readdir(resolve(root,'src/content/articles'))).filter(x=>x.endsWith('.md')).sort();
  const expected=inventory.articles.map(x=>basename(x.path)).sort();
  // Retain the frozen Phase VII roster; separately admit only explicitly authorised AS07–AS09 additions.
  const expansion=await json('sources/editorial/phase-6-as07-1-foreign-policy.json');
  const second=await json('sources/editorial/phase-6-as07-2-algonian-relations.json');
  const third=await json('sources/editorial/phase-6-as07-3-loretician-rivalry.json');
  const fourth=await json('sources/editorial/phase-6-as07-4-first-loretician-archon-war.json');
  const fifth=await json('sources/editorial/phase-6-as07-5-second-loretician-archon-war.json');
  const sixth=await json('sources/editorial/phase-6-as07-6-misan-gnomish-dwarven-relations.json');
  const seventh=await json('sources/editorial/phase-6-as07-7-mesomaic-relations.json');
  const eighth=await json('sources/editorial/phase-6-as07-8-contemporary-geopolitics.json');
  const as081=await json('sources/editorial/phase-6-as08-1-military-doctrine.json');
  const as082=await json('sources/editorial/phase-6-as08-2-recruitment-education.json');
  const as083=await json('sources/editorial/phase-6-as08-3-land-forces-culture.json');
  const as084=await json('sources/editorial/phase-6-as08-4-maritime-forces-culture.json');
  const as085=await json('sources/editorial/phase-6-as08-5-aerial-forces-culture.json');
  const as086=await json('sources/editorial/phase-6-as08-6-support-service-culture.json');
  const as087=await json('sources/editorial/phase-6-as08-7-traditions-service-life.json');
  const as088=await json('sources/editorial/phase-6-as08-8-veterans-civilian-relations.json');
  const as092=await json('sources/editorial/phase-6-as09-2-national-flag.json');
  const as093=await json('sources/editorial/phase-6-as09-3-institutional-heraldry.json');
  const as094=await json('sources/editorial/phase-6-as09-4-documentary-identity.json');
  const as095=await json('sources/editorial/phase-6-as09-5-civilian-visual-culture.json');
  const additions=[...expansion.newArticles,...second.newArticles,...third.newArticles,...fourth.newArticles,...fifth.newArticles,...sixth.newArticles,...seventh.newArticles,...eighth.newArticles,...as081.newArticles,...as082.newArticles,...as083.newArticles,...as084.newArticles,...as085.newArticles,...as086.newArticles,...as087.newArticles,...as088.newArticles,...as092.newArticles].map(id=>id+'.md').sort();
  const fullRoster=[...expected,...additions].sort();
  if(expected.length!==434||new Set(fullRoster).size!==fullRoster.length||JSON.stringify(files)!==JSON.stringify(fullRoster))throw new Error('Phase VII roster or AS07–AS09 authorised expansion mismatch');
  const byId=new Map(inventory.articles.map(x=>[x.id,x]));
  const results=[];let baselineMatches=0;
  const categoryCounts={},categoryArticles={};let totalFindings=0;
  for(const name of expected){
    const id=name.slice(0,-3),entry=byId.get(id),bytes=await readFile(resolve(root,entry.path));
    const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    const baselineMatch=blob===entry.baselineBlob;if(baselineMatch)baselineMatches++;
    const result=scanArticle(id,bytes.toString('utf8'),config,terminology);
    const cats=new Set();
    for(const f of result.findings){totalFindings++;categoryCounts[f.category]=(categoryCounts[f.category]||0)+1;cats.add(f.category);}
    for(const c of cats)categoryArticles[c]=(categoryArticles[c]||0)+1;
    results.push({...result,blob,baselineMatch,primaryReviewPackage:entry.primaryReviewPackage});
  }
  const expansionArticles=[];
  for(const name of additions){
    const id=name.slice(0,-3),source=await readFile(resolve(root,'src/content/articles',name),'utf8');
    if(source!==(as095.expectedSources[id]??as094.expectedSources[id]??as093.expectedSources[id]??as092.expectedSources[id]??as092.newSources[id]??as088.expectedSources[id]??as088.newSources[id]??as087.expectedSources[id]??as087.newSources[id]??as086.expectedSources[id]??as086.newSources[id]??as085.expectedSources[id]??as085.newSources[id]??as084.expectedSources[id]??as084.newSources[id]??as083.expectedSources[id]??as083.newSources[id]??as082.expectedSources[id]??as082.newSources[id]??as081.expectedSources[id]??as081.newSources[id]??eighth.expectedSources[id]??eighth.newSources[id]??seventh.expectedSources[id]??seventh.newSources[id]??sixth.expectedSources[id]??sixth.newSources[id]??fifth.expectedSources[id]??fifth.newSources[id]??fourth.expectedSources[id]??fourth.newSources[id]??third.expectedSources[id]??third.newSources[id]??second.expectedSources[id]??second.newSources[id]??expansion.newSources[id]))throw new Error(id+': unauthorised AS07–AS09 source');
    expansionArticles.push(scanArticle(id,source,config,terminology));
  }
  const report={schemaVersion:1,authorisedExpansionCount:expansionArticles.length,authorisedExpansionArticles:expansionArticles,head:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),baselineCommit:inventory.baselineCommit,articleCount:results.length,baselineMatches,articlesWithFindings:results.filter(r=>r.findings.length).length,totalFindings,categoryCounts,categoryArticles,interpretation:'Advisory screening candidates; not errors, scores, or completed individual reviews. No article edits.',articles:results};
  console.log(JSON.stringify(report,null,2));
  console.error('ER02 editorial audit: '+JSON.stringify({head:report.head,articleCount:report.articleCount,baselineMatches,articlesWithFindings:report.articlesWithFindings,totalFindings,categoryCounts,categoryArticles}));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await main();
