import {SUCCESS_STORAGE} from './shared';
type Confirmation={id:string;fee:number;savings:number;batch:string;contact:string;lang:string;dark:boolean};
let data:Confirmation|undefined;
try{const value=JSON.parse(sessionStorage.getItem(SUCCESS_STORAGE)||'null');if(value&&typeof value.id==='string'&&typeof value.fee==='number'&&Number.isFinite(value.fee)&&value.fee>=0&&Number.isFinite(value.savings)&&value.savings>=0&&typeof value.batch==='string')data=value}catch{}
const receipt=document.querySelector<HTMLElement>('#receipt')!,missing=document.querySelector<HTMLElement>('#missing')!;
if(!data){missing.hidden=false}else{
 const {id,fee,savings,batch,contact,lang,dark}=data;
 document.documentElement.lang=['en','hi','ur'].includes(lang)?lang:'en';document.documentElement.dir=lang==='ur'?'rtl':'ltr';document.documentElement.classList.toggle('dark',!!dark);
 const t=(en:string,hi:string,ur:string)=>lang==='hi'?hi:lang==='ur'?ur:en;
 const currency=(n:number)=>'₹'+n.toLocaleString('en-IN');
 const batchLabel=batch==='Both'?t('Both sessions','दोनों सेशन','دونوں کلاسیں'):batch==='Night'?t('Night','रात','رات'):t('Afternoon','दोपहर','دوپہر');
 const el=(tag:string,cls:string,txt='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const confetti=el('div','confetti');confetti.setAttribute('aria-hidden','true');for(let i=0;i<30;i++){const p=el('i','');p.style.setProperty('--x',((i*37)%100)+'%');p.style.setProperty('--c',['#d7ac5b','#2c9666','#f4db80','#72c5a2'][i%4]);p.style.setProperty('--d',(i%7)*70+'ms');confetti.append(p)}
 receipt.append(confetti,el('div','check','✓'),el('h1','',t('Congratulations! 🎉','मुबारक हो! 🎉','مبارک ہو! 🎉')),el('p','',t('Your application has been received successfully.','आपका आवेदन सफलतापूर्वक प्राप्त हो गया है।','آپ کی درخواست کامیابی سے موصول ہو گئی ہے۔')));
 if(savings>0){const box=el('div','saving');box.append(el('span','',t('You saved','आपने बचाए','آپ کی بچت')),el('strong','',currency(savings)));receipt.append(box)}
 const details=el('div','details');const row=(label:string,value:string,cls='')=>{const r=el('div','');r.append(el('span','',label),el('strong',cls,value));return r};
 const idRow=row(t('Student ID','स्टूडेंट ID','طالب علم آئی ڈی'),id,'reference');const copy=el('button','copy',t('Copy','कॉपी','کاپی')) as HTMLButtonElement;copy.type='button';copy.onclick=async()=>{try{await navigator.clipboard.writeText(id);copy.textContent=t('Copied!','कॉपी हुआ!','کاپی ہو گئی!')}catch{copy.textContent=t('Select ID','ID चुनें','آئی ڈی منتخب کریں')}};idRow.className='id-row';idRow.append(copy);
 details.append(idRow,row(t('Batch','बैच','کلاس'),batchLabel),row(t('Total fee','कुल फीस','کل فیس'),currency(fee)),row(t('Payment','पेमेंट','ادائیگی'),t('Pending','बाकी है','باقی ہے'),'pending'));receipt.append(details);
 receipt.append(el('p','',t('Contact Al Misbah on WhatsApp for verified payment details. Admission will be confirmed after payment verification.','सही पेमेंट जानकारी के लिए WhatsApp करें। पेमेंट की पुष्टि के बाद दाख़िला कन्फर्म होगा।','تصدیق شدہ ادائیگی کی تفصیل کے لیے واٹس ایپ کریں۔ ادائیگی کی تصدیق کے بعد داخلہ ہوگا۔')));
 const pay=el('a','primary',t('Continue to WhatsApp payment','WhatsApp पर पेमेंट करें','واٹس ایپ پر ادائیگی')) as HTMLAnchorElement;const number=String(contact||'').replace(/\D/g,'');pay.href='https://wa.me/'+(/^\d{8,15}$/.test(number)?number:'916307133237')+'?text='+encodeURIComponent('Assalamu Alaikum. My Al Misbah student ID is '+id+' | Batch: '+batch+' | Course fee: '+currency(fee)+'. Please share verified payment details.');pay.target='_blank';pay.rel='noopener noreferrer';const back=el('a','back',t('Return to website','वेबसाइट पर लौटें','ویب سائٹ پر واپس جائیں')) as HTMLAnchorElement;back.href='/';receipt.append(pay,back);receipt.hidden=false;setTimeout(()=>confetti.remove(),2600)
}
