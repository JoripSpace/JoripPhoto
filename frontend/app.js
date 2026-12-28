const $=(s,root=document)=>root.querySelector(s)
const $$=(s,root=document)=>[...root.querySelectorAll(s)]
const site=(()=>{try{return JSON.parse($('#site-data').textContent)}catch(error){console.error(error);return {boards:{},form:null}}})()

function el(tag,props={},...children){
 const node=document.createElement(tag)
 for(const [key,value] of Object.entries(props)){
  if(key in node)node[key]=value
  else node.setAttribute(key,value)
 }
 node.append(...children.filter(child=>child!=null))
 return node
}

// 신청 양식: 항목은 관리자에서 바꾼 그대로 그린다.
const choose=(()=>{
 const form=$('#form'),notice=$('#notice'),result=$('#result'),data=site.form
 if(!data){notice.textContent='지금은 온라인 신청을 받지 않습니다. 전화로 문의해 주세요.';return ()=>{}}
 const name=field=>field.label+(field.required?'':' (선택)')
 const pickers=new Map()
 const picker=field=>{
  const hidden=el('input',{type:'hidden',name:field.key})
  const buttons=field.options.map(option=>el('button',{type:'button','aria-pressed':'false',textContent:option,onclick:()=>set(hidden.value===option&&!field.required?'':option)}))
  const set=value=>{hidden.value=value;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===value)));form.dispatchEvent(new Event('input'))}
  pickers.set(field.key,value=>{if(field.options.includes(value))set(value)})
  return el('div',{className:'pick',role:'group','aria-label':field.label},el('span',{textContent:name(field)}),el('div',{},...buttons),hidden)
 }
 const text=field=>{
  const input=el(field.type==='textarea'?'textarea':'input',{name:field.key,required:field.required})
  if(field.type==='textarea')input.rows=3
  else input.type=field.type
  return el('label',{className:field.type==='textarea'?'write wide':'write'},el('span',{textContent:name(field)}),input)
 }
 $('#fields').replaceChildren(...data.fields.map(field=>field.type==='select'?picker(field):text(field)))
 $('#consent+span').textContent=data.consentText
 form.hidden=false
 let key=crypto.randomUUID()
 form.addEventListener('input',()=>{key=crypto.randomUUID();result.textContent=''})
 form.addEventListener('submit',async event=>{
  event.preventDefault()
  const values=Object.fromEntries(new FormData(form))
  const missing=data.fields.find(field=>field.type==='select'&&field.required&&!values[field.key])
  if(missing){result.textContent=`'${missing.label}'에서 하나를 골라 주세요.`;return}
  const button=$('button[type=submit]',form)
  button.disabled=true
  result.textContent='보내는 중입니다.'
  try{
   const res=await fetch('/api/cms/v1/forms/consultation/submissions',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({version:data.version,consent:$('#consent').checked,values})})
   if(!res.ok||!(await res.json()).ok)throw Error('submit '+res.status)
   form.reset()
   $$('.pick input',form).forEach(input=>{input.value=''})
   $$('.pick button',form).forEach(b=>b.setAttribute('aria-pressed','false'))
   key=crypto.randomUUID()
   result.textContent=form.dataset.done
  }catch(error){
   console.error(error)
   result.textContent='접수됐는지 확인하지 못했습니다. 내용을 확인하고 다시 보내 주세요.'
  }finally{button.disabled=false}
 })
 return (field,value)=>pickers.get(field)?.(value)
})()

// ── 밀착 인화지 ──
const sheet=$('#sheet'),frames=$$('li',sheet),shots=(site.boards.shots||[]).filter((_,i)=>frames[i])
const kinds=[...new Set(frames.map(f=>f.dataset.kind).filter(Boolean))]
// 고른 종류의 사진에 빨간 색연필로 테두리를 그린다.
const scrawl=seed=>{const r=n=>((Math.sin(seed*12.9+n*78.2)*43758.5)%1)*2.6;return `<svg viewBox="0 0 150 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M${8+r(1)} ${5+r(2)} C50 ${2+r(3)} 100 ${7+r(4)} ${145+r(5)} ${4+r(6)} C${143+r(7)} 40 ${148+r(8)} 70 ${144+r(9)} ${96+r(10)} C100 ${93+r(11)} 50 ${98+r(12)} ${5+r(13)} ${95+r(14)} C${8+r(15)} 60 ${3+r(16)} 30 ${7+r(17)} ${1+r(18)} L${20+r(19)} ${8+r(20)}"/></svg>`}
frames.forEach((f,i)=>f.insertAdjacentHTML('beforeend',scrawl(i+1)))
function mark(kind){frames.forEach(f=>f.classList.toggle('picked',f.dataset.kind===kind));$$('button',$('#kinds')).forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===kind)))}
$('#kinds').append(...kinds.map(kind=>el('button',{type:'button',textContent:kind,'aria-pressed':'false',onclick:e=>mark(e.target.getAttribute('aria-pressed')==='true'?'':kind)})))
mark(kinds.includes('가족')?'가족':kinds[0])

// 확대경
const loupe=$('#loupe'),ZOOM=2.3
if(matchMedia('(hover:hover)').matches){
 const box=sheet.parentElement
 sheet.addEventListener('pointermove',e=>{
  const image=e.target.closest('button')?.querySelector('img')
  const b=box.getBoundingClientRect();loupe.hidden=false
  loupe.style.transform=`translate(${e.clientX-b.left}px,${e.clientY-b.top}px) translate(-50%,-50%)`
  if(!image){loupe.style.backgroundImage='none';return}
  const r=image.getBoundingClientRect(),size=loupe.offsetWidth,k=Math.max(r.width/image.naturalWidth,r.height/image.naturalHeight)*ZOOM,w=image.naturalWidth*k,h=image.naturalHeight*k
  const x=(e.clientX-r.left-r.width/2)*ZOOM+w/2,y=(e.clientY-r.top-r.height/2)*ZOOM+h/2
  loupe.style.backgroundImage=`url("${image.currentSrc||image.src}")`;loupe.style.backgroundSize=`${w}px ${h}px`;loupe.style.backgroundPosition=`${size/2-x}px ${size/2-y}px`
 })
 sheet.addEventListener('pointerleave',()=>{loupe.hidden=true})
}

// 크게 보기
const dialog=$('#view');let shown=0
function show(i){
 shown=(i+shots.length)%shots.length
 const shot=shots[shown],image=$('img',frames[shown]),big=$('img',dialog)
 big.src=image.src;big.alt=image.alt;$('h3',dialog).textContent=shot.title;$('p',dialog).textContent=shot.excerpt;$('span',dialog).textContent=[shot.fields.kind,shot.fields.year].filter(Boolean).join(', ')
}
$$('[data-shot]',sheet).forEach(b=>b.addEventListener('click',()=>{show(Number(b.dataset.shot));dialog.showModal()}))
$('#prev').onclick=()=>show(shown-1);$('#next').onclick=()=>show(shown+1);$('#shut').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(shown-1);if(e.key==='ArrowRight')show(shown+1)})

// 암실에서 내려오면 형광등이 깜빡이며 켜진다.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
 const room=$('#shots');room.classList.add('dark')
 const seen=new IntersectionObserver(([e])=>{if(e.isIntersecting){seen.disconnect();room.classList.replace('dark','flick')}},{threshold:.18});seen.observe(room)
}
