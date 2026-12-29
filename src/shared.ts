export const PHOTO_LIMIT=120_000;
export const MAX_STORAGE=800_000_000;
export const statuses=['pending','approved','rejected'] as const;
export type Status=typeof statuses[number];
export type SiteSettings={admissionOpen:boolean;announcement:string;headline:string;description:string;teacherBio:string;startDate:string;fee:string;contact:string};
export const defaults:SiteSettings={admissionOpen:true,announcement:'',headline:'',description:'',teacherBio:'',startDate:'',fee:'',contact:''};
export const idPattern=/^[a-f0-9-]{36}$/i;
export const normalizePhone=(s:string)=>s.replace(/[ ()-]/g,'');
export const validPhone=(s:string)=>/^\+[1-9]\d{7,14}$/.test(s)&&(!s.startsWith('+91')||/^\+91[6-9]\d{9}$/.test(s));
export function validatedSettings(input:Record<string,unknown>):SiteSettings{
 const out={...defaults};
 if(typeof input.admissionOpen!=='boolean')throw Error('Invalid admission setting');
 out.admissionOpen=input.admissionOpen;
 for(const k of ['announcement','headline','description','teacherBio','startDate','fee','contact'] as const){
  const v=input[k];if(typeof v!=='string'||v.length>1000)throw Error('Invalid '+k);
  out[k]=v.trim();
 }
 if(out.fee&&!/^\d{1,7}$/.test(out.fee))throw Error('Fee must be a number in INR');
 if(out.contact&&!validPhone(normalizePhone(out.contact)))throw Error('Use a WhatsApp phone number with country code');
 out.contact=normalizePhone(out.contact);
 return out;
}
export function csvCell(v:unknown){const s=String(v??'');return '"'+(/^[\s]*[=+\-@\t\r]/.test(s)?"'"+s:s).replaceAll('"','""')+'"'}
