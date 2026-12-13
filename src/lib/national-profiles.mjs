// EM02: explicitly opted-in national profile extensions. Preserve original article facts.
const row=(label,value,source,evidence)=>({label,value,source,evidence});
export const nationalProfiles=Object.freeze({
 'archon-sphere': {
  referenceYear:'1762 A.Di.',
  groups:[
   {title:'Geography and language',rows:[
    row('Geographical position','Central continental region','archon-sphere','central continental region'),
    row('Coastline','Landlocked','archon-sphere','landlocked'),
    row('Common working language','Archonian','archonian-language','common national working language'),
    row('Standard administrative language','Standard Archonian','archonian-language','Standard Archonian'),
   ]},
   {title:'Government',rows:[
    row('Voting councillors','120','archonian-electoral-system','"Voting councillors": "120"'),
    row('Territorial seats','80','archonian-electoral-system','"Territorial seats": "80"'),
    row('Community seats','40','archonian-electoral-system','"Community seats": "40"'),
    row('Council term','Four years; renewable','archonian-electoral-system','"Council term": "Four years; renewable"'),
    row('Executive coordination','Office of the Archon','archonian-civilian-government','"Executive coordination": "Office of the Archon"'),
    row('Civil administration','Executive Secretariat','archonian-civilian-government','"Civilian coordinating institution": "Executive Secretariat"'),
    row('Principal civilian departments','11','archonian-civilian-government','"Principal departments": "11"'),
   ]},
   {title:'Establishment',rows:[
    row('Great Settlement','851 A.Di.','great-settlement','"Date": "851 A.Di."'),
    row('First Archon','Tekan','great-settlement','Tekan as its first Archon'),
   ]},
   {title:'Economy',rows:[
    row('Economic system','Strategic mixed market economy','archonian-economy','strategic mixed market economy'),
    row('Currency','Archonian Crown (AC)','archonian-crown','**Archonian Crown** (AC)'),
    row('Fractional unit','100 Marks = 1 Crown','archonian-crown','100 Marks = 1 Crown'),
   ]}
  ],
  atlas:'atlas-of-the-known-world',
  media:[] // No unapproved images or placeholder artwork.
 }
});
