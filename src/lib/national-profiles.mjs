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
    row("Regional identities","Five broad geographical regions","archon-territories","Five broad geographical and socioeconomic regions characterise the Sphere."),
    row("Administrative levels","Territories, districts and municipalities","archonian-territorial-government","territories, districts and municipalities beneath national government"),
    row("Capital status","National Capital Territory","fornstein","\"Contemporary role\": \"National capital; National Capital Territory\""),
   ]},
   {title:'People and citizenship',rows:[
    row("Recognised communities","High Elves, ordinary Elves, Humans, Dwarves and Gnomes","archonian-peoples","comprise High Elves, ordinary Elves, Humans, Dwarves and Gnomes within the Sphere"),
    row("Citizenship framework","Integrated citizenship","archonian-citizenship-and-legal-identity","\"Model\": \"Integrated citizenship\""),
    row("Civil registration","Unified national civil registration","archonian-citizenship-and-legal-identity","\"Registration\": \"Unified national civil registration\""),
   ]},
   {title:'Government',rows:[
    row('Voting councillors','120','archonian-electoral-system','"Voting councillors": "120"'),
    row('Territorial seats','80','archonian-electoral-system','"Territorial seats": "80"'),
    row('Community seats','40','archonian-electoral-system','"Community seats": "40"'),
    row('Council term','Four years; renewable','archonian-electoral-system','"Council term": "Four years; renewable"'),
    row('Executive coordination','Office of the Archon','archonian-civilian-government','"Executive coordination": "Office of the Archon"'),
    row('Civil administration','Executive Secretariat','archonian-civilian-government','"Civilian coordinating institution": "Executive Secretariat"'),
    row('Principal civilian departments','11','archonian-civilian-government','"Principal departments": "11"'),
    row("Archon’s term","Twelve years; maximum two consecutive terms","matriarch-council","She serves a renewable twelve-year term, limited to two consecutive terms."),
    row("Supreme Court judges","15","archonian-judiciary","The Supreme Court comprises fifteen judges, with three seats allocated to each of the five recognised racial communities."),
    row("Supreme Court judicial term","Twelve years; non-renewable","archonian-judiciary","Supreme Court judges serve a single twelve-year non-renewable term"),
   ]},
   {title:'Defence',rows:[
    row("Service branches","Land, Maritime and Aerial Forces","archon-armed-forces","\"Service branches\": \"Land; maritime; aerial\""),
    row("Central coordination","General Headquarters","archon-armed-forces","\"Central coordinating institution\": \"General Headquarters\""),
    row("Regular recruitment","Voluntary contractual service","archon-armed-forces","\"Regular recruitment\": \"Voluntary contractual service\""),
    row("Initial service bond","Five years","archon-armed-forces","\"Initial service bond\": \"Five years\""),
   ]},
   {title:'Establishment',rows:[
    row('Great Settlement','851 A.Di.','great-settlement','"Date": "851 A.Di."'),
    row('First Archon','Tekan','great-settlement','Tekan as its first Archon'),
    row("National flag adoption","852 A.Di.","flag-of-the-archon-sphere","\"Adopted\": \"852 A.Di.\""),
    row("National flag proportions","3:2","flag-of-the-archon-sphere","\"Proportions\": \"3:2\""),
   ]},
   {title:'Economy',rows:[
    row('Economic system','Strategic mixed market economy','archonian-economy','strategic mixed market economy'),
    row('Currency','Archonian Crown (AC)','archonian-crown','**Archonian Crown** (AC)'),
    row('Fractional unit','100 Marks = 1 Crown','archonian-crown','100 Marks = 1 Crown'),
    row("Monetary authority","Archonian Reserve Bank","archonian-monetary-system","Professional monetary administration is undertaken by the Archonian Reserve Bank within its statutory mandate."),
    row("Fiscal administration","Treasury","archonian-public-finance","The Treasury retains fiscal administration, taxation and public accounts."),
   ]}
  ],
  atlas:'atlas-of-the-known-world',
  media:[] // No unapproved images or placeholder artwork.
 }
});
