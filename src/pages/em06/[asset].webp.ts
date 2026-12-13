import type { APIRoute } from 'astro';
import { artworkAssets, artworkBytes } from '../../lib/em06-expanded-artwork.mjs';
export const prerender = true;
export function getStaticPaths(){
 return Object.keys(artworkAssets).map(name=>({params:{asset:name.slice(0,-5)}}));
}
export const GET: APIRoute = ({params}) => {
 const name=params.asset+'.webp';
 if(!Object.hasOwn(artworkAssets,name))return new Response(null,{status:404});
 return new Response(new Uint8Array(artworkBytes(name)),{headers:{'Content-Type':'image/webp'}});
};
