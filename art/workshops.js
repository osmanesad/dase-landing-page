/* Calendar preferences and reviewable email drafts. No network or storage writes. */
(() => {
  const config = window.DASE_WORKSHOPS;
  const get = id => document.getElementById(id);
  if (!config || !get('workshops')) return;
  const artists = window.DASE_ART.artists;
  const zone = config.timeZone || 'Europe/Istanbul';
  const words = {
    tr: {
      navWorkshops:'WORKSHOP',calendarNav:'Workshop takvimi',partnerNav:'Bizimle workshop yap',soon:'YAKINDA',
      handmadeTitle:'El emeğiyle gelen bir sürpriz.',handmadeCopy:'Handmade ürünler geliştiren yeni bir sanatçı DASE’ye katılıyor. İsmini ve seçkisini yakında paylaşacağız.',
      workshopsEyebrow:'DASE’DE BİRLİKTE ÜRETELİM',workshopsTitle:'atölyede buluşalım.',workshopsIntro:'Beyza ve İrem’in workshop programı yakında. Sana uyan günü şimdiden paylaşabilirsin.',
      programmeSoon:'Workshop programı yakında',thisMonth:'Bu ay',confirmedLegend:'Duyurulan workshop',requestLegend:'Tercih edilen gün',
      calendarNote:'Takvimde gün seçmek rezervasyon değildir. Gün ve saat DASE ile görüşülerek netleşir.',
      interestTitle:'Sana hangi gün uyar?',interestIntro:'Katılmak istediğin sanatçıyı ve tercih ettiğin günü seç. Talebini e-posta taslağı olarak hazırla.',
      name:'Ad soyad',email:'E-posta',artist:'Sanatçı',chooseArtist:'Sanatçı seç',preferredDate:'Tercih edilen gün',interestNote:'Saat tercihi veya ek not (isteğe bağlı)',
      prepareDraft:'E-posta taslağını hazırla',privacy:'Bilgilerin bu siteye kaydedilmez. Taslak hazırlanır; e-postayı sen inceleyip gönderirsin.',
      reviewTitle:'Göndermeden önce incele.',draftText:'E-posta taslağı',openEmail:'E-posta uygulamanda aç',downloadDraft:'Taslak dosyasını indir',
      partnerEyebrow:'FİKRİNİ DASE’YE GETİR',partnerTitle:'birlikte bir workshop.',partnerIntro:'Bir şeyler üretiyor, öğretiyor veya paylaşmak mı istiyorsun? Kendini ve planını anlat. DASE’de birlikte neler yapabileceğimize bakalım.',
      chooseFromCalendar:'Takvimden bir gün seç',phone:'Telefon (isteğe bağlı)',social:'Sosyal medya / portfolyo (isteğe bağlı)',workshopName:'Workshop başlığı',
      plan:'İçerik ve akış — neler yapmayı planlıyorsun?',experience:'Kendin ve deneyimin (isteğe bağlı)',preferredDateOptional:'Tercih edilen gün (isteğe bağlı)',
      time:'Tercih edilen saat / süre (isteğe bağlı)',participants:'Planlanan kişi sayısı (isteğe bağlı)',budget:'Ücret / bütçe düşüncen (isteğe bağlı)',materials:'Malzeme ve alan ihtiyaçları (isteğe bağlı)',prepareProposal:'Başvuru taslağını hazırla',
      previous:'Önceki ay',next:'Sonraki ay',emptyMonth:'Bu ay için henüz duyurulmuş workshop yok.',selected:'Tercih ettiğin gün: ',noDate:'Takvimden bir gün seçebilir veya tarih alanını kullanabilirsin.',
      announced:'Duyurulan workshop',required:'Lütfen bu alanı doldur.',futureDate:'Bugün veya gelecek bir gün seç.',
      interestSubject:'Workshop gün talebi',partnerSubject:'Workshop işbirliği başvurusu',greeting:'Merhaba DASE,',interestMessage:'Bir workshopa katılmak istiyorum. Tercihlerim:',partnerMessage:'DASE’de workshop düzenlemek için fikrimi paylaşmak istiyorum:',
      notReservation:'Bu e-posta bir talep / ön başvurudur. Tarih, saat, içerik, kapasite ve ücret DASE’nin değerlendirmesi ve karşılıklı onayla netleşir; rezervasyon oluşturmaz.',
      ready:'Taslağın hazır. E-posta uygulamanda inceleyip gönder; bu sayfa e-posta göndermez.',longDraft:'Taslağın hazır. Taslak dosyasını indirip e-posta uygulamanda açarak inceleyebilir ve gönderebilirsin.',
      unavailable:'E-posta adresi şu an kullanılamıyor. DASE ekibiyle iletişime geç.'
    },
    en: {
      navWorkshops:'WORKSHOPS',calendarNav:'Workshop calendar',partnerNav:'Host a workshop with us',soon:'COMING SOON',
      handmadeTitle:'A handmade surprise is on its way.',handmadeCopy:'A new artist making handmade products is joining DASE. We will introduce the maker and collection soon.',
      workshopsEyebrow:'LET’S MAKE SOMETHING AT DASE',workshopsTitle:'meet at the workshop.',workshopsIntro:'Beyza and İrem’s workshop programme is coming soon. Share a day that would suit you.',
      programmeSoon:'Workshop programme coming soon',thisMonth:'This month',confirmedLegend:'Announced workshop',requestLegend:'Preferred day',
      calendarNote:'Choosing a date does not reserve it. DASE confirms the date and time with you.',
      interestTitle:'Which day works for you?',interestIntro:'Choose an artist and your preferred day. Prepare your request as an email draft.',
      name:'Full name',email:'Email',artist:'Artist',chooseArtist:'Choose an artist',preferredDate:'Preferred day',interestNote:'Preferred time or a note (optional)',
      prepareDraft:'Prepare email draft',privacy:'Your details are not saved to this site. A draft is prepared for you to review and send yourself.',
      reviewTitle:'Review before sending.',draftText:'Email draft',openEmail:'Open in your email app',downloadDraft:'Download email draft',
      partnerEyebrow:'BRING YOUR IDEA TO DASE',partnerTitle:'a workshop, together.',partnerIntro:'Do you make, teach or share something? Tell us about yourself and your plan. Let’s explore what we could do together at DASE.',
      chooseFromCalendar:'Choose a day on the calendar',phone:'Phone (optional)',social:'Social media / portfolio (optional)',workshopName:'Workshop title',
      plan:'Content and format — what are you planning?',experience:'About you and your experience (optional)',preferredDateOptional:'Preferred day (optional)',
      time:'Preferred time / duration (optional)',participants:'Planned group size (optional)',budget:'Fee / budget proposal (optional)',materials:'Materials and space requirements (optional)',prepareProposal:'Prepare proposal draft',
      previous:'Previous month',next:'Next month',emptyMonth:'No workshops have been announced for this month yet.',selected:'Your preferred day: ',noDate:'Choose a day on the calendar or use the date field.',
      announced:'Announced workshop',required:'Please fill in this field.',futureDate:'Choose today or a future date.',
      interestSubject:'Workshop date request',partnerSubject:'Workshop collaboration proposal',greeting:'Hello DASE,',interestMessage:'I would like to attend a workshop. My preferences:',partnerMessage:'I would like to propose a workshop at DASE:',
      notReservation:'This email is a request / initial proposal. The date, time, content, capacity and fee require DASE’s review and mutual confirmation; this is not a reservation.',
      ready:'Your draft is ready. Review and send it in your email app; this page does not send email.',longDraft:'Your draft is ready. Download the draft file, open it in your email app, then review and send it.',
      unavailable:'The contact email is currently unavailable. Please contact the DASE team.'
    }
  };
  const lang = () => document.documentElement.lang === 'en' ? 'en' : 'tr';
  const t = key => words[lang()][key];
  const locale = () => lang() === 'en' ? 'en-GB' : 'tr-TR';
  const keyFor = date => date.toISOString().slice(0,10);
  const parseDate = key => {
    if(!/^\d{4}-\d{2}-\d{2}$/.test(key || '')) return null;
    const date = new Date(key+'T12:00:00Z');
    return Number.isFinite(date.getTime()) && keyFor(date) === key ? date : null;
  };
  const today = () => {
    const parts = new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const part = type => parts.find(p=>p.type===type).value;
    return part('year')+'-'+part('month')+'-'+part('day');
  };
  const dateLabel = key => new Intl.DateTimeFormat(locale(),{timeZone:zone,dateStyle:'full'}).format(parseDate(key));
  const localize = value => typeof value === 'string' ? value : value?.[lang()] || value?.tr || value?.en || '';
  const eventList = () => (Array.isArray(config.events) ? config.events : []).filter(event =>
    event && event.status === 'confirmed' && /^[a-z0-9-]+$/.test(event.id || '') && parseDate(event.date) &&
    artists.some(artist=>artist.id===event.artistId) && typeof localize(event.title)==='string' && localize(event.title).trim() &&
    (!event.time || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(event.time)));
  const forms = [get('workshop-interest-form'),get('workshop-partner-form')];
  const drafts = new Map();
  let view = today().slice(0,7), preferred = '', focused = today();
  const node = (tag, className, text) => {const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
  function invalidate(form) {
    drafts.delete(form);
    const review=form.querySelector('.workshop-review');
    review.hidden=true;review.querySelector('[data-draft-text]').value='';
    review.querySelector('[data-draft-mail]').removeAttribute('href');
    review.querySelector('[data-draft-status]').textContent='';
  }
  function selectDate(key) {
    if(key && (!parseDate(key) || key<today())) return false;
    preferred=key;focused=key || today();
    if(key)view=key.slice(0,7);
    for(const form of forms){form.elements.date.value=key;form.elements.date.setCustomValidity('');invalidate(form);}
    renderCalendar();return true;
  }
  function shiftMonth(delta, focusDay) {
    const d=parseDate(view+'-01');d.setUTCMonth(d.getUTCMonth()+delta);
    const next=keyFor(d).slice(0,7);
    if(next<today().slice(0,7) || d.getUTCFullYear()>9999)return;
    view=next;
    const days=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
    focused=next+'-'+String(Math.min(focusDay || 1,days)).padStart(2,'0');
    if(focused<today())focused=today();
    renderCalendar();
  }
  function focusDate(key) {
    if(!parseDate(key) || key<today())return;
    focused=key;view=key.slice(0,7);renderCalendar();
    get('calendar-grid').querySelector('[data-date="'+key+'"]')?.focus({preventScroll:true});
  }
  function renderCalendar() {
    const current=today();
    if(view<current.slice(0,7))view=current.slice(0,7);
    const first=parseDate(view+'-01');
    const monthEvents=eventList().filter(event=>event.date.startsWith(view));
    get('calendar-month').textContent=new Intl.DateTimeFormat(locale(),{timeZone:zone,month:'long',year:'numeric'}).format(first);
    get('calendar-prev').disabled=view<=current.slice(0,7);
    get('calendar-prev').setAttribute('aria-label',t('previous'));
    get('calendar-next').setAttribute('aria-label',t('next'));
    const grid=get('calendar-grid');grid.replaceChildren();
    const headings=node('div','calendar-row');headings.setAttribute('role','row');
    for(let i=0;i<7;i++) {
      const d=new Date(Date.UTC(2024,0,1+i,12));
      const name=new Intl.DateTimeFormat(locale(),{timeZone:zone,weekday:'short'}).format(d);
      const heading=node('span','calendar-weekday',name);heading.setAttribute('role','columnheader');headings.append(heading);
    }
    grid.append(headings);
    const offset=(first.getUTCDay()+6)%7;
    const days=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
    if(!focused.startsWith(view) || focused<current) focused=(preferred.startsWith(view)?preferred:view+'-01');
    if(focused<current)focused=current;
    for(let week=0;week<Math.ceil((offset+days)/7);week++) {
      const row=node('div','calendar-row');row.setAttribute('role','row');
      for(let weekday=0;weekday<7;weekday++) {
        const number=week*7+weekday-offset+1;
        const cell=node('div','calendar-cell');cell.setAttribute('role','gridcell');
        if(number<1 || number>days){row.append(cell);continue;}
        const key=view+'-'+String(number).padStart(2,'0');
        const events=monthEvents.filter(event=>event.date===key);
        const button=node('button','calendar-day',String(number));button.type='button';button.dataset.date=key;
        button.disabled=key<current;button.tabIndex=key===focused?0:-1;
        button.setAttribute('aria-pressed',String(key===preferred));
        if(key===current)button.setAttribute('aria-current','date');
        const labels=[dateLabel(key)];
        if(events.length){button.classList.add('has-workshop');labels.push(...events.map(event=>artists.find(a=>a.id===event.artistId).name+' · '+localize(event.title)));}
        if(key===preferred){button.classList.add('is-preferred');labels.push(t('requestLegend'));}
        button.setAttribute('aria-label',labels.join(' — '));
        button.addEventListener('click',()=>{selectDate(key);get('calendar-grid').querySelector('[data-date="'+key+'"]')?.focus({preventScroll:true});});
        button.addEventListener('keydown',event=>{
          let delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key];
          if(event.key==='Home')delta=-weekday;
          if(event.key==='End')delta=6-weekday;
          if(event.key==='PageUp'||event.key==='PageDown') {
            event.preventDefault();shiftMonth(event.key==='PageUp'?-1:1,number);focusDate(focused);return;
          }
          if(delta!=null){event.preventDefault();const d=parseDate(key);d.setUTCDate(d.getUTCDate()+delta);focusDate(keyFor(d));}
        });
        cell.append(button);row.append(cell);
      }
      grid.append(row);
    }
    get('calendar-status').textContent=preferred?t('selected')+dateLabel(preferred):(monthEvents.length?t('noDate'):t('emptyMonth')+' '+t('noDate'));
    const list=get('calendar-events');list.replaceChildren();
    for(const event of monthEvents.filter(event=>!preferred||event.date===preferred).sort((a,b)=>(a.date+(a.time||'')).localeCompare(b.date+(b.time||'')))) {
      const article=node('article','calendar-event');
      article.append(node('p','eyebrow',t('announced')),node('h4','',localize(event.title)),node('p','',artists.find(a=>a.id===event.artistId).name+' · '+dateLabel(event.date)+(event.time?' · '+event.time:'')));
      list.append(article);
    }
    for(const form of forms)form.elements.date.min=current;
  }
  function render() {
    for(const element of document.querySelectorAll('[data-wcopy]'))element.textContent=t(element.dataset.wcopy);
    for(const form of forms)invalidate(form);
    renderCalendar();
  }
  get('calendar-prev').onclick=()=>shiftMonth(-1);
  get('calendar-next').onclick=()=>shiftMonth(1);
  get('calendar-today').onclick=()=>{view=today().slice(0,7);focused=today();renderCalendar();};
  function field(form,name){const input=form.elements[name];return input?input.value.trim().slice(0,input.maxLength>0?input.maxLength:1000):'';}
  function prepare(form) {
    invalidate(form);
    for(const input of form.querySelectorAll('[required]'))input.setCustomValidity(input.value.trim()?'':t('required'));
    const date=field(form,'date');
    form.elements.date.setCustomValidity(date&&(!parseDate(date)||date<today())?t('futureDate'):'');
    if(!form.reportValidity())return;
    if(!/^[a-z0-9._%+-]+@dasecoffee\.co$/i.test(config.contactEmail||''))return;
    const partner=form.id==='workshop-partner-form';
    const chosen=artists.find(artist=>artist.id===field(form,'artist'));
    if(!partner&&!chosen)return;
    const subject=t(partner?'partnerSubject':'interestSubject')+(partner?' · '+field(form,'title').replace(/[\r\n]/g,' '):' · '+chosen.name);
    const body=[t('greeting'),'',t(partner?'partnerMessage':'interestMessage'),''];
    const fields=partner?[['name','name'],['email','email'],['phone','phone'],['social','social'],['title','workshopName'],['plan','plan'],['experience','experience'],['date','preferredDate'],['time','time'],['participants','participants'],['budget','budget'],['materials','materials']]
      :[['name','name'],['email','email'],['artist','artist'],['date','preferredDate'],['notes','interestNote']];
    for(const [name,label] of fields){let value=field(form,name);if(!value)continue;if(name==='date')value=dateLabel(value);if(name==='artist')value=chosen.name;body.push(t(label)+': '+value);}
    body.push('',t('notReservation'));
    const draft={subject,body:body.join('\n')};drafts.set(form,draft);
    const review=form.querySelector('.workshop-review');
    const mail=review.querySelector('[data-draft-mail]');
    const href='mailto:'+config.contactEmail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft.body);
    review.querySelector('[data-draft-text]').value=draft.body;
    mail.hidden=href.length>1800;
    if(!mail.hidden)mail.href=href;
    review.querySelector('[data-draft-status]').textContent=t(mail.hidden?'longDraft':'ready');
    review.hidden=false;review.querySelector('[data-draft-text]').focus({preventScroll:true});
  }
  const utf8Base64=value=>btoa(Array.from(new TextEncoder().encode(value),byte=>String.fromCharCode(byte)).join(''));
  const subjectHeader=value=>{
    const parts=[];let chunk='',size=0;
    for(const char of value){const length=new TextEncoder().encode(char).length;if(size+length>36){parts.push('=?UTF-8?B?'+utf8Base64(chunk)+'?=');chunk='';size=0;}chunk+=char;size+=length;}
    if(chunk)parts.push('=?UTF-8?B?'+utf8Base64(chunk)+'?=');
    return parts.join('\r\n ');
  };
  for(const form of forms) {
    form.addEventListener('submit',event=>{event.preventDefault();prepare(form);});
    for(const type of ['input','change'])form.addEventListener(type,event=>{
      event.target.setCustomValidity?.('');invalidate(form);
      if(event.target.name==='date')selectDate(event.target.value);
    });
    form.addEventListener('reset',()=>setTimeout(()=>{invalidate(form);selectDate('');},0));
    form.querySelector('[data-draft-download]').addEventListener('click',()=>{
      const draft=drafts.get(form);if(!draft)return;
      const subject=subjectHeader(draft.subject);
      const encoded=utf8Base64(draft.body).match(/.{1,76}/g).join('\r\n');
      const content='X-Unsent: 1\r\nTo: '+config.contactEmail+'\r\nSubject: '+subject+'\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n'+encoded+'\r\n';
      const url=URL.createObjectURL(new Blob([content],{type:'message/rfc822'}));
      const link=node('a');link.href=url;link.download='dase-workshop-taslagi.eml';document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
  }
  document.addEventListener('dase-language-change',render);
  render();
})();
