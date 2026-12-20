// Publication captions are separate from the immutable source and provenance
// records. The author-approved wording is applied at render time, including
// pre-rendered Markdown figures, so no JavaScript is needed to read it.
import registry from '../../sources/editorial/in-world-visual-captions.json' with {type:'json'};

export const visualCaptionRegistry=registry;
const captions=new Map(registry.entries.map(entry=>[entry.src,entry]));
if(captions.size!==registry.entries.length)throw new Error('Duplicate visual caption asset');
export function visualCaption(src,previous){
 const path=src.startsWith('/Galatonia/')?src:'/Galatonia/'+src.replace(/^\/+/, '');
 const entry=captions.get(path);
 if(!entry)throw new Error('Unregistered publication caption: '+path);
 if(previous!==entry.previousCaption)throw new Error('Unexpected original caption: '+path);
 return entry.caption;
}

const escapeText=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

// Astro's custom rehype plugins run before rehype-raw. Each existing inline
// image figure is one raw node (HTML in Markdown); preserve the entire figure,
// including any link, alt text, ID and image dimensions, except its caption.
export function rehypeInWorldCaptions(){
 return tree=>{
  function walk(node){
   if(node.type==='raw')node.value=node.value.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/g,figure=>{
    const image=figure.match(/<img\b[^>]*?\bsrc="([^"]+)"/);
    if(!image)return figure; // historical quotation attribution is not artwork
    const caption=figure.match(/<figcaption>([\s\S]*?)<\/figcaption>/);
    if(!caption)throw new Error('Image figure lacks a plain caption: '+image[1]);
    const next=visualCaption(image[1],caption[1]);
    return figure.replace(caption[0],'<figcaption>'+escapeText(next)+'</figcaption>');
   });
   for(const child of node.children??[])walk(child);
  }
  walk(tree);
 };
}
