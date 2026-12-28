import type {BoardItem,SiteData} from './data.ts'
import {ASSETS} from './generated.ts'

export const esc=(value:string)=>String(value||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const lines=(value='')=>value.split('\n').map(line=>line.trim()).filter(Boolean)
// 대표 이미지를 올리지 않은 글에는 함께 들어 있는 사진을 쓴다.
const photo=(item:BoardItem|undefined)=>{
 if(item?.image)return item.image
 const path=`/shot-${item?.slug.match(/\d+$/)?.[0]}.webp`
 return ASSETS[path]?`${path}?v=${ASSETS[path].version}`:''
}
const img=(item:BoardItem|undefined,alt='')=>{const src=photo(item);return src?`<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`:''}

export function view({boards,form}:SiteData){
 const info=boards.info?.[0],f=info?.fields??{},name=info?.title||'사진관',phone=f.phone||''
 const shots=(boards.shots??[]).filter(s=>photo(s)),alt=(s:BoardItem)=>s.imageAlt||s.title
 const stories=[11,5,6,9,13,14].map(i=>shots[i]).filter(Boolean)
 const byKind=(title:string,i:number)=>shots.filter(s=>s.fields.kind&&title.startsWith(s.fields.kind.slice(0,2)))[0]||shots.find(s=>/공연|행사/.test(title)&&s.fields.kind==='무대')||shots[i]
 const slots:Record<string,string>={
  name:esc(name),phone:esc(phone),tel:esc(phone.replace(/[^\d+]/g,'')),address:esc(f.address),hours:esc(f.hours),business:esc(f.business),
  notice:esc(form?.description||''),tips:lines(f.notice).map(l=>`<li>${esc(l)}</li>`).join(''),
  prints:shots.slice(0,5).map((s,i)=>`<span class="tag t${i}" data-src="${esc(photo(s))}">${esc(s.title)}</span>`).join(''),
  shots:shots.map((s,i)=>`<li data-kind="${esc(s.fields.kind)}"><button type="button" data-shot="${i}" aria-label="${esc(s.title)} 크게 보기">${img(s,alt(s))}<i>${i+1}</i><i>${esc(s.title)}</i></button></li>`).join(''),
  stories:stories.map((s,i)=>`<figure class="s${i}">${img(s,alt(s))}<figcaption><b>${esc(s.title)}</b>${esc(s.excerpt)}</figcaption></figure>`).join(''),
  services:(boards.services??[]).map((s,i)=>`<li>${img(byKind(s.title,i))}<div><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p></div><span>${esc(s.fields.time)}</span><span>보정본 ${esc(s.fields.count)}</span><b>${esc(s.fields.price)}</b></li>`).join(''),
  strip:esc(photo(shots[1]||shots[0])),
  steps:(boards.steps??[]).map((s,i)=>`<li style="--i:${i}"><i></i><h3>${esc(s.title)}</h3><p>${esc(s.excerpt)}</p></li>`).join(''),
  faq:(boards.faq??[]).map(q=>`<div><dt>${esc(q.title)}</dt><dd>${esc(q.excerpt)}</dd></div>`).join(''),
 }
 const schema={'@type':'LocalBusiness',name,telephone:phone,address:f.address||'',makesOffer:(boards.services??[]).map(s=>({'@type':'Offer',itemOffered:{'@type':'Service',name:s.title,description:s.excerpt}}))}
 return {slots,schema}
}
