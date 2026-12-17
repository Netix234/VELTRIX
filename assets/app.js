/* ===== НАЛАШТУВАННЯ — змініть під себе ===== */
const CONFIG={
  BRAND:'VELTRIX',
  // Адреса вашого сервера заявок (Cloudflare Worker, інструкція в папці worker/). Напр.: https://veltrix-leads.ВАШ.workers.dev
  // Порожньо = заявки зберігаються лише в браузері
  LEADS_API:'',
  ADMIN_PASSWORD:'admin123'
  // Телефон і месенджери змінюються в адмін-панелі, вкладка «Контакти»
};
const DEF_PLANS=[
 {name:'Лендінг',price:'від 8 000 грн',desc:'Одна сторінка для запуску реклами або послуги.',inc:['Дизайн під ваш бренд','Адаптація під телефон','Форма заявки','Базове SEO','Запуск за 5–7 днів'],exc:['Багатосторінковість','Адмін-панель','Інтернет-магазин']},
 {name:'Сайт-візитка',price:'від 15 000 грн',desc:'Кілька сторінок і плавні анімації.',hot:1,inc:['До 5 сторінок','Унікальний дизайн','Анімації','Форми та інтеграції','Підключення домену'],exc:['Оплата на сайті','Складні розрахунки']},
 {name:'Під ключ',price:'від 30 000 грн',desc:'Повноцінний проєкт з панеллю керування.',inc:['Необмежена кількість сторінок','Адмін-панель','Оплата та CRM','Розширене SEO','Підтримка 30 днів'],exc:['Мобільний застосунок']}
];
const DEF_WORKS=[
 {title:'Кав’ярня «Зерно»',tag:'Лендінг',desc:'Сайт із меню та онлайн-бронюванням столиків.',img:''},
 {title:'Юридична фірма',tag:'Сайт-візитка',desc:'Строгий дизайн і форма консультації.',img:''},
 {title:'Магазин одягу',tag:'Під ключ',desc:'Каталог, кошик та оплата карткою.',img:''},
 {title:'Фітнес-студія',tag:'Лендінг',desc:'Запис на пробне заняття за 2 кліки.',img:''},
 {title:'Барбершоп',tag:'Сайт-візитка',desc:'Каталог майстрів і онлайн-запис.',img:''},
 {title:'Будівельна компанія',tag:'Під ключ',desc:'Портфоліо об’єктів і калькулятор вартості.',img:''}
];
const S={
 get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};

const DEF_CALC={page:1200,
 types:[{id:'land',n:'Лендінг',b:8000,p:1,d:'Одна сторінка для реклами'},{id:'card',n:'Сайт-візитка',b:15000,p:5,d:'Про вас, послуги, контакти'},{id:'shop',n:'Інтернет-магазин',b:35000,p:10,d:'Каталог, кошик, замовлення'},{id:'app',n:'Веб-сервіс',b:50000,p:10,d:'Кабінет, логіка, база даних'}],
 extras:[{id:'seo',n:'SEO-оптимізація',p:3500,d:'Щоб сайт знаходили в Google'},{id:'anim',n:'Преміум-анімації',p:3500,d:'Плавні ефекти, як на цьому сайті'},{id:'adm',n:'Адмін-панель',p:6000,d:'Керуйте вмістом самостійно'},{id:'pay',n:'Онлайн-оплата',p:5000,d:'Картка, Apple Pay, Google Pay'},{id:'crm',n:'CRM / Telegram',p:3000,d:'Заявки миттєво у вас в месенджері'},{id:'lang',n:'Декілька мов',p:4000,d:'Українська, англійська та інші'},{id:'copy',n:'Тексти під ключ',p:2500,d:'Напишемо весь вміст сайту'},{id:'brand',n:'Логотип і стиль',p:4000,d:'Фірмові кольори та шрифти'}],
 speed:[{id:'std',n:'Стандарт',d:'2–3 тижні',k:1},{id:'fast',n:'Швидко',d:'до 10 днів, +25%',k:1.25},{id:'rush',n:'Терміново',d:'3–5 днів, +50%',k:1.5}]};
