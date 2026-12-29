const tr=s=>t(...s.split('|'))
const reg='Admission form|داخلہ فارم|दाख़िला फ़ॉर्म'
const priceNow=()=>Date.now()<expiry?'₹1,035':'₹2,500'
const draft={}
const fields=[
['student','Student’s full name|طالب علم کا پورا نام|विद्यार्थी का पूरा नाम'],
['age','Age group|عمر|उम्र',['Under 18|۱۸ سال سے کم|18 से कम','18 or older|۱۸ سال یا زیادہ|18 या ज़्यादा']],
['guardian','Parent or guardian’s name|والدین یا سرپرست کا نام|माता-पिता या अभिभावक का नाम'],
['mobile','WhatsApp with country code|ملکی کوڈ کے ساتھ واٹس ایپ نمبر|देश के कोड सहित व्हाट्सऐप नंबर'],
['city','City|شہر|शहर'],
['education','Class or year of study|جماعت یا تعلیمی سال|क्लास या कॉलेज का साल'],
['language','Preferred language|پسندیدہ زبان|पसंदीदा भाषा',['Urdu|اردو|उर्दू','Hindi|ہندی|हिन्दी','English|انگریزی|अंग्रेज़ी']],
['batch','Preferred batch (IST)|پسندیدہ وقت (بھارت)|पसंदीदा समय (भारत)',['Afternoon|دوپہر|दोपहर','Night|رات|रात','Either|کوئی بھی|कोई भी']]
]
const guardianText='I am the parent or guardian and approve this application. The WhatsApp number is mine.|میں والد یا سرپرست ہوں اور اس درخواست کی اجازت دیتا ہوں۔ درج نمبر میرا ہے۔|मैं अभिभावक हूँ और इस आवेदन की अनुमति देता/देती हूँ। दिया गया नंबर मेरा है।'
const consent='I agree to share these details with Al Misbah on WhatsApp for admission.|میں داخلے کے لیے یہ معلومات واٹس ایپ پر المصباح سے شیئر کرنے پر متفق ہوں۔|मैं दाख़िले के लिए ये जानकारी अल मिस्बाह को व्हाट्सऐप पर भेजने के लिए सहमत हूँ।'
const notice='For students under 18, a guardian must complete the application using their own number. When online registration is available, your details and photo are stored securely for admission review. Otherwise the form opens a WhatsApp draft.|۱۸ سال سے کم عمر طلبہ کا فارم سرپرست اپنے نمبر سے بھریں۔ آن لائن داخلہ دستیاب ہونے پر معلومات اور تصویر داخلے کے لیے محفوظ کی جاتی ہیں، ورنہ فارم واٹس ایپ پر کھلتا ہے۔|18 साल से कम उम्र के लिए अभिभावक अपने नंबर से फ़ॉर्म भरें। ऑनलाइन आवेदन उपलब्ध होने पर जानकारी और फोटो सुरक्षित रखी जाती हैं, अन्यथा WhatsApp ड्राफ़्ट खुलता है।'
function admissionPanel(){
return `<section class="wrap admission" id="admission"><div class="center"><div class="tag">Al Misbah</div><h2>${tr(reg)}</h2><p>${t('30-Day Islamic Foundation Course','۳۰ روزہ اسلامی فاؤنڈیشن کورس')}</p></div>
<div class="ad-grid"><div class="paper"><form id="apply" autocomplete="off"><p>${tr(notice)}</p>
<div class="inputs">${fields.map(([id,label,opts])=>`<label ${id==='guardian'?'hidden':''}>${tr(label)}${opts?`<select id="${id}" required><option value="">${tr('Select|انتخاب کریں|चुनें')}</option>${opts.map((o,i)=>`<option value="${i}">${tr(o)}</option>`).join('')}</select>`:`<input id="${id}" dir="auto" maxlength="60" ${id==='mobile'?'type="tel" placeholder="+91 98765 43210"':'pattern=".*\\S.*"'} ${id==='guardian'?'disabled':''} required>`}</label>`).join('')}</div>
<label class="agree" hidden><input id="permission" type="checkbox" required disabled>${tr(guardianText)}</label>
<label class="agree"><input id="agree" type="checkbox" required>${tr(consent)}</label>
<button type="submit" class="btn">${tr('Review application|درخواست دیکھیں|आवेदन जाँचें')}</button></form>
<div hidden id="review" tabindex="-1"><h3>${tr('Review your details|تفصیلات چیک کریں|अपनी जानकारी जाँचें')}</h3><div id="draftText"></div><p>${tr('Tap below, then press Send in WhatsApp. The organiser will reply with payment instructions.|نیچے بٹن دبائیں، پھر واٹس ایپ میں پیغام بھیج دیں۔ منتظم جواب میں ادائیگی کی تفصیل بھیجیں گے۔|नीचे बटन दबाएँ, फिर व्हाट्सऐप में मैसेज भेजें। आयोजक जवाब में पेमेंट की जानकारी भेजेंगे।')}</p><div class="row"><button id="edit" class="under">${tr('Edit|ترمیم|बदलें')}</button><a class="btn" id="send" target="_blank" rel="noopener noreferrer">${wa}${tr('Continue to WhatsApp|واٹس ایپ پر جائیں|व्हाट्सऐप पर जाएँ')}</a></div><button class="under" id="clearForm">${tr('Clear details|معلومات مٹائیں|जानकारी हटाएँ')}</button></div></div>
</div></section>`
}
function bindApplication(){
 const el=id=>document.getElementById(id),form=el('apply'),review=el('review')
 function update(){
 const minor=el('age').value==='0'
 for(const id of ['guardian','permission']){
 const node=el(id);node.disabled=!minor;node.parentElement.hidden=!minor
 if(!minor){node.value='';node.checked=false;delete draft[id]}
 }
 const phone=el('mobile'),n=phone.value.replace(/[ ()-]/g,'')
 phone.setCustomValidity(/^\+[1-9]\d{7,14}$/.test(n)&&(!n.startsWith('+91')||/^\+91[6-9]\d{9}$/.test(n))?'':tr('Include country code, e.g. +91 9876543210|ملکی کوڈ شامل کریں، مثال +91 9876543210|देश का कोड डालें, जैसे +91 9876543210'))
 }
 for(const node of form.elements){if(!node.id)continue
 if(node.type==='checkbox')node.checked=!!draft[node.id];else node.value=draft[node.id]??''
 node.oninput=()=>{draft[node.id]=node.type==='checkbox'?node.checked:node.value;update()}
 }
 update()
 const rows=()=>fields.filter(([id])=>!el(id).disabled).map(([id,label,opts])=>[tr(label),opts?tr(opts[el(id).value]):el(id).value.trim()]).concat(el('permission').checked?[[tr('Guardian consent|سرپرست کی اجازت|अभिभावक की सहमति'),tr('Yes|ہاں|हाँ')]]:[])
 form.onsubmit=e=>{e.preventDefault();update();if(!form.reportValidity())return
 const message=['Al Misbah • 30-Day Islamic Foundation Course',tr(reg),'',...rows().map(row=>row.join(' — ')),'',tr('Please confirm my batch, fee and payment details.|براہ کرم میرے بیچ اور فیس کی تصدیق کرکے ادائیگی کی تفصیل بھیج دیں۔|कृपया मेरे बैच और फ़ीस की पुष्टि करके पेमेंट की जानकारी भेजें।')].join('\n')
 el('draftText').textContent=message
 el('send').href='https://wa.me/916307133237?text='+encodeURIComponent(message)
 form.hidden=true;review.hidden=false;review.focus()
 }
 el('edit').onclick=()=>{el('send').removeAttribute('href');el('draftText').textContent='';review.hidden=true;form.hidden=false;el('student').focus()}
 el('clearForm').onclick=()=>{form.reset();Object.keys(draft).forEach(k=>delete draft[k]);update();el('edit').click()}

}
function learning(topics){
return `<section class="wrap learn"><div class="center"><h2>${tr('Why Al Misbah?|المصباح کیوں؟|अल मिस्बाह क्यों?')}</h2></div>
<div class="reasons">${[
['Study with a Mufti|مفتی سے پڑھیے|मुफ़्ती से सीखें','15 years of study at Al Jamiatul Ashrafia|جامعہ اشرفیہ میں ۱۵ سال کی تعلیم|जामिया अशरफ़िया में 15 साल की तालीम'],
['Practise daily worship|عبادت کی عملی مشق|इबादत की मश्क़','Follow demonstrations of wudu and salah.|وضو اور نماز عملی طور پر سمجھیں۔|वुज़ू और नमाज़ करके समझें।'],
['Ask questions daily|روزانہ سوالات|रोज़ सवाल पूछें','Bring questions from school, home or online life.|اسکول، گھر اور آن لائن زندگی کے مسائل پوچھیں۔|स्कूल, घर और ऑनलाइन ज़िंदगी के सवाल पूछें।']
].map(([x,y])=>`<div><h3>${tr(x)}</h3><p>${tr(y)}</p></div>`).join('')}</div>
<div class="sample"><img src="2.webp" alt="" loading="lazy"><div><div class="tag">${tr('Sample lesson|نمونہ سبق|नमूना सबक़')}</div><h3>${t(topics[2][2],topics[2][3])}</h3><button class="under" data-topic="2" aria-haspopup="dialog">${tr('Read the lesson|سبق پڑھیں|सबक़ पढ़ें')}</button></div></div></section>`
}
function dailyQuestions(){
 return tr('Every class includes time for your questions. You can ask about any Islamic topic, even if it falls outside the day’s lesson. The teacher will answer your questions, checking sources first when needed.|ہر کلاس میں آپ کے سوالات کے لیے وقت رکھا گیا ہے۔ آپ کسی بھی اسلامی موضوع پر سوال پوچھ سکتے ہیں، چاہے اس کا تعلق آج کے سبق سے نہ ہو۔ استاد آپ کے سوالات کے جواب دیں گے۔ جہاں تحقیق کی ضرورت ہو گی، وہاں پہلے حوالوں کی جانچ کی جائے گی۔|हर क्लास में आपके सवालों के लिए वक़्त रखा गया है। आप किसी भी इस्लामी विषय पर सवाल पूछ सकते हैं, भले ही उसका ताल्लुक़ आज के सबक़ से न हो। उस्ताद आपके सवालों के जवाब देंगे। जहाँ तहक़ीक़ की ज़रूरत होगी, वहाँ पहले हवाले जाँचे जाएँगे।')
}
function roadmap(topics){
return `<section class="wrap plan" id="roadmap"><h2>${tr('30-day learning plan|۳۰ دن کا تعلیمی منصوبہ|30 दिन का प्लान')}</h2><p>${tr('Suggested schedule. The teacher will confirm the order in class.|مجوزہ ترتیب۔ حتمی ترتیب استاد کلاس میں بتائیں گے۔|यह प्रस्तावित क्रम है। उस्ताद क्लास में इसकी पुष्टि करेंगे।')}</p><div class="daily-qa"><h3>${tr('Daily Q&A throughout the 30 days|تمام ۳۰ دن روزانہ سوال و جواب|पूरे 30 दिन रोज़ सवाल-जवाब')}</h3><p>${dailyQuestions()}</p></div><ol>${[0,1,2,6,3,4,-1].map((n,j)=>`<li><b>${tr('Days|دن|दिन')} <bdi dir="ltr">${['1–5','6–10','11–15','16–19','20–23','24–27','28–30'][j]}</bdi></b>${n<0?tr('Revision and Q&A|دہرائی اور سوال و جواب|दोहराई और सवाल-जवाब'):`<button class="under" data-topic="${n}">${t(topics[n][0],topics[n][1])}</button>`}</li>`).join('')}</ol></section>`
}
function family(){
return [
['How do I enrol?|داخلہ کیسے لوں؟|दाख़िला कैसे लें?', 'Complete the form and send it on WhatsApp. Confirm the batch and total fee before paying. Send the payment reference and wait for admission confirmation and Zoom details.|فارم بھر کر واٹس ایپ پر بھیجیں۔ ادائیگی سے پہلے بیچ اور فیس طے کریں۔ ٹرانزیکشن نمبر بھیج کر داخلے کی تصدیق اور زوم کی تفصیل کا انتظار کریں۔|फ़ॉर्म भरकर व्हाट्सऐप पर भेजें। पहले बैच और फ़ीस तय करें। पेमेंट के बाद ट्रांज़ैक्शन नंबर भेजें और दाख़िले की पुष्टि और ज़ूम लिंक का इंतज़ार करें।'],
['What if I miss a class or need a refund?|کلاس چھوٹ جائے یا فیس واپسی درکار ہو تو؟|क्लास छूट जाए या रिफ़ंड चाहिए तो?', 'Before paying, ask the organiser on WhatsApp about cancellations, refunds, recordings and make-up lessons. These are not guaranteed by this page.|ادائیگی سے پہلے منسوخی، رقم کی واپسی، ریکارڈنگ اور متبادل کلاس کے بارے میں واٹس ایپ پر پوچھیں۔ یہاں ان کی ضمانت نہیں دی گئی۔|पेमेंट से पहले रद्द करने, रिफ़ंड, रिकॉर्डिंग और छूटी क्लास के बारे में व्हाट्सऐप पर पूछें। इनकी गारंटी नहीं है।'],
['How can we protect student privacy?|طلبہ کی رازداری کیسے برقرار رکھیں؟|बच्चों की गोपनीयता कैसे रखें?', 'Parents should handle admission for minors. Keep personal details out of the group. Ask privately how to raise a sensitive question. Do not record or share classmates’ images or messages without permission.|نابالغ طلبہ کا داخلہ سرپرست کریں۔ گروپ میں ذاتی باتیں نہ بتائیں۔ حساس سوال کا طریقہ نجی طور پر پوچھیں۔ اجازت کے بغیر ریکارڈنگ، تصاویر یا پیغامات شیئر نہ کریں۔|नाबालिगों का दाख़िला अभिभावक करें। ग्रुप में निजी बातें न बताएँ। संवेदनशील सवाल पूछने का तरीक़ा निजी तौर पर पूछें। बिना इजाज़त रिकॉर्डिंग, फ़ोटो या संदेश साझा न करें।']
].map(([q,a])=>`<details><summary>${tr(q)}</summary><p>${tr(a)}</p></details>`).join('')
}
