const stories=[
 ['吉林大学','2022 – 2026','第一次写代码，第一次使用 AI，第一次获得国家奖学金。'],
 ['哈尔滨工业大学','2026 – 2028',''],
 ['持续学习','研究方向',''],
 ['待续','','']]
const $=s=>document.querySelector(s),root=$('main'),cv=$('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true}),pi=Math.PI,tau=2*pi,{sin,cos,exp}=Math
let w,h,y,small,scale,pos=0,target=0,drag,frame,seed=375,dirty=true
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const clamp=x=>Math.max(0,Math.min(3,x))
const nodes=stories.map(([name,en,body],i)=>{
root.insertAdjacentHTML('beforeend','<article><em>'+en+'</em><h1>'+name+'</h1><p>'+body+'</p></article><button class="node" aria-label="0'+(i+1)+' '+name+'"><span>0'+(i+1)+'</span></button>')
let b=root.lastChild,d=document.createElement('button');d.ariaLabel=name;$('#steps').append(d);d.onclick=b.onclick=()=>go(i)
return [b,b.previousSibling,d]})
function go(i){target=clamp(i);if(matchMedia('(prefers-reduced-motion: reduce)').matches)pos=target;dirty=true}
$('#prev').onclick=()=>go(target-1);$('#next').onclick=()=>go(target+1)
onkeydown=e=>{if(e.key==='Escape')$('#home').click();if(e.key=='ArrowLeft')go(target-1);if(e.key=='ArrowRight')go(target+1)}
let last=-500
onwheel=e=>{let t=performance.now(),v=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(t-last>460&&Math.abs(v)>3){go(target+Math.sign(v));last=t}}
root.onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX,pos];root.setPointerCapture(e.pointerId)}
root.onpointermove=e=>{if(drag){pos=clamp(drag[1]+(drag[0]-e.clientX)/(.76*w));dirty=true}}
root.onpointerup=root.onpointercancel=e=>{if(drag){let dx=drag[0]-e.clientX;go(Math.abs(dx)>w*.09?Math.round(drag[1])+Math.sign(dx):Math.round(pos));drag=null}}

