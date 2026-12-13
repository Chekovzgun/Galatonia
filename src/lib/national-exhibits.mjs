// EM05: explicit Archon-only exhibits derived from the approved evidence ledger.
import evidence from '../../phase-viii/em05-information-visualisation-evidence.json' with { type: 'json' };
const targets=['matriarch-council','civilian-administration','regions-and-settlements','history','economy','geography','civilian-administration'];
const titles=['Council representation','Constitutional institutions','Regions and settlements','Selected historical chronology','Established civilian manufacturers','Regional atlas','Principal civilian departments'];
const split=row=>row.split('|').slice(1,-1).map(cell=>cell.trim());
const table=rows=>({headers:split(rows[0]),rows:rows.slice(2).map(split)});
const sourceLink=path=>path==='src/data/timeline.json'?'/Galatonia/history/':'/Galatonia/articles/'+path.split('/').at(-1).replace(/\.md$/,'')+'/';
export const nationalExhibits=Object.freeze({'archon-sphere':evidence.items.map((item,i)=>{
 const tables=item.source?.tables?.map(table)??(item.source?.table?[table(item.source.table)]:[]);
 if(item.events)tables.push({headers:['Date','Event'],rows:item.events.map(e=>[e.date,'['+e.title+'](/Galatonia/history/#'+e.id+')'])});
 return {...item,target:targets[i],title:titles[i],tables,sourceLinks:[...new Set((item.source?[item.source]:item.sources??[]).map(s=>sourceLink(s.path)))]};
})});
export function cellParts(cell){const m=cell.match(/^\[([^\]]+)\]\((\/Galatonia\/[^)]+)\)$/);return m?{text:m[1],href:m[2]}:{text:cell.replace(/\*\*/g,'')};}
