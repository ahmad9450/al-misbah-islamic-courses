// Direct admission only. No personal data is transmitted to WhatsApp.
import type {SiteSettings} from './shared';
import {compress} from './photo';
type Config=SiteSettings&{ready:boolean};
let emailDraft='';let config:Config|undefined,photo:Blob|undefined,photoUrl='',revision=0,submitting=false,registrationId='';
const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s);
const locale=(en:string,hi:string,ur:string)=>document.documentElement.lang==='hi'?hi:document.documentElement.lang==='ur'?ur:en;
const el=(tag:string,cls='',txt='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=txt;return x};

function applySettings(){
 if(!config)return;const c=config;
 const hero=$<HTMLImageElement>('.campus>img');if(c.ready&&hero&&!hero.dataset.custom){hero.dataset.custom='1';const image=new Image();image.onload=()=>{hero.src=image.src};image.src='/api/hero-image';}
 function set(sel:string,value:string){const n=$(sel);if(n&&value&&n.textContent!==value)n.textContent=value}
 set('.hero h1',c.headline);set('.hero .lead',c.description);set('#zoom .tag + b',c.startDate);
 if(c.teacherBio){let n=$('#admin-teacher-bio');if(!n){n=el('small');n.id='admin-teacher-bio';$('.mentor .bio')?.before(n)}n.textContent=c.teacherBio}
 if(c.announcement&&!$('#admin-announcement')){const n=el('div','site-announcement',c.announcement);n.id='admin-announcement';$('main')?.prepend(n)}
 if(c.fee){set('.hero-price strong','₹'+Number(c.fee).toLocaleString('en-IN'));const bill=$('.bill');if(bill&&!bill.dataset.customFee){bill.dataset.customFee='1';bill.replaceChildren(el('h3','',locale('Course fee','कोर्स फीस','کورس فیس')),el('strong','custom-fee','₹'+Number(c.fee).toLocaleString('en-IN')));const link=document.createElement('a');link.href='#admission';link.className='btn';link.textContent=locale('Apply now','आवेदन करें','درخواست دیں');bill.append(link)}}
 if(c.contact){document.querySelectorAll<HTMLAnchorElement>('a[href*="wa.me/916307133237"]').forEach(a=>{a.href=a.href.replace('916307133237',c.contact.replace('+',''))});document.querySelectorAll('bdi').forEach(n=>{if(n.textContent?.includes('6307133237'))n.textContent=c.contact})}
}
let configLoaded=false;
function updateState(){
 const form=$<HTMLFormElement>('#apply'),submit=$<HTMLButtonElement>('#submitAdmission'),result=$('#applicationStatus');
 if(!form||!submit||!result)return;
 if(registrationId){form.hidden=true;const review=$('#review')!;review.hidden=false;$('#draftText')!.textContent=locale('Admission pending review. Keep your application ID: ','आवेदन समीक्षा में है। अपनी आवेदन ID सुरक्षित रखें: ','داخلہ زیرِ جائزہ ہے۔ اپنی درخواست کی آئی ڈی محفوظ رکھیں: ')+registrationId;return}
 submit.disabled=!config?.ready||!config.admissionOpen||submitting;
 if(submitting)result.textContent=locale('Saving your application…','आवेदन सेव हो रहा है…','درخواست محفوظ ہو رہی ہے…');
 else if(!configLoaded)result.textContent=locale('Checking admission service…','आवेदन सेवा की जाँच हो रही है…','داخلہ سروس چیک ہو رہی ہے…');
 else if(!config?.ready)result.textContent=locale('Online admission is unavailable. Please retry later.','ऑनलाइन आवेदन अभी उपलब्ध नहीं है। फिर कोशिश करें।','آن لائن داخلہ دستیاب نہیں۔ بعد میں کوشش کریں۔');
 else if(!config.admissionOpen)result.textContent=locale('Admissions are currently closed.','अभी प्रवेश बंद हैं।','داخلے فی الحال بند ہیں۔');
 else result.textContent='';
 const retry=$<HTMLButtonElement>('#retryAdmission');if(retry)retry.hidden=!!config?.ready||!configLoaded;
}
function enhance(){
 applySettings();const form=$<HTMLFormElement>('#apply');if(!form)return;
 if(form.dataset.enhanced){return}
 form.dataset.enhanced='1';
 const inputs=form.querySelector('.inputs')!;
 const email=document.createElement('input');email.type='email';email.maxLength=150;email.id='email';email.autocomplete='email';email.value=emailDraft;email.oninput=()=>{emailDraft=email.value};const emailLabel=el('label','',locale('Email (optional)','ईमेल (वैकल्पिक)','ای میل (اختیاری)'));emailLabel.append(email);inputs.append(emailLabel);
 const photoLabel=el('label','photo-picker',locale('Profile photo (required)','प्रोफाइल फोटो (ज़रूरी)','پروفائل تصویر (ضروری)'));
 const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.id='profilePhoto';const preview=document.createElement('img');preview.className='photo-preview';preview.alt='Profile photo preview';preview.hidden=!photoUrl;if(photoUrl)preview.src=photoUrl;
 const status=el('small','photo-status',photo?locale('Photo ready','फोटो तैयार','تصویر تیار'):locale('JPG, PNG or WebP. Automatically compressed.','JPG, PNG या WebP। फोटो अपने आप छोटी होगी।','JPG، PNG یا WebP۔ تصویر خود چھوٹی ہوگی۔'));photoLabel.append(input,preview,status);inputs.append(photoLabel);
 input.onchange=async()=>{const wave=++revision;photo=undefined;if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl='';preview.hidden=true;status.textContent='Processing…';try{if(!input.files?.[0])throw Error('Choose a photo');const result=await compress(input.files[0]);if(wave!==revision)return;photo=result;photoUrl=URL.createObjectURL(photo);const current=$<HTMLImageElement>('.photo-preview');if(current){current.src=photoUrl;current.hidden=false}const currentStatus=$('.photo-status');if(currentStatus)currentStatus.textContent='Ready · '+Math.ceil(photo.size/1024)+' KB'}catch(e){if(wave!==revision)return;status.textContent=(e as Error).message;input.value=''}};
 const retry=el('button','under',locale('Retry connection','दोबारा कोशिश करें','دوبارہ کوشش کریں')) as HTMLButtonElement;retry.type='button';retry.id='retryAdmission';retry.onclick=()=>void refresh();form.append(retry);
 form.onsubmit=async e=>{e.preventDefault();if(submitting||registrationId||!config?.ready||!config.admissionOpen||!form.reportValidity())return;
 if(!photo){status.textContent=locale('Please choose a profile photo first.','पहले प्रोफाइल फोटो चुनें।','پہلے پروفائل تصویر منتخب کریں۔');input.focus();return}
 submitting=true;updateState();
 try{
  const f=new FormData();for(const id of ['student','age','guardian','mobile','city','education','language','batch','email','permission','agree']){const n=$<HTMLInputElement|HTMLSelectElement>('#'+id);if(!n||n.disabled)continue;let value=n.value;if(id==='age')value=['Under 18','18 or older'][Number(value)];if(id==='language')value=['Urdu','Hindi','English'][Number(value)];if(id==='batch')value=['Afternoon','Night','Either'][Number(value)];if(n instanceof HTMLInputElement&&n.type==='checkbox')value=String(n.checked);f.set(id,value)}
  f.set('photo',photo,'profile.jpg');const r=await fetch('/api/register',{method:'POST',body:f});const result=await r.json();if(r.status!==201||typeof result.id!=='string')throw Error(result.error||'Submission failed. Please retry.');registrationId=result.id;photo=undefined;if(photoUrl)URL.revokeObjectURL(photoUrl);photoUrl='';updateState();$('#review')?.focus();
 }catch(e){submitting=false;updateState();const target=$('#applicationStatus');if(target)target.textContent=(e as Error).message}finally{submitting=false;const button=$<HTMLButtonElement>('#submitAdmission');if(button)button.disabled=!config?.ready||!config.admissionOpen}
 };
 updateState();
}
async function refresh(){
 configLoaded=false;updateState();
 try{const r=await fetch('/api/settings',{cache:'no-store'});if(!r.ok)throw Error('Unavailable');config=await r.json() as Config;}catch{config=undefined}finally{configLoaded=true;enhance();applySettings();updateState()}
}
const style=document.createElement('style');style.textContent='.photo-picker{grid-column:1/-1}.photo-preview{display:block;width:110px;height:110px;object-fit:cover;border-radius:12px;margin:10px 0}.photo-status{color:var(--sub)}.site-announcement{text-align:center;padding:12px;background:#f2d59b;color:#173d2e}.custom-fee{display:block;font-size:36px;margin:16px 0}.admission-result{white-space:pre-wrap}';document.head.append(style);
enhance();void refresh();
const root=$('#app');if(root)new MutationObserver(()=>enhance()).observe(root,{childList:true});