function surface(width,height){return Object.assign(document.createElement('canvas'),{width,height})}
const raw=surface(1280,720),rc=raw.getContext('2d',{willReadFrequently:true})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let renderer,wear,lastDraw=-1000,active=-1
function size(){
 w=innerWidth;h=innerHeight;small=w<=700
 const s=Math.min(1.5,devicePixelRatio,1550/w,1000/h)
 cv.width=Math.round(w*s);cv.height=Math.round(h*s)
 raw.width=Math.max(1280,cv.width);raw.height=Math.round(raw.width*9/16)
 const W=cv.width,H=cv.height
 wear=new Int16Array(W*H)
 for(let j=0;j<H;j++){
  let scratch=0,row=(rnd()-.5)*3
  for(let i=0;i<W;i++){
   if(rnd()<.015)scratch=(rnd()-.45)*12
   scratch*=.981
   wear[j*W+i]=row+scratch+(rnd()+rnd()+rnd()-1.5)*12+(rnd()<.005?rnd()*96:0)
  }
 }
 dirty=true
}
function controls(){
 const focus=Math.round(pos)
 nodes.forEach(([b,a,d],i)=>{
  const delta=i-pos
  const x=(small?.5:.30)+delta*(small?.37:.295)
  b.style.left=x*100+'%'
  b.style.visibility=x*w<b.lastChild.offsetWidth/2+5||x*w>w-b.lastChild.offsetWidth/2-5?'hidden':'visible'
  a.style.left=((small?.075:.052)+delta*.18)*100+'%'
  a.style.opacity=Math.max(0,1-Math.abs(delta)*2.3)
  a.setAttribute('aria-hidden',i!=focus)
  for(let el of [b,d])el.setAttribute('aria-current',i==focus)
  b.tabIndex=i==focus?0:-1
 })
 if(active!==focus){
 active=focus;$('#count').innerHTML='0'+(focus+1)+' <span> /　04</span>'
 }
 $('#prev').disabled=target==0;$('#next').disabled=target==3
}
const tone=Uint8Array.from({length:256},(_,k)=>Math.min(244,Math.max(0,(255-k)*1.18)))
// Interpolate two ink scales once so the live canvas stays inexpensive.
function palette(stops){
 const table=new Float32Array(256*3)
 for(let i=1;i<stops.length;i++){
  const a=stops[i-1],b=stops[i]
  for(let v=a[0];v<=b[0];v++){
   const f=(v-a[0])/(b[0]-a[0])
   for(let j=0;j<3;j++)table[v*3+j]=a[j+1]*(1-f)+b[j+1]*f
  }
 }
 return table
}
const silver=palette([[0,35,40,48],[38,76,85,96],[105,152,163,173],[185,222,230,233],[225,251,248,231],[244,255,225,57],[255,255,225,57]])
const gold=palette([[0,35,40,48],[50,130,108,69],[105,211,177,104],[180,247,216,151],[255,255,240,197]])
const frost=palette([[0,36,42,50],[46,82,97,113],[102,136,153,169],[158,193,210,222],[202,226,238,246],[255,255,255,255]])
function printFrame(t){
 const W=cv.width,H=cv.height
 renderer.render(rc,0,t,pos/3)
 const sw=Math.min(raw.width,Math.round(raw.height*W/H)),sh=Math.min(raw.height,Math.round(raw.width*H/W))
 const sx=(raw.width-sw)*(.5+.19*Math.max(0,1-Math.abs(pos-1))),sy=(raw.height-sh)*.5
 ctx.drawImage(raw,sx,sy,sw,sh,0,0,W,H)
 // Follow the peak in the original 1280 x 720 map coordinates, including phone crops.
 const unit=raw.width/1280,peak=1568-728*pos
 const ridge=new Float32Array(W)
 for(let x=0;x<W;x++){
  const dx=((sx+x*sw/W)/unit-peak-24)/266
  ridge[x]=Math.exp(-Math.pow(dx,12))
 }
 const frame=ctx.getImageData(0,0,W,H),p=frame.data
 for(let j=0;j<H;j++){
  const altitude=(360-(sy+j*sh/H)/unit)/310
  const light=Math.max(0,Math.min(1,altitude*10+.24))
  const band=j/H>.51&&j/H<.74
  const glitch=band&&((j*73+Math.floor(t*4))%127<3)
  const shift=glitch?32:12
  for(let x=0,k=j*W*4;x<W;x++,k+=4){
   const v=tone[(p[k]+2*p[k+1]+p[k+2])>>2],n=wear[k>>2]
   const chroma=Math.abs(p[k+2]-p[k])+Math.abs(p[k+1]-p[k])
   const peakLight=ridge[x]*light
   // Keep the source pigments in the clouds, ridges and reflected blue strip.
   const gray=(p[k]+2*p[k+1]+p[k+2])*.25
   const pigment=ridge[x]*Math.min(1,chroma/28)*(light*.23+.77)
   const mix=Math.min(1,Math.max(0,p[k+2]-p[k]-3)/60)*(1-ridge[x])
   const l=v*3
   const diffuse=peakLight*(3+Math.min(7,v*.09))
   const base=n+diffuse
   const red=band&&x<W-9?(tone[p[k+shift+1]]-v)*(glitch?.58:.19):0
   const cyan=band&&x>8?(p[k-shift+1]-silver[l+1])*(glitch?.46:.15):0
   for(let ch=0;ch<3;ch++){
    const a=l+ch
    const mono=silver[a]+mix*(gold[a]-silver[a])+peakLight*(frost[a]-silver[a])
    const original=gray+1.32*(p[k+ch]-gray)
    p[k+ch]=base+mono+pigment*(original-mono)*.88
   }
   p[k]+=red
   p[k+2]+=cyan
  }
 }
 ctx.putImageData(frame,0,0)
 ctx.globalAlpha=.19
 ctx.globalCompositeOperation='screen'
 for(let i=0;i<13;i++){
  const y=Math.floor(H*(.536+.173*((i*31)%17)/17))
  ctx.drawImage(cv,0,y,W,1,i%2?4:-7,y,W,1)
 }
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
}
function loop(ms){
 if(!drag&&pos!==target){pos+=(target-pos)*(1-exp(-Math.min(90,ms-frame)/165));if(Math.abs(target-pos)<.001)pos=target;dirty=true}
 frame=ms
 if(dirty||(!reduced.matches&&ms-lastDraw>=65)){
  if(dirty)controls()
  printFrame(reduced.matches?2:ms/1000);lastDraw=ms;dirty=false
 }
 requestAnimationFrame(loop)
}
async function start(){
 const {data,MapRenderer}=window.atlas
 const entries=await Promise.all(Object.entries(data.textures).map(async([id,tex])=>{
 const img=new Image();img.src=tex.src;await img.decode();return [id,img]}))
 renderer=new MapRenderer(data,Object.fromEntries(entries),surface)
 onresize=size;size();requestAnimationFrame(loop)
}
start().catch(e=>{console.error(e);$('#count').textContent='载入失败，请刷新重试'})
