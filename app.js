
(() => {
  'use strict';
  const API = 'https://www.leolight.ir/wp-json/wc/store/v1';
  const WA = '989120445846';
  const FEATURED_IDS = [1881,1889,2444,2241,3282,2032];
  const fallback = [
    {id:1881,name:'چراغ ریلی ۳۵ وات',categories:[{name:'چراغ ریلی'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/02/DA86D8B1D8A7D8BA-D8B1DB8CD984DB8C-DBB3DBB5-D988D8A7D8AA-300x300-1-1.webp'}]},
    {id:1889,name:'چراغ مگنتی متحرک دارک لایت',categories:[{name:'چراغ مگنتی'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/02/D985DAAFD986D8AADB8C-DBB1DBB2-D988D8A7D8AA-D985D8AAD8ADD8B1DAA9-300x300-1-1.webp'}]},
    {id:2444,name:'چراغ خطی کد 1201',categories:[{name:'چراغ خطی'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/02/2ebb38.webp'}]},
    {id:2241,name:'ریسه نواری تراکم ۱۲۰، ۲۴ ولت، بدون افت نور تا ۲۰ متر',categories:[{name:'ریسه نواری'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/03/img_0_SPLEVISI-fita-led-5M-LED-strip-5050-60LED-M-DC12V-Flexible-LED-Light-Strip-luz-led.jpg_.webp-1.webp'}]},
    {id:3282,name:'پنل تمام نور توکار گرد ۱۲ وات',categories:[{name:'پنل توکار'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/10/280x280.webp'}]},
    {id:2032,name:'دکوراتیو قطاری ۶ وات لئو لایت',categories:[{name:'چراغ دکوراتیو'}],images:[{src:'https://www.leolight.ir/wp-content/uploads/2025/02/D8AFDAA9D988D8B1D8A7DADB8CD988-D982D8B7D8A7D8B1DB8C-DBB6-D988D8A7D8AA-300x300-1.webp'}]}
  ];
  const $ = id => document.getElementById(id);
  const fa = n => new Intl.NumberFormat('fa-IR').format(n);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const localProducts = [...(window.LEO_FALLBACK_PRODUCTS||fallback)];
  let featured = FEATURED_IDS.map(id=>localProducts.find(p=>Number(p.id)===id)).filter(Boolean), catalog = localProducts, cart = [];
  let currentFilter = 'all', searchTerm = '', page = 1, hasMore = false;
  try { cart = JSON.parse(localStorage.getItem('leo-light-cart') || '[]'); if(!Array.isArray(cart)) cart=[]; } catch(_) {cart=[];}

  function showToast(message) {
    const el=$('toast'); el.textContent=message; el.classList.add('visible');
    clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>el.classList.remove('visible'),2600);
  }
  function img(p) { return p?.images?.[0]?.src || ''; }
  function priceAmount(p) {
    const raw=p?.prices?.price;
    if(raw===undefined || raw===null || raw==='') return null;
    const divisor=Math.pow(10,Number(p?.prices?.currency_minor_unit ?? 0));
    return Number(raw)/divisor;
  }
  function price(p) {
    const amount=priceAmount(p);
    if(amount===null || !Number.isFinite(amount)) return 'استعلام قیمت';
    return `${fa(Math.round(amount))} ${esc(p?.prices?.currency_symbol || 'تومان')}`;
  }
  function money(amount,symbol='تومان') { return `${fa(Math.round(amount))} ${esc(symbol)}`; }
  function findProduct(id){return [...featured,...catalog].find(x=>Number(x.id)===Number(id));}
  function card(p, featuredCard=false, clone=false) {
    const inStock=p.is_in_stock !== false;
    const image=img(p);
    return `<article class="product-card ${featuredCard?'featured-card':''}" ${clone?'aria-hidden="true"':''}>
      <a class="product-image" href="${esc(p.permalink || '#catalog')}" ${p.permalink?'target="_blank" rel="noopener"':''} ${clone?'tabindex="-1"':''}>
        <img src="${esc(image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.style.opacity='.2'">
      </a>
      <div class="product-info"><div class="product-category">${esc((p.categories||[])[0]?.name || 'محصول روشنایی')}</div>
        <h3>${esc(p.name)}</h3><div class="product-price">${price(p)}</div>
        <div class="product-actions"><small>${inStock?'قابل سفارش پس از تأیید':'استعلام موجودی'}</small>
          <button class="add-btn" type="button" data-add="${Number(p.id)}" ${clone?'tabindex="-1"':''} ${inStock?'':'disabled'} aria-label="افزودن به سبد خرید">＋</button></div>
      </div></article>`;
  }
  function renderFeatured() {
    const grid=$('product-grid');
    if(!featured.length){grid.innerHTML='<p class="empty-state">محصولی برای نمایش در دسترس نیست.</p>';return;}
    grid.innerHTML=featured.slice(0,6).map(p=>card(p,true)).join('');
    bindProductButtons(grid);
    renderBestsellers();
  }
  function renderBestsellers() {
    const gallery=$('bestseller-gallery'); if(!gallery)return;
    const picks=featured.slice(0,6);
    gallery.innerHTML=picks.map((p,i)=>`<article class="bestseller-card"><span class="bestseller-number">۰${fa(i+1)}</span><a class="bestseller-photo" href="${esc(p.permalink||'#catalog')}" ${p.permalink?'target="_blank" rel="noopener"':''}><img src="${esc(img(p))}" alt="${esc(p.name)}" loading="lazy"></a><div class="bestseller-info"><span>LEO LIGHT SELECTION</span><h3>${esc(p.name)}</h3><div class="bestseller-bottom"><b>${price(p)}</b><button type="button" data-add="${Number(p.id)}" aria-label="افزودن ${esc(p.name)} به سبد">＋</button></div></div></article>`).join('');
    bindProductButtons(gallery);
  }
  function filteredCatalog() {
    return catalog.filter(p=>{
      const categories=(p.categories||[]).map(c=>c.name||'').join(' ');
      const text=`${p.name||''} ${p.sku||''} ${categories}`.toLocaleLowerCase('fa');
      const matchSearch=!searchTerm || text.includes(searchTerm);
      const matchCategory=currentFilter==='all' || `${p.name} ${categories}`.includes(currentFilter);
      return matchSearch && matchCategory;
    });
  }
  function renderCatalog() {
    const grid=$('catalog-grid'), list=filteredCatalog();
    $('catalog-count').textContent=`${fa(list.length)} محصول`;
    if(!list.length) grid.innerHTML='<div class="empty-catalog">محصولی با این فیلتر پیدا نشد. دسته‌بندی دیگری را امتحان کن.</div>';
    else grid.innerHTML=list.map(p=>card(p)).join('');
    bindProductButtons(grid);
    $('load-more').hidden=!(hasMore && currentFilter==='all' && !searchTerm);
  }
  function bindProductButtons(root) {
    root.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(Number(b.dataset.add))));
  }
  async function getJSON(url) {
    const r=await fetch(url,{headers:{Accept:'application/json'}});
    if(!r.ok) throw new Error(`HTTP ${r.status}`);
    const type=r.headers.get('content-type')||'';
    if(!type.includes('application/json')) throw new Error('پاسخ JSON نیست');
    return r.json();
  }
  // Only show products belonging to LEO LIGHT's lighting catalog.
  // WooCommerce Store API is public-read; no secret keys are used in the browser.
  const LIGHTING_CATEGORIES = new Set([
    'چراغ استخری','ریسه نواری','فیبر نوری','پروفیل سیلیکونی لاین نوری','چراغ خطی',
    'وال واشر','چراغ ریلی','درایور لوستر','پنل توکار','ریسه شلنگی','منبع تغذیه',
    'چراغ دیواری','چراغ مگنتی','چراغ دکوراتیو','لامپ','پرژکتور','ریسه نئون فلکسی',
    'ال ای دی بلوکی','براکت','منبع فیبر نوری','استوانه روکار','رول فیبر نوری',
    'کریستال فیبر نوری','پنل روکار','ال ای دی بکلایت 3030 لنزدار','جت لایت',
    'پنل اداری','استریپ لایت شلنگی','چراغ ضد رطوبت'
  ].map(x=>x.replace(/[\u200c\u200f\s]/g,'')));
  function normalizeText(v){return String(v||'').toLocaleLowerCase('fa').replace(/[\u200c\u200f\s]/g,'');}
  function isLightingProduct(p){
    const cats=(p.categories||[]).map(c=>normalizeText(c.name));
    const name=normalizeText(p.name);
    const hasLightingCategory=cats.some(c=>LIGHTING_CATEGORIES.has(c));
    const clearlyUnrelated=/(خودرو|ماشین|دستگاهتراش|لوازمخانگی|آداپتور)/.test(name);
    return hasLightingCategory && !clearlyUnrelated && p.is_purchasable!==false;
  }
  async function loadStore() {
    const catalogStatus=$('catalog-status'), featuredStatus=$('api-status');
    catalogStatus.textContent='در حال دریافت محصولات و قیمت‌های به‌روز از ووکامرس…';
    featuredStatus.textContent='در حال اتصال امنِ فقط-خواندنی به فروشگاه…';
    try {
      const all=[]; let apiPage=1; const pageSize=100; let pageData=[];
      do {
        pageData=await getJSON(`${API}/products?per_page=${pageSize}&page=${apiPage}`);
        if(!Array.isArray(pageData)) throw new Error('ساختار پاسخ API معتبر نیست');
        all.push(...pageData.filter(isLightingProduct));
        apiPage++;
        if(apiPage>60) break; // safety guard against a broken pagination response
      } while(pageData.length===pageSize);
      if(!all.length) throw new Error('محصولی در دسته‌بندی‌های روشنایی پیدا نشد');
      catalog=all; page=apiPage-1; hasMore=false;
      // Refresh prices/images for items already saved in the cart.
      const byId=new Map(all.map(p=>[Number(p.id),p]));
      cart.forEach(item=>{const live=byId.get(Number(item.id));if(live){const livePrice=priceAmount(live);if(livePrice!==null)item.unitPrice=livePrice;item.priceSymbol=live?.prices?.currency_symbol||item.priceSymbol||'تومان';item.image=img(live)||item.image;item.name=live.name||item.name;}});
      try{localStorage.setItem('leo-light-cart',JSON.stringify(cart));}catch(_){}
      renderCart();
      const selected=FEATURED_IDS.map(id=>byId.get(Number(id))).filter(Boolean);
      featured=FEATURED_IDS.map(id=>byId.get(Number(id)) || localProducts.find(p=>Number(p.id)===Number(id))).filter(Boolean).slice(0,6);
      if(featured.length<6) featured=[...selected,...localProducts.filter(p=>!selected.some(x=>Number(x.id)===Number(p.id)))].slice(0,6);
      featuredStatus.textContent='اتصال زنده برقرار است؛ قیمت‌ها و تصاویر مستقیماً از ووکامرس دریافت می‌شوند.';
      catalogStatus.textContent=`${fa(all.length)} محصول روشنایی از ووکامرس دریافت شد؛ قیمت‌ها بر اساس واحد پول فروشگاه نمایش داده می‌شوند.`;
      renderFeatured(); renderCatalog();
    } catch(e) {
      console.error('LEO LIGHT WooCommerce API:',e);
      catalog=[...(window.LEO_FALLBACK_PRODUCTS||fallback)].filter(isLightingProduct);
      if(!catalog.length) catalog=[...(window.LEO_FALLBACK_PRODUCTS||fallback)];
      featured=FEATURED_IDS.map(id=>catalog.find(p=>Number(p.id)===Number(id))).filter(Boolean).slice(0,6);
      if(featured.length<6) featured=catalog.slice(0,6);
      featuredStatus.textContent='اتصال زنده برقرار نشد؛ قیمت‌های این پیش‌نمایش ممکن است قدیمی باشند.';
      catalogStatus.textContent=`خطای اتصال به ووکامرس: ${e.message}. در حالت محلی ممکن است محدودیت CORS باشد؛ روی دامنه اصلی باید API هم‌مبدأ باشد.`;
      renderFeatured(); renderCatalog();
    }
  }
  async function loadMore() {
    // All lighting products are loaded in the initial paginated API pass.
    $('load-more').hidden=true;
  }
  let checkoutStage=1;
  function saveCart(){try{localStorage.setItem('leo-light-cart',JSON.stringify(cart));}catch(_){}renderCart();}
  function addToCart(id){
    const p=findProduct(id);if(!p)return;
    const item=cart.find(x=>x.id===id);
    const amount=priceAmount(p);
    if(item){item.qty++;if(amount!==null)item.unitPrice=amount;}
    else cart.push({id,name:p.name,qty:1,image:img(p),unitPrice:amount,priceSymbol:p?.prices?.currency_symbol||'تومان'});
    saveCart();checkoutStage=1;syncCheckoutStage();openCart();showToast('محصول به سبد خرید اضافه شد');
  }
  function cartTotal(){return cart.reduce((sum,x)=>sum+(Number(x.unitPrice)||0)*x.qty,0);}
  function renderCart(){
    $('cart-count').textContent=fa(cart.reduce((s,x)=>s+x.qty,0));
    $('cart-items').innerHTML=cart.length?cart.map(x=>`<div class="cart-line"><img src="${esc(x.image)}" alt=""><div class="line-name"><b>${esc(x.name)}</b><small>${fa(x.qty)} عدد · ${x.unitPrice==null?'استعلام قیمت':money(x.unitPrice,x.priceSymbol||'تومان')}</small><strong>${x.unitPrice==null?'استعلام قیمت':money(x.unitPrice*x.qty,x.priceSymbol||'تومان')}</strong></div><div class="qty-controls"><button data-dec="${x.id}" aria-label="کم کردن">−</button><b>${fa(x.qty)}</b><button data-inc="${x.id}" aria-label="زیاد کردن">＋</button></div><button class="line-remove" data-remove="${x.id}" aria-label="حذف">×</button></div>`).join(''):'<div class="empty-state">سبد خرید شما خالی است.</div>';
    $('cart-items').querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>{const x=cart.find(i=>i.id===+b.dataset.inc);if(x)x.qty++;saveCart();});
    $('cart-items').querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{const x=cart.find(i=>i.id===+b.dataset.dec);if(x)x.qty--;cart=cart.filter(i=>i.qty>0);saveCart();});
    $('cart-items').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart=cart.filter(i=>i.id!==+b.dataset.remove);saveCart();});
    const unknown=cart.some(x=>x.unitPrice==null);
    $('cart-total').textContent=cart.length?(unknown?'نیازمند تأیید قیمت':money(cartTotal(),cart[0]?.priceSymbol||'تومان')):'—';
    $('cart-next').disabled=!cart.length;
    if(!cart.length && checkoutStage!==1){checkoutStage=1;syncCheckoutStage();}
  }
  function syncCheckoutStage(){
    $('cart-step-title').textContent=checkoutStage===1?'سبد خرید شما':checkoutStage===2?'اطلاعات سفارش':'ثبت نهایی سفارش';
    $('cart-items').hidden=checkoutStage!==1;
    $('checkout-details').hidden=checkoutStage!==2;
    $('checkout-contact').hidden=checkoutStage!==3;
    $('cart-footer').style.display=checkoutStage===3?'none':'block';
    $('cart-next').hidden=checkoutStage===3;
    $('cart-back').hidden=checkoutStage===1;
    ['step-cart','step-details','step-contact'].forEach((id,i)=>$(id).classList.toggle('active',i+1<=checkoutStage));
    $('cart-price-note').textContent=cart.some(x=>x.unitPrice==null)?'قیمت برخی محصولات باید توسط فروشگاه تأیید شود.':'هزینه ارسال و مبلغ نهایی پس از تأیید فروشگاه مشخص می‌شود.';
  }
  function openCart(){$('cart-drawer').classList.add('open');$('shade').classList.add('show');document.body.classList.add('drawer-open');}
  function closeCart(){$('cart-drawer').classList.remove('open');$('shade').classList.remove('show');document.body.classList.remove('drawer-open');}
  $('cart-open').addEventListener('click',()=>{checkoutStage=1;syncCheckoutStage();openCart();});$('cart-close').addEventListener('click',closeCart);$('shade').addEventListener('click',closeCart);
  $('cart-next').addEventListener('click',()=>{
    if(checkoutStage===1){if(!cart.length){showToast('سبد خرید خالی است');return;}checkoutStage=2;syncCheckoutStage();}
    else if(checkoutStage===2){
      const name=$('customer-name').value.trim(),phone=$('customer-phone').value.trim(),city=$('customer-city').value.trim();
      if(!name||!phone||!city){showToast('نام، شماره تماس و شهر را وارد کن');return;}
      if(!/^0?9\d{9}$/.test(phone.replace(/[\s-]/g,''))){showToast('شماره موبایل را درست وارد کن');return;}
      checkoutStage=3;syncCheckoutStage();
    }
  });
  $('cart-back').addEventListener('click',()=>{checkoutStage=Math.max(1,checkoutStage-1);syncCheckoutStage();});
  $('contact-back').addEventListener('click',()=>{checkoutStage=2;syncCheckoutStage();});
  function orderMessage(){
    const name=$('customer-name').value.trim(),phone=$('customer-phone').value.trim(),city=$('customer-city').value.trim(),address=$('customer-address').value.trim(),note=$('customer-note').value.trim();
    const lines=cart.map(x=>`• ${x.name} | تعداد: ${x.qty} | ${x.unitPrice==null?'قیمت نیازمند استعلام':money(x.unitPrice*x.qty,x.priceSymbol||'تومان')}`);
    return ['سلام، برای ثبت سفارش از فروشگاه LEO LIGHT پیام می‌دهم.','نام: '+name,'شماره تماس: '+phone,'شهر: '+city,'آدرس: '+(address||'بعداً هماهنگ می‌کنم'),'','محصولات:',...lines,'','جمع اقلام: '+(cart.some(x=>x.unitPrice==null)?'نیازمند تأیید قیمت':money(cartTotal(),cart[0]?.priceSymbol||'تومان')),'توضیحات: '+(note||'—'),'لطفاً موجودی، هزینه ارسال و مبلغ نهایی را تأیید کنید.'].join('\n');
  }
  $('final-whatsapp').addEventListener('click',()=>{if(!cart.length)return;window.open(`https://wa.me/${WA}?text=${encodeURIComponent(orderMessage())}`,'_blank','noopener');});
  document.querySelector('.cart-footer').id='cart-footer';

  // Floating contact menu: open/close on tap, close on outside tap or Escape.
  const contactToggle=$('contact-toggle'),contactPopover=$('contact-popover');
  contactToggle.addEventListener('click',e=>{e.stopPropagation();const open=contactPopover.classList.toggle('open');contactPopover.setAttribute('aria-hidden',String(!open));contactToggle.setAttribute('aria-expanded',String(open));contactToggle.textContent=open?'×':'☎';});
  document.addEventListener('click',e=>{if(!e.target.closest('.contact-float-wrap')){contactPopover.classList.remove('open');contactPopover.setAttribute('aria-hidden','true');contactToggle.setAttribute('aria-expanded','false');contactToggle.textContent='☎';}});

  // Intro screen: cinematic automatic reveal; no customer action required.
  const intro=$('intro-screen');
  if(intro){
    document.body.classList.add('intro-playing');
    window.setTimeout(()=>{
      intro.classList.add('intro-hidden');
      document.body.classList.remove('intro-playing');
      window.setTimeout(()=>intro.remove(),950);
    },3600);
  }
  // Dark / light appearance toggle, persisted locally.
  const themeButton=$('theme-toggle');
  let theme='dark';
  document.documentElement.dataset.theme=theme;
  function syncTheme(){themeButton.setAttribute('aria-label',theme==='dark'?'فعال‌کردن حالت روشن':'فعال‌کردن حالت تاریک');themeButton.title=theme==='dark'?'حالت روشن':'حالت تاریک';}
  syncTheme();
  themeButton.addEventListener('click',()=>{theme=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem('leo-light-theme',theme);}catch(_){}syncTheme();});

  $('search-form').addEventListener('submit',e=>{
    e.preventDefault();searchTerm=$('search-input').value.trim().toLocaleLowerCase('fa');currentFilter='all';
    document.querySelectorAll('.filter-chip[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter==='all'));
    renderCatalog();$('catalog').scrollIntoView({behavior:'smooth'});
  });
  $('search-input').addEventListener('input',()=>{
    searchTerm=$('search-input').value.trim().toLocaleLowerCase('fa');
    if(searchTerm){currentFilter='all';document.querySelectorAll('.filter-chip[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter==='all'));}
    renderCatalog();
  });
  $('category-filters').addEventListener('click',e=>{
    const b=e.target.closest('[data-filter]');if(!b)return;
    currentFilter=b.dataset.filter;document.querySelectorAll('.filter-chip[data-filter]').forEach(x=>x.classList.toggle('active',x===b));
    renderCatalog();
  });
  $('load-more').addEventListener('click',loadMore);
  document.querySelectorAll('.category').forEach(a=>a.addEventListener('click',e=>{
    e.preventDefault();currentFilter=a.dataset.category;searchTerm='';$('search-input').value='';
    document.querySelectorAll('.filter-chip[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter===currentFilter));
    renderCatalog();$('catalog').scrollIntoView({behavior:'smooth'});
  }));
  // Duplicate the compact category rail for a seamless horizontal loop.
  const categoryRow=document.querySelector('.category-row');
  if(categoryRow && !categoryRow.dataset.loopReady){
    [...categoryRow.children].forEach(node=>{
      const clone=node.cloneNode(true);clone.setAttribute('aria-hidden','true');categoryRow.appendChild(clone);
    });
    categoryRow.dataset.loopReady='true';
    categoryRow.addEventListener('pointerdown',()=>categoryRow.classList.add('is-paused'));
    ['pointerup','pointercancel','pointerleave'].forEach(evt=>categoryRow.addEventListener(evt,()=>categoryRow.classList.remove('is-paused')));
  }
  // Hero slider: pause when hovered or when the browser tab is hidden.
  const slides=[...document.querySelectorAll('.hero-slide')],dots=[...document.querySelectorAll('.slider-dots button')];
  let active=0,sliderTimer=null;
  function showSlide(i){active=i;slides.forEach((s,n)=>s.classList.toggle('active',n===i));dots.forEach((d,n)=>d.classList.toggle('selected',n===i));}
  function startSlider(){clearInterval(sliderTimer);if(!document.hidden)sliderTimer=setInterval(()=>showSlide((active+1)%slides.length),6500);}
  dots.forEach((d,i)=>d.addEventListener('click',()=>{showSlide(i);startSlider();}));
  const hero=document.querySelector('.hero');hero.addEventListener('mouseenter',()=>clearInterval(sliderTimer));hero.addEventListener('mouseleave',startSlider);
  document.addEventListener('visibilitychange',()=>document.hidden?clearInterval(sliderTimer):startSlider());
  // Horizontal product album controls.
  // Mobile navigation.
  const menuButton=$('mobile-menu-toggle'),nav=$('nav-links');
  menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('menu-open');menuButton.setAttribute('aria-expanded',String(open));});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{if(a.dataset.menuFilter){currentFilter=a.dataset.menuFilter;searchTerm='';$('search-input').value='';document.querySelectorAll('.filter-chip[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter===currentFilter));renderCatalog();}nav.classList.remove('menu-open');menuButton.setAttribute('aria-expanded','false');contactPopover.classList.remove('open');}));

  // Header polish: compact on scroll, active navigation, and quick search shortcut.
  const siteHeader=$('site-header');
  let headerTick=false;
  window.addEventListener('scroll',()=>{
    if(headerTick)return;headerTick=true;
    requestAnimationFrame(()=>{
      siteHeader.classList.toggle('is-scrolled',window.scrollY>24);
      headerTick=false;
    });
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();$('search-input').focus();
    }
    if(e.key==='Escape'){
      nav.classList.remove('menu-open');menuButton.setAttribute('aria-expanded','false');
      
    }
  });
  const navAnchors=[...nav.querySelectorAll('a[href^="#"]')];
  const navSections=navAnchors.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if('IntersectionObserver'in window&&navSections.length){
    const navObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          navAnchors.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id));
        }
      });
    },{rootMargin:'-28% 0px -62% 0px',threshold:0});
    navSections.forEach(section=>navObserver.observe(section));
  }

  // Scroll reveal.
  if('IntersectionObserver'in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.1});
    document.querySelectorAll('.reveal-section').forEach(s=>observer.observe(s));
  }else document.querySelectorAll('.reveal-section').forEach(s=>s.classList.add('is-visible'));
  renderCart();syncCheckoutStage();renderFeatured();renderBestsellers();renderCatalog();loadStore();startSlider();
})();
