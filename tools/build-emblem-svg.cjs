const fs = require('node:fs');
const path = require('node:path');
const { Resvg } = require('@resvg/resvg-js');
const out = path.resolve(__dirname, '../site-media/nav-emblems-svg');
const traces = JSON.parse(fs.readFileSync(path.join(out, 'traced-geometry.json'), 'utf8'));
const cat = 'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22';

// The original person is obscured by lettering. Reconstruct the missing form
// as editable paths, retaining the asymmetric gesture and drafting apparatus.
const person = `<g transform="translate(-29 -5)">
<g fill="none" stroke-width="1.05">
 <path d="M135 70A108 108 0 0 1 330 70M127 87A108 108 0 0 0 143 191"/>
 <path d="M232 10V25M226 17H239M57 169H401M57 163V175M401 163V175"/>
 <path d="M230 29V308M237 30V312M189 70H273M202 86H263M175 324H288"/>
 <circle cx="233" cy="65" r="34" stroke-width="2.3" stroke-dasharray="31 3 14 2 38 4 23 2"/>
 <circle cx="247" cy="284" r="40"/>
 <path d="M226 313H281L272 324H227ZM239 311V322M248 312L255 323M262 313L267 323"/>
</g>
<g stroke-width=".9">
 <path d="M219 100C213 105 212 111 204 114L169 120 140 120 112 116 96 119 88 116 80 119 79 123 89 123 80 126 72 123 68 124 74 131 87 134 98 130 117 133 153 139 186 137 207 128C209 148 216 163 211 181L211 222 204 256 205 289 201 312 184 319 177 325 199 326 216 322 220 309 222 282 231 248 234 222 238 258 238 289 236 309 242 316 260 316 264 312 250 305 249 283 250 248 246 211 248 179 241 148 246 126 270 108 297 86 322 65 336 62 345 63 351 66 354 64 346 59 358 61 361 58 350 55 363 55 362 52 348 51 354 48 352 45 338 49 332 48 333 43 341 37 342 33 338 34 326 44 320 52 301 60 275 77 247 99 236 103C238 96 243 91 241 80L237 74 223 73 216 78 215 88 220 96Z"/>
 <path d="M213 118L226 130 239 118M225 132L231 169 222 209M214 216L231 223 245 213M214 222L219 250M239 226L243 271M210 287L216 289M239 291L247 291" fill="none" opacity=".6" stroke-width=".65"/>
</g>
<g fill="none" stroke-width="1">
 <path d="M103 39L141 47 150 77 121 88 100 66ZM103 39L118 58 150 77M118 58L121 88M118 58L141 47M113 36L114 48 104 67M135 35L141 47 139 63M99 48L149 80"/>
 <circle cx="126" cy="62" r="24"/><ellipse cx="166" cy="83" rx="23" ry="14" transform="rotate(35 166 83)"/>
 <path d="M98 32L201 115M98 77L121 29M134 93L154 65M141 98L150 103 162 93 154 84ZM147 103L167 116 175 108 162 93"/>
 <path d="M283 115H394M301 97V138M329 98V144M365 100V141M389 107V135M301 110L315 101 327 113 314 123ZM301 110V125L314 135 327 126V113M314 123V135"/>
 <path d="M347 111L360 99 371 109 369 128 347 128ZM347 111H369M354 99L358 94 362 99M374 112Q387 105 390 119Q389 132 375 128Z"/>
</g>
</g>`;

const icons = [{ name: 'personal', label: '个人', width: 374, height: 330, geometry: person }];
for (const [name, label] of [['projects','项目'],['github','GitHub'],['blog','博客']]) {
  const t = traces[name];
  let geometry = `<path d="${t.path}" fill-rule="evenodd" stroke-width=".42"/>`;
  if (name === 'github') {
    geometry += `<g fill="none" stroke-width=".65"><path d="M21 70H50M105 70H132"/></g>
    <g transform="translate(40 43) scale(2.6)"><path d="${cat}" fill="none" stroke-width=".45" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  icons.push({ name, label, width: t.width, height: t.height, geometry });
}

function content(icon, suffix = '') {
  const p = icon.name + suffix;
  const scale = 416 / Math.max(icon.width, icon.height);
  const x = (512-icon.width*scale)/2, y = (512-icon.height*scale)/2;
  return `<defs>
 <linearGradient id="${p}-edge" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff1d3" stop-opacity=".96"/><stop offset=".28" stop-color="#d6c2a3" stop-opacity=".86"/><stop offset=".5" stop-color="#8d8679" stop-opacity=".69"/><stop offset=".74" stop-color="#ecdbbd" stop-opacity=".92"/><stop offset="1" stop-color="#b4a78f" stop-opacity=".78"/></linearGradient>
 <linearGradient id="${p}-glass" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#f3e3c9" stop-opacity=".38"/><stop offset=".45" stop-color="#a8ada9" stop-opacity=".10"/><stop offset="1" stop-color="#d7c4a8" stop-opacity=".24"/></linearGradient>
 <filter id="${p}-glow" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.05"/></filter>
 <g id="${p}-shape" transform="translate(${x} ${y}) scale(${scale})" stroke-linejoin="round" stroke-linecap="round">${icon.geometry}</g>
</defs>
<use href="#${p}-shape" fill="none" stroke="#e6c995" opacity=".30" filter="url(#${p}-glow)"/>
<use href="#${p}-shape" fill="url(#${p}-glass)" stroke="url(#${p}-edge)"/>`;
}
for (const icon of icons) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-label="${icon.label}">${content(icon)}</svg>`;
  fs.writeFileSync(path.join(out, icon.name+'.svg'), svg);
  fs.writeFileSync(path.join(out, icon.name+'.png'), new Resvg(svg).render().asPng());
}
const preview = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="560" viewBox="0 0 1440 560">
<defs><radialGradient id="bg"><stop stop-color="#262623"/><stop offset="1" stop-color="#0b0d0e"/></radialGradient></defs><rect width="1440" height="560" fill="url(#bg)"/>
${icons.map((icon,i) => `<svg x="${32+i*352}" y="30" width="320" height="320" viewBox="0 0 512 512">${content(icon,'-large')}</svg>
<text x="${192+i*352}" y="385" text-anchor="middle" fill="#dacfb9" font-family="Microsoft YaHei, serif" font-size="19">${icon.label}</text>
<svg x="${152+i*352}" y="427" width="80" height="80" viewBox="0 0 512 512">${content(icon,'-small')}</svg>`).join('')}
</svg>`;
fs.writeFileSync(path.join(out, 'preview.svg'), preview);
fs.writeFileSync(path.join(out, 'preview.png'), new Resvg(preview, {font:{loadSystemFonts:true}}).render().asPng());
console.log('Rendered 4 vector emblems and preview.');
