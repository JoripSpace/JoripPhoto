import {VERT,LIQUID,PAPER} from './shaders.js'
import {createWaves} from './waves.js'

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const hero=document.querySelector('#hero'),canvas=document.querySelector('#scene'),tags=[...document.querySelectorAll('.tag')],button=document.querySelector('#light')
const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'})
const GX=48,GY=32
// 화면 너비와 높이에 대한 자리: x, y, 너비, 기울기
const WIDE=[[.665,.45,.41,-.06],[.95,.9,.27,.12],[.335,.14,.225,.09],[.6,.985,.2,-.16],[.985,.3,.2,.17]]
const TALL=[[.56,.29,.88,-.055],[.06,.54,.62,.12],[.9,.57,.56,-.13]]

function start(){
 const program=(fs)=>{
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p))
  const at={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;at[n]=gl.getUniformLocation(p,n)}
  return {p,at}
 }
 const liquid=program(LIQUID),paper=program(PAPER)
 const texture=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);return t}
 gl.bindVertexArray(gl.createVertexArray());gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
 const waveTexture=texture()
 let W=1,H=1,small=false,waves,papers=[],quality=Math.min(window.devicePixelRatio||1,2),light=0,lightTo=0,flick=0,power=0,time=0,ghost=calm?1e9:0,touched=false
 const beam={x:-999,y:-999,tx:-999,ty:-999,on:false}

 function make(tag,i){
  const p={i,tag,photo:texture(),dev:texture(),exposed:new Float32Array(GX*GY),shown:new Float32Array(GX*GY),bytes:new Uint8Array(GX*GY),ready:false,vx:0,vy:0,spin:0,lift:0,x:0,y:0,w:1,h:1,rot:0}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,GX,GY,0,gl.RED,gl.UNSIGNED_BYTE,p.bytes)
  gl.bindTexture(gl.TEXTURE_2D,p.photo);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([240,238,232,255]))
  const image=new Image();image.decoding='async';image.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,p.photo);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);p.ready=true;if(calm)p.exposed.fill(1);wake()};image.src=tag.dataset.src
  return p
 }
 const place=()=>{(small?TALL:WIDE).forEach(([x,y,w,r],i)=>{const p=papers[i];if(!p||p.moved)return;Object.assign(p,{x:x*W,y:y*H,rot:r})
   p.w=Math.min(w*W,small?620:960);p.h=p.w*.7})}
 function fit(){
  const r=hero.getBoundingClientRect();W=r.width;H=r.height;small=W<800
  canvas.width=Math.round(W*quality);canvas.height=Math.round(H*quality)
  waves=createWaves(small?90:170,Math.max(40,Math.round((small?90:170)*H/W)))
  const n=small?TALL.length:WIDE.length
  while(papers.length<Math.min(n,tags.length))papers.push(make(tags[papers.length],papers.length))
  place();draw();wake()
 }
 const local=(p,x,y)=>{const c=Math.cos(-p.rot),s=Math.sin(-p.rot),dx=x-p.x,dy=y-p.y;return [dx*c-dy*s,dx*s+dy*c]}
 const order=()=>[...papers].slice(0,small?TALL.length:9).sort((a,b)=>(a.z||-a.i)-(b.z||-b.i))
 const pick=(x,y)=>order().reverse().find(p=>{const [u,v]=local(p,x,y);return Math.abs(u)<p.w/2&&Math.abs(v)<p.h/2})
 function expose(x,y,d){
  const R=Math.max(150,Math.min(W,H)*.25)
  for(const p of papers){
   const [u,v]=local(p,x,y);if(Math.abs(u)>p.w/2+R||Math.abs(v)>p.h/2+R)continue
   for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){
    const a=((i+.5)/GX-.5)*p.w*.91-u,b=((j+.5)/GY-.5)*p.h*.85-v,q=(a*a+b*b)/(R*R)
    if(q<1.2){const k=j*GX+i;p.exposed[k]=Math.min(1,p.exposed[k]+d*2.6*Math.exp(-q*2.4))}
   }
  }
 }
 function develop(p,d){
  let moving=false,sum=0
  for(let k=0;k<GX*GY;k++){
   if(p.boost)p.exposed[k]=Math.min(1,p.exposed[k]+d*.9)
   const gap=p.exposed[k]-p.shown[k];if(gap>.002){p.shown[k]+=gap*Math.min(1,d*1.5);moving=true}
   sum+=p.shown[k];p.bytes[k]=p.shown[k]*255
  }
  if(calm){p.shown.set(p.exposed);p.bytes.fill(p.exposed[0]*255);sum=p.exposed[0]*GX*GY}
  // 절반쯤 떠오르면 나머지도 스스로 마저 현상된다.
  const done=sum/(GX*GY);if(done>.42)p.boost=true
  p.tag.classList.toggle('on',done>.6||light>.5)
  gl.bindTexture(gl.TEXTURE_2D,p.dev);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,GX,GY,gl.RED,gl.UNSIGNED_BYTE,p.bytes)
  return moving||(p.boost&&done<.985)
 }
 function use({p,at}){
  gl.useProgram(p);gl.uniform2f(at.uSize,W,H);gl.uniform2f(at.uBeam,beam.x,beam.y);gl.uniform1f(at.uPower,power);gl.uniform1f(at.uLight,light)
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,waveTexture);gl.uniform1i(at.uWave,0)
 }
 function draw(){
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,waveTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,waves.w,waves.h,0,gl.RED,gl.FLOAT,waves.height)
  use(liquid);gl.uniform4f(liquid.at.uBox,0,0,-1,-1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
  use(paper);gl.uniform1i(paper.at.uPhoto,1);gl.uniform1i(paper.at.uDev,2)
  for(const p of order()){
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,p.photo);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,p.dev)
   gl.uniform4f(paper.at.uBox,p.x,p.y,p.w,p.h);gl.uniform1f(paper.at.uRot,p.rot);gl.uniform1f(paper.at.uLift,p.lift);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
   p.tag.style.transform=`translate(${p.x}px,${p.y}px) rotate(${p.rot}rad) translate(-50%,${p.h/2-p.w*.092}px)`;p.tag.style.setProperty('--w',p.w+'px')
  }
  gl.activeTexture(gl.TEXTURE0)
 }

 // 손전등과 인화지 끌기
 let hold=null,z=1
 const at=e=>{const r=hero.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 const UI='a,button,h1'
 hero.addEventListener('pointermove',e=>{
  const [x,y]=at(e);touched=true
  if(!beam.on){beam.x=x;beam.y=y}
  const moved=Math.hypot(x-beam.tx,y-beam.ty);beam.on=true;beam.tx=x;beam.ty=y
  if(!calm&&moved<300)waves.poke(x/W,y/H,Math.min(.05,moved*.0016))
  if(hold){const p=hold.p;p.vx=(x-hold.x-p.x)*.35;p.vy=(y-hold.y-p.y)*.35;p.x=x-hold.x;p.y=y-hold.y;p.moved=true;hold.far+=moved;if(!calm)waves.poke(p.x/W,p.y/H,Math.min(.06,moved*.002),p.w*.42/W)}
  else canvas.style.cursor=pick(x,y)?'grab':'default'
  wake()
 })
 hero.addEventListener('pointerdown',e=>{
  if(e.target.closest(UI))return
  const [x,y]=at(e),p=pick(x,y);touched=true;beam.on=true;beam.tx=x;beam.ty=y;if(power<.05){beam.x=x;beam.y=y}
  if(p){hold={p,x:x-p.x,y:y-p.y,far:0};p.z=++z;canvas.style.cursor='grabbing'}
  if(!calm)waves.poke(x/W,y/H,.16)
  wake()
 })
 const drop=()=>{if(hold){if(hold.far<8)hold.p.boost=true;hold=null;canvas.style.cursor='grab';wake()}}
 addEventListener('pointerup',drop);addEventListener('pointercancel',drop)
 hero.addEventListener('pointerleave',()=>{beam.on=false;wake()})
 button.addEventListener('click',()=>{
  const on=lightTo<.5;lightTo=on?1:0;flick=calm?0:.5;hero.classList.toggle('lit',on);button.setAttribute('aria-pressed',String(on));button.textContent=on?'암실 불 끄기':'암실 불 켜기'
  if(on)papers.forEach(p=>{p.boost=true});wake()
 })

 let last=0,running=false,seen=true,slow=0
 function frame(now){
  const raw=(now-last)/1000,d=Math.max(0,Math.min(.04,raw||.016));last=now;time+=d
  slow=raw>.03?slow+1:Math.max(0,slow-1);if(slow>40&&quality>1){quality=Math.max(1,quality*.75);slow=0;canvas.width=Math.round(W*quality);canvas.height=Math.round(H*quality)}
  // 아무도 움직이지 않으면 손전등이 첫 사진을 먼저 훑는다.
  let auto=false
  if(!touched&&ghost<8.5&&papers[0]?.ready){ghost+=d;auto=true;const p=papers[ghost>5&&papers[1].ready?1:0],a=ghost*1.15;beam.tx=p.x+Math.cos(a*1.9-2)*p.w*.3;beam.ty=p.y+Math.sin(a*1.25-1)*p.h*.26;if(ghost<.1){beam.x=beam.tx;beam.y=beam.ty}if(Math.floor(ghost/.9)!==Math.floor((ghost-d)/.9))waves.poke(.2+.6*Math.abs(Math.sin(ghost*7)),.3+.5*Math.abs(Math.cos(ghost*5)),.09)}
  const to=beam.on||auto?1:0;power+=(to-power)*Math.min(1,d*6);beam.x+=(beam.tx-beam.x)*Math.min(1,d*14);beam.y+=(beam.ty-beam.y)*Math.min(1,d*14)
  if(flick>0){flick-=d;light=flick>0?(lightTo>.5?(Math.sin(flick*70)>.2?.85:.08):Math.max(0,flick)):lightTo}else light=lightTo
  if(power>.2)expose(beam.x,beam.y,d*power)
  let busy=papers.map(p=>develop(p,d)).some(Boolean)
  for(const p of papers){
   const held=hold?.p===p;p.lift+=((held?1:0)-p.lift)*Math.min(1,d*9)
   if(!held){p.x+=p.vx;p.y+=p.vy;p.spin=(p.vx*.0009);p.rot+=p.spin;p.vx*=.93;p.vy*=.93;if(p.x<0||p.x>W)p.vx*=-.6;if(p.y<0||p.y>H)p.vy*=-.6;p.x=Math.max(0,Math.min(W,p.x));p.y=Math.max(0,Math.min(H,p.y))}
   if(Math.abs(p.vx)+Math.abs(p.vy)>.05||p.lift>.01)busy=true
  }
  const wet=calm?false:waves.step()
  draw()
  const glide=Math.hypot(beam.tx-beam.x,beam.ty-beam.y)>.4&&power>.01
  if(seen&&!document.hidden&&(busy||wet||auto||flick>0||glide||Math.abs(to-power)>.005))requestAnimationFrame(frame);else running=false
 }
 function wake(){if(running||!seen||!waves)return;running=true;last=performance.now();requestAnimationFrame(frame)}
 new ResizeObserver(fit).observe(hero)
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake()}).observe(hero)
 document.addEventListener('visibilitychange',wake)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();hero.classList.add('still')})
 fit()
}
const still=()=>{hero.classList.add('still');tags.forEach(t=>{t.style.backgroundImage=`url("${t.dataset.src}")`})}
if(gl){try{start()}catch(error){console.error(error);still()}}else still()
