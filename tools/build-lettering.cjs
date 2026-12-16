// Convert installed serif outlines to self-contained SVG. No runtime font dependency.
const fs=require('node:fs');const path=require('node:path');
const ot=require('opentype.js');
const root=path.resolve(__dirname,'..');
function readFont(file){const bytes=fs.readFileSync(file);return ot.parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));}
const serif=readFont('C:/Windows/Fonts/BASKVILL.TTF');
const labelFont=readFont('C:/Windows/Fonts/GARA.TTF');
function outlined(text,font,size,tracking,center,baseline){
 const glyphs=font.stringToGlyphs(text);const scale=size/font.unitsPerEm;
 const width=glyphs.reduce((n,g)=>n+g.advanceWidth*scale,0)+tracking*(glyphs.length-1);
 let x=center-width/2;const parts=[];
 glyphs.forEach(g=>{parts.push(g.getPath(x,baseline,size).toPathData(3));x+=g.advanceWidth*scale+tracking;});
 return parts.join(' ');
}
const markup=`<g id="lettering">
 <g class="side-lettering" fill="#ccc9c0" opacity=".76">
  <path id="universe-lettering" aria-label="UNIVERSE" d="${outlined('UNIVERSE',labelFont,6.8,5.1,442,285.5)}"/>
  <path id="establish-lettering" aria-label="ESTABLISH" d="${outlined('ESTABLISH',labelFont,6.8,4.8,911,285.5)}"/>
 </g>
 <g class="brand-lettering" fill="#f0ede3"><path id="polyme-lettering" aria-label="PolyMe" d="${outlined('PolyMe',serif,34,1.25,674,491)}"/></g>
</g>`;
const file=path.join(root,'index.html');const html=fs.readFileSync(file,'utf8');
fs.writeFileSync(file,html.replace(/<!-- lettering:start -->[\s\S]*?<!-- lettering:end -->/,'<!-- lettering:start -->\n'+markup+'\n<!-- lettering:end -->'));
fs.writeFileSync(path.join(root,'site-media','lettering.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1348 720">${markup}</svg>`);
console.log('Outlined UNIVERSE, ESTABLISH, PolyMe as SVG paths.');
