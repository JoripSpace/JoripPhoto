// 홈페이지에 쓰는 게시판 글과 신청 양식을 한 번에 읽는다.
import {imageUrl,type PageClient} from '../cms/extensions/page-client.ts'

export type BoardItem={slug:string;title:string;excerpt:string;image:string;imageAlt:string;fields:Record<string,string>}
export type FormField={key:string;label:string;type:string;required:boolean;options?:string[]}
export type SiteForm={version:number;title:string;description:string;consentText:string;state:string;fields:FormField[]}
export type SiteData={boards:Record<string,BoardItem[]>;form:SiteForm|null}

const BOARD_SLUGS=['info','shots','services','steps','faq'] as const

export async function loadSiteData(cms:PageClient):Promise<SiteData>{
 const {boards,form}=await cms({boards:Object.fromEntries(BOARD_SLUGS.map(slug=>[slug,24])),form:'consultation'})
 return {
  boards:Object.fromEntries(BOARD_SLUGS.map(slug=>[slug,(boards[slug]||[]).map(post=>({
   slug:post.slug,title:post.title,excerpt:post.excerpt,image:imageUrl(post.imageKey),imageAlt:post.imageAlt,fields:post.fields,
  }))])),
  form:form&&{version:form.version,title:form.title,description:form.description||'',consentText:form.consentText||'',state:form.state,fields:form.fields},
 }
}