const DEF_CONTACTS={phone:'+380956026062',telegram:'https://t.me/Virix6',viber:'viber://add?number=380956026062',whatsapp:'https://wa.me/qr/2DN4CIT2RVESF1',instagram:'#',tiktok:'#'};
/* пріоритет даних: збережене в цьому браузері (адмінка) → assets/settings.js → стандартні */
const data=(k,d)=>{const v=S.get('wc_'+k,null);if(v!=null)return v;const s=window.SITE_SETTINGS&&window.SITE_SETTINGS[k];return s!=null?s:d};
const safeHref=v=>{v=String(v||'').trim();if(!v||v==='#')return '#';if(/^(https?:|tel:|mailto:|viber:)/i.test(v))return v;if(/^[\w-]+(\.[\w-]+)+/.test(v))return 'https://'+v;return '#'};
const safeUrl=v=>{v=String(v||'').trim();if(!v)return '';if(!/^https?:\/\//i.test(v))v='https://'+v;try{return new URL(v).href}catch(e){return ''}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICON={
 telegram:'<svg viewBox="0 0 24 24"><path d="M21.8 3.2 2.6 10.600c-1.300.5-1.300 1.300-.2 1.600l4.900 1.500 1.900 5.900c.2.600.1.900.8.900.5 0 .7-.2 1-.5l2.400-2.300 4.900 3.600c.9.500 1.500.2 1.800-.8L22.900 4.600c.3-1.300-.5-1.900-1.100-1.400zM8.600 13.100l10.300-6.500c.5-.3.9-.1.5.2l-8.500 7.700-.3 3.600z"/></svg>',
 instagram:'<svg viewBox="0 0 24 24"><path d="M7.500 2h9A5.500 5.500 0 0 1 22 7.500v9a5.500 5.500 0 0 1-5.500 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2zm0 2A3.500 3.500 0 0 0 4 7.500v9A3.500 3.500 0 0 0 7.500 20h9a3.500 3.500 0 0 0 3.500-3.500v-9A3.500 3.500 0 0 0 16.500 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.700-3.900a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400z"/></svg>',
 tiktok:'<svg viewBox="0 0 24 24"><path d="M16.600 2h-3.300v13.300a2.900 2.900 0 1 1-2.900-2.900c.3 0 .6 0 .9.100V9.100a6.200 6.200 0 1 0 5.300 6.100V8.500a7.600 7.600 0 0 0 4.400 1.400V6.600A4.400 4.400 0 0 1 16.600 2z"/></svg>'
};
const PAGES=[['index.html','Головна'],['about.html','Про нас'],['works.html','Наші роботи'],['builder.html','Калькулятор'],['order.html','Замовити сайт'],['consult.html','Консультація']];
const here=(location.pathname.split('/').pop()||'index.html');
const isAdmin=document.body.dataset.admin==='1';

function formHTML(id){return `
<form class="form" id="${id}" novalidate>
 <div class="f"><label for="${id}n">Ім’я</label><input id="${id}n" name="name" autocomplete="name" placeholder="Як до вас звертатись"><div class="err">Вкажіть ім’я</div></div>
 <div class="f"><label for="${id}p">Телефон</label><input id="${id}p" name="phone" type="tel" inputmode="tel" autocomplete="tel" value="+380"><div class="err">Введіть номер у форматі +380XXXXXXXXX</div></div>
 <div class="f"><label for="${id}e">Email</label><input id="${id}e" name="email" type="email" autocomplete="email" placeholder="name@mail.com"><div class="err">Вкажіть коректний email</div></div>
 <div class="f"><label for="${id}m">Розкажіть про свій проєкт</label><textarea id="${id}m" name="msg" placeholder="Що потрібно зробити, який бюджет і строки"></textarea><div class="err">Коротко опишіть проєкт</div></div>
 <p class="err" style="text-align:center" id="${id}x">Не вдалося надіслати заявку. Спробуйте ще раз або напишіть нам у месенджер.</p>
 <button class="btn" type="submit">Надіслати заявку</button>
</form>
<div class="ok"><div class="tick">✓</div><h3>Заявку надіслано</h3><p style="margin-top:8px">Ми зв’яжемось з вами найближчим часом.</p></div>`}

function layout(){
 if(isAdmin)return;
 const nav=PAGES.map(([h,t])=>`<a class="l ${here===h?'on':''}" href="${h}">${t}</a>`).join('');
 document.body.insertAdjacentHTML('afterbegin',`<header><div class="wrap nav"><a class="logo" href="index.html"><img src="assets/logo-mark.png" alt="" width="55" height="30">${esc(CONFIG.BRAND)}</a>
 <nav class="links" id="links">${nav}<button class="btn sm" data-open>Замовити консультацію</button></nav>
 <button class="burger" id="burger" aria-label="Меню"><span></span><span></span></button></div></header>`);
 const s=data('contacts',DEF_CONTACTS),so=['telegram','instagram','tiktok'].map(k=>`<a href="${esc(safeHref(s[k]))}" target="_blank" rel="noopener" aria-label="${k}">${ICON[k]}</a>`).join('');
 document.body.insertAdjacentHTML('beforeend',`<footer><div class="wrap"><div class="fb"><div><a class="logo" href="index.html"><i></i>${esc(CONFIG.BRAND)}</a><p style="margin-top:8px">Розробка сайтів, які приводять клієнтів.</p></div><div class="soc">${so}</div></div>
 <p style="margin-top:22px;font-size:.85rem">© ${new Date().getFullYear()} ${esc(CONFIG.BRAND)}. Усі права захищені.</p></div></footer>
 <div class="mo" id="mo" role="dialog" aria-modal="true" aria-label="Замовити консультацію"><div class="panel"><button class="x" data-close aria-label="Закрити">✕</button><h2 style="font-size:1.5rem;margin-bottom:20px">Замовити консультацію</h2>${formHTML('mf')}</div></div>`);

 const ct=data('contacts',DEF_CONTACTS),P='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
 const items=[['Подзвонити','call','tel:'+String(ct.phone||'').replace(/[^\d+]/g,''),P+'<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.100 4.200 2 2 0 014.100 2h3a2 2 0 012 1.700c.1 1 .4 1.900.7 2.800a2 2 0 01-.5 2.100L8.100 9.900a16 16 0 006 6l1.300-1.300a2 2 0 012.100-.4c.9.3 1.900.6 2.800.7a2 2 0 011.700 2z"/></svg>'],
  ['Telegram','tg',safeHref(ct.telegram),ICON.telegram],
  ['Viber','vb',safeHref(ct.viber),P+'<path d="M21 15a2 2 0 01-2 2H8l-4 4V5a2 2 0 012-2h13a2 2 0 012 2z"/><path d="M9.500 7.500c0 3.500 3 6.500 6 6.500M12 7.500a2.500 2.500 0 012.500 2.500M12 5a5 5 0 015 5"/></svg>'],
  ['WhatsApp','wa',safeHref(ct.whatsapp),P+'<path d="M21 11.500a8.400 8.400 0 01-.9 3.800 8.500 8.500 0 01-7.600 4.700 8.400 8.400 0 01-3.800-.9L3 21l1.900-5.700A8.400 8.400 0 014 11.500 8.500 8.500 0 018.700 3.900 8.400 8.400 0 0112.500 3h.5a8.500 8.500 0 018 8z"/><path d="M9 9c0 3 3 6 6 6l1-1.500-2-1-1 .8c-1-.5-1.800-1.300-2.300-2.300l.8-1-1-2z"/></svg>']];
 document.body.insertAdjacentHTML('beforeend',`<div class="fab" id="fab"><div class="fab-list" id="fabl">${items.map((x,i)=>`<a class="fi ${x[1]}" style="--i:${i}" href="${esc(x[2])}" ${/^https?:/.test(x[2])?'target="_blank" rel="noopener"':''}><span class="lb">${x[0]}</span><span class="ic">${x[3]}</span></a>`).join('')}</div>
 <button class="fab-btn" id="fabb" aria-label="Зв’язатися з нами" aria-expanded="false"><span class="ring"></span><svg class="i1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 01-2.200 2 19.800 19.800 0 01-8.600-3.100 19.500 19.500 0 01-6-6A19.800 19.800 0 012.100 4.200 2 2 0 014.100 2h3a2 2 0 011.700 1.700c.1 1 .4 1.900.7 2.800a2 2 0 01-.5 2.100L8.100 9.900a16 16 0 006 6l1.300-1.300a2 2 0 012.100-.4c.9.3 1.900.6 2.800.7a2 2 0 011.700 2z"/></svg><svg class="i2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`);
 const fab=document.getElementById('fab'),fb=document.getElementById('fabb');
 const fset=o=>{fab.classList.toggle('open',o);fb.setAttribute('aria-expanded',o)};
 fb.onclick=e=>{e.stopPropagation();fset(!fab.classList.contains('open'))};
 document.addEventListener('click',e=>{if(!e.target.closest('#fab'))fset(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')fset(false)});
 const b=document.getElementById('burger'),l=document.getElementById('links');
 b.onclick=()=>l.classList.toggle('open');
 const mo=document.getElementById('mo');
 const open=()=>{mo.classList.add('open');document.body.style.overflow='hidden';setTimeout(()=>mo.querySelector('input').focus(),300);l.classList.remove('open')};
 const close=()=>{mo.classList.remove('open');document.body.style.overflow=''};
 document.addEventListener('click',e=>{if(e.target.closest('[data-open]')){e.preventDefault();open()}if(e.target.closest('[data-close]')||e.target===mo)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
}

function bindForm(f){
 if(!f)return;
 const ph=f.elements.phone;
 ph.addEventListener('input',()=>{let v=ph.value.replace(/[^\d+]/g,'');if(!v.startsWith('+380'))v='+380'+v.replace(/^\+?3?8?0?/,'');ph.value=v.slice(0,13)});
 f.addEventListener('submit',async e=>{
  e.preventDefault();
  const d=Object.fromEntries(new FormData(f));
  const chk={name:d.name.trim().length>1,phone:/^\+380\d{9}$/.test(d.phone),email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email),msg:d.msg.trim().length>4};
  let ok=true;Object.keys(chk).forEach(k=>{const w=f.elements[k].closest('.f');w.classList.toggle('bad',!chk[k]);if(!chk[k])ok=false});
  if(!ok)return;
  const src=f.id==='cf'?'Сторінка «Консультація»':'Вікно «Замовити консультацію»',btn=f.querySelector('button[type=submit]'),er=f.querySelector('p.err');
  const lead={...d,calc:window.__calc||null,source:src,page:location.pathname.split('/').pop()||'index.html',date:new Date().toLocaleString('uk-UA'),id:Date.now()};
  er.style.display='none';btn.disabled=true;const old=btn.textContent;btn.textContent='Надсилаємо…';
  if(CONFIG.LEADS_API){
   try{const r=await fetch(CONFIG.LEADS_API.replace(/\/$/,'')+'/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(lead)});if(!r.ok)throw 0}
   catch(e){er.style.display='block';btn.disabled=false;btn.textContent=old;return}
  }else{const all=S.get('wc_leads',[]);all.unshift(lead);S.set('wc_leads',all)}
  window.__calc=null;btn.disabled=false;btn.textContent=old;
  f.style.display='none';f.nextElementSibling.style.display='block';f.reset();f.elements.phone.value='+380';
 });
}

function renderPlans(){
 const el=document.getElementById('plans');if(!el)return;
 el.innerHTML=data('plans',DEF_PLANS).map(p=>`<div class="plan rv ${p.hot?'hot':''}">${p.hot?'<span class="tag">Найчастіше обирають</span>':''}<h3>${esc(p.name)}</h3><div class="price">${esc(p.price)}</div><p>${esc(p.desc)}</p>
 <div class="grow"><h4>Що входить</h4><ul>${p.inc.map(i=>`<li class="y">${esc(i)}</li>`).join('')}</ul><h4>Що не входить</h4><ul>${p.exc.map(i=>`<li class="n">${esc(i)}</li>`).join('')}</ul></div>
 <button class="btn" data-open>Замовити консультацію</button></div>`).join('');
}
function renderWorks(){
 const el=document.getElementById('works');if(!el)return;
 const lim=+el.dataset.limit||99;
 el.innerHTML=data('works',DEF_WORKS).slice(0,lim).map(w=>{const u=safeUrl(w.url),img=safeUrl(w.img);
  const inner=`<div class="pic" ${img?`style="background-image:url('${esc(img)}')"`:''}>${img?'':esc(String(w.title||'?').slice(0,1))}</div><div class="t"><span class="chip">${esc(w.tag)}</span><h3>${esc(w.title)}</h3><p>${esc(w.desc)}</p>${u?'<span class="visit">Відкрити сайт ↗</span>':''}</div>`;
  return u?`<a class="work rv" href="${esc(u)}" target="_blank" rel="noopener">${inner}</a>`:`<article class="work rv">${inner}</article>`}).join('');
}
function reveal(){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
 document.querySelectorAll('.rv').forEach((n,i)=>{n.style.transitionDelay=(i%3)*90+'ms';io.observe(n)});
}
layout();renderPlans();renderWorks();
document.querySelectorAll('[data-form]').forEach(bindForm);bindForm(document.getElementById('mf'));
document.querySelectorAll('[data-brand]').forEach(n=>n.textContent=CONFIG.BRAND);
reveal();

/* ===== додаткові ефекти ===== */
(function(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
 if(!isAdmin){
  const pr=document.createElement('div');pr.className='prog';document.body.prepend(pr);
  const sc=()=>{const m=document.documentElement.scrollHeight-innerHeight;pr.style.transform=`scaleX(${m>0?scrollY/m:0})`};
  addEventListener('scroll',sc,{passive:true});sc();
 }
 // лічильники
 const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);
  const b=e.target,m=b.textContent.match(/^(\D*)(\d+)(.*)$/);if(!m||reduce)return;
  const to=+m[2],t0=performance.now(),D=1600;
  (function f(t){const k=Math.min((t-t0)/D,1),v=Math.round(to*(1-Math.pow(1-k,3)));b.textContent=m[1]+v+m[3];if(k<1)requestAnimationFrame(f)})(t0);
 }),{threshold:.6});
 document.querySelectorAll('.stat b').forEach(b=>cio.observe(b));
 // ефект тильту + підсвітка під курсором
 if(fine&&!reduce){
  document.querySelectorAll('.box,.plan,.work').forEach(el=>{
   el.classList.add('glow');
   el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');
    el.style.transition='transform .12s';el.style.transform=`perspective(900px) rotateX(${(.5-y)*7}deg) rotateY(${(x-.5)*7}deg) translateY(-6px)`});
   el.addEventListener('mouseleave',()=>{el.style.transition='';el.style.transform=''});
  });
  // магнітні кнопки
  document.addEventListener('mousemove',e=>{const b=e.target.closest&&e.target.closest('.btn');if(!b)return;const r=b.getBoundingClientRect();
   b.style.transform=`translate(${((e.clientX-r.left)/r.width-.5)*10}px,${((e.clientY-r.top)/r.height-.5)*8-3}px)`});
  document.addEventListener('mouseout',e=>{const b=e.target.closest&&e.target.closest('.btn');if(b)b.style.transform=''});
  // паралакс фону головної
  const hero=document.querySelector('.hero');
  if(hero)hero.addEventListener('mousemove',e=>{hero.style.setProperty('--px',(e.clientX/innerWidth-.5)*2);hero.style.setProperty('--py',(e.clientY/innerHeight-.5)*2)});
 }
 // хвиля при натисканні
 document.addEventListener('click',e=>{const b=e.target.closest('.btn');if(!b||reduce)return;const r=b.getBoundingClientRect(),s=document.createElement('span');
  s.className='rip';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';b.appendChild(s);setTimeout(()=>s.remove(),700)});
 // плавний перехід між сторінками
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||reduce||e.metaKey||e.ctrlKey||a.target)return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname||a.getAttribute('href').startsWith('#'))return;
  e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=a.href,260)});
 addEventListener('pageshow',()=>document.body.classList.remove('leaving'));
})();
