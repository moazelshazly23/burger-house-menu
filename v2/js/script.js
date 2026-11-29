/* Burger House — menu site */
const BRANCHES = [
  { id: 'shein', name: 'الشين', phone: '201016320125', display: '0101 632 0125', addr: 'طريق الشين بسيون، أمام البنك الزراعي' },
  { id: 'basyoun', name: 'بسيون', phone: '201099659003', display: '0109 965 9003', addr: 'شارع 23 يوليو، أمام مول الأندلس' }
];
const FEATURED = ['zinger-supreme', 'big-zinger', 'classic-beef', 'big-texas', 'candy-dynamite', 'meal-strips'];
const MEAL_PICK = ['meal-strips', 'meal-strips-big', 'meal-masahhab'];

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const money = (n) => n + ' ج.م';

let cart = [];
try { cart = JSON.parse(localStorage.getItem('bh-cart') || '[]'); } catch (e) { cart = []; }
let branch = localStorage.getItem('bh-branch') || 'shein';
let guest = localStorage.getItem('bh-guest') || '';
let note = '';

/* ---------- data helpers ---------- */
const ALL = [];
SECTIONS.forEach((sec) => {
  sec.items.forEach((it, i) => {
    ALL.push(Object.assign({}, it, {
      id: sec.id + ':' + i,
      secId: sec.id,
      secAr: sec.ar,
      secEn: sec.en,
      hasImg: !!it.img
    }));
  });
});
const bySlug = {};
ALL.forEach((it) => { if (it.img) bySlug[it.img.replace('.webp', '')] = it; });

function priceOf(it, sizeIdx) {
  if (it.sizes) return it.sizes[sizeIdx || 0].v;
  return it.price;
}

/* ---------- header / footer ---------- */
function header() {
  const links = [['المنيو', '#menu'], ['الوجبات', '#meals'], ['الفروع', '#branches'], ['أسئلة', '.faq']];
  $('#site-header').innerHTML = `
  <header class="header">
    <nav class="shell nav">
      <a class="brand" href="#home"><img src="img/logo.webp" alt="برجر هاوس"><span>برجر هاوس<small class="latin">BURGER HOUSE</small></span></a>
      <div class="navlinks">${links.map((l) => `<a href="${l[1]}">${l[0]}</a>`).join('')}</div>
      <button class="cart-trigger" aria-label="السلة">السلة <span>${cartCount()}</span></button>
      <a class="btn btn-primary order-link" href="#menu">اطلب</a>
      <button class="menu-toggle" aria-label="القائمة">☰</button>
    </nav>
  </header>
  <aside class="cart-drawer" aria-label="سلة الطلب">
    <div class="cart-head"><h2>طلبك</h2><button class="close-cart" aria-label="قفل">×</button></div>
    <div class="cart-items"></div>
    <div class="cart-total"></div>
  </aside>
  <div class="toast" role="status"></div>
  <button class="back-top" aria-label="أعلى الصفحة">↑</button>`;
}

function footer() {
  $('#site-footer').innerHTML = `
  <footer class="footer">
    <div class="shell">
      <div class="footer-top">
        <div>
          <a class="brand" href="#home"><img src="img/logo.webp" alt="برجر هاوس"><span>برجر هاوس<small class="latin">BURGER HOUSE</small></span></a>
          <p>طعم السعادة يبدأ من هنا. منيو برجر هاوس كامل — فرعين: الشين وبسيون.</p>
        </div>
        <div><h4>المنيو</h4>
          <a href="#bestsellers">الأكثر طلبًا</a>
          <a href="#meals">الوجبات</a>
          <a href="#menu">المنيو كامل</a>
        </div>
        <div><h4>الفروع</h4>
          <ul>
            <li>الشين — طريق الشين بسيون، أمام البنك الزراعي</li>
            <li><a href="tel:+201016320125">0101 632 0125</a></li>
            <li>بسيون — شارع 23 يوليو، أمام مول الأندلس</li>
            <li><a href="tel:+201099659003">0109 965 9003</a></li>
          </ul>
        </div>
        <div><h4>اطلب</h4>
          <ul>
            <li><a href="https://wa.me/201016320125" target="_blank" rel="noopener">واتساب الشين</a></li>
            <li><a href="https://wa.me/201099659003" target="_blank" rel="noopener">واتساب بسيون</a></li>
            <li><a href="#menu">اختار من المنيو</a></li>
          </ul>
        </div>
      </div>
      <div class="copyright">© 2026 برجر هاوس — كل الحقوق محفوظة.</div>
    </div>
  </footer>`;
}

/* ---------- cards ---------- */
function cardHTML(it) {
  const img = it.img ? `<div class="image"><img src="img/${it.img}" alt="${it.name}" loading="lazy"></div>` : '';
  let sizes = '';
  let priceLine = '';
  if (it.sizes) {
    sizes = `<div class="sizes">${it.sizes.map((s, i) => `<button type="button" class="${i === 0 ? 'active' : ''}" data-size="${i}" data-for="${it.id}">${s.k}<b>${s.v}</b></button>`).join('')}</div>`;
    priceLine = `<span class="price">${it.sizes[0].v}<small>ج.م</small></span>`;
  } else {
    priceLine = `<span class="price">${it.price}<small>ج.م</small></span>`;
  }
  return `<article class="product-card" data-card="${it.id}">
    ${img}
    <div class="card-copy">
      <span class="tag">${it.secAr}</span>
      <h3>${it.name}</h3>
      ${it.desc ? `<p>${it.desc}</p>` : ''}
      ${sizes}
      <div class="card-foot">${priceLine}
        <button class="add-btn" data-add="${it.id}" aria-label="أضف ${it.name}">+</button>
      </div>
    </div>
  </article>`;
}

function rowHTML(it) {
  const pr = it.sizes
    ? it.sizes.map((s) => s.v + '<small>' + s.k + '</small>').join(' / ')
    : it.price + '<small>ج.م</small>';
  return `<div class="prow">
    <div><span class="nm">${it.name}</span>${it.desc ? `<span class="ds">${it.desc}</span>` : ''}</div>
    <span class="dots"></span>
    <span class="pr">${pr}</span>
    <button class="add" data-add="${it.id}" aria-label="أضف ${it.name}">+</button>
  </div>`;
}

/* ---------- sections ---------- */
function renderFeatured() {
  const wrap = $('.featured-products');
  if (!wrap) return;
  wrap.innerHTML = FEATURED.map((s) => bySlug[s]).filter(Boolean).map(cardHTML).join('');
}

function renderMeals() {
  const wrap = $('.offer-row');
  if (!wrap) return;
  const meals = MEAL_PICK.map((s) => bySlug[s]).filter(Boolean);
  wrap.innerHTML = meals.map((it, i) => `<article class="${i === 1 ? 'best' : ''}">
    ${i === 1 ? '<label>الأشهر</label>' : ''}
    <span>0${i + 1}</span>
    <h3>${it.name}</h3>
    <p>${it.desc || ''}</p>
    <strong>${money(it.price)}</strong>
  </article>`).join('');
}

function blockHTML(sec) {
  const grid = sec.type === 'grid';
  const body = grid
    ? `<div class="product-grid">${sec.items.map((it, i) => cardHTML(ALL.find((a) => a.id === sec.id + ':' + i))).join('')}</div>`
    : `<div class="plist">${sec.items.map((it, i) => rowHTML(ALL.find((a) => a.id === sec.id + ':' + i))).join('')}</div>`;
  return `<div class="mblock" id="s-${sec.id}" data-sec="${sec.id}">
    <div class="mblock-head"><h3>${sec.ar}</h3><span class="en">${sec.en}</span><span class="cnt">${sec.items.length} صنف</span></div>
    ${sec.note ? `<p class="note">${sec.note}</p>` : ''}
    ${body}
  </div>`;
}

function renderMenu() {
  $('.menu-blocks').innerHTML = SECTIONS.map(blockHTML).join('');
  $('.filters').innerHTML = ['<button class="active" data-filter="all">الكل</button>']
    .concat(SECTIONS.map((s) => `<button data-filter="${s.id}">${s.ar}</button>`)).join('');
}

/* ---------- filter + search ---------- */
function applyFilter() {
  const active = $('.filters .active');
  const cat = active ? active.dataset.filter : 'all';
  const q = ($('#product-search').value || '').trim().toLowerCase();
  let shown = 0;
  $$('.mblock').forEach((block) => {
    const sec = SECTIONS.find((s) => s.id === block.dataset.sec);
    const catOk = cat === 'all' || sec.id === cat;
    let visibleItems = 0;
    block.querySelectorAll('[data-card]').forEach((card) => {
      const it = ALL.find((a) => a.id === card.dataset.card);
      const ok = catOk && (!q || (it.name + ' ' + (it.desc || '')).toLowerCase().includes(q));
      card.style.display = ok ? '' : 'none';
      if (ok) visibleItems++;
    });
    block.querySelectorAll('.prow').forEach((row) => {
      const it = ALL.find((a) => a.id === row.querySelector('[data-add]').dataset.add);
      const ok = catOk && (!q || (it.name + ' ' + (it.desc || '')).toLowerCase().includes(q));
      row.style.display = ok ? '' : 'none';
      if (ok) visibleItems++;
    });
    block.style.display = visibleItems ? '' : 'none';
    shown += visibleItems;
  });
  $('.no-results').hidden = shown > 0;
  $('.results-label').textContent = shown ? `${shown} صنف` : '';
}

/* ---------- cart ---------- */
function cartCount() { return cart.reduce((a, x) => a + x.qty, 0); }
function save() {
  localStorage.setItem('bh-cart', JSON.stringify(cart));
  const t = $('.cart-trigger span');
  if (t) t.textContent = cartCount();
  renderCart();
}
function add(id, sizeIdx) {
  const it = ALL.find((x) => x.id === id);
  if (!it) return;
  const si = sizeIdx || 0;
  const key = id + (it.sizes ? '#' + si : '');
  const price = priceOf(it, si);
  const label = it.sizes ? it.sizes[si].k : '';
  const found = cart.find((x) => x.key === key);
  if (found) found.qty++;
  else cart.push({ key, id, name: it.name, price, size: label, img: it.img || '', qty: 1 });
  save();
  toast(`${it.name}${label ? ' (' + label + ')' : ''} اتضاف للسلة`);
}

function renderCart() {
  const list = $('.cart-items');
  const total = $('.cart-total');
  if (!list) return;
  if (!cart.length) {
    list.innerHTML = '<p class="empty-cart">السلة فاضية — اختار من المنيو.</p>';
    total.innerHTML = '';
    return;
  }
  list.innerHTML = cart.map((x) => `<div class="cart-item">
    ${x.img ? `<img src="img/${x.img}" alt="${x.name}">` : '<div></div>'}
    <div><b>${x.name}</b>${x.size ? ` <span class="sz">${x.size}</span>` : ''}<small>${money(x.price)}</small>
      <div class="qty"><button data-qty="-" data-key="${x.key}" aria-label="أقل">−</button><span>${x.qty}</span><button data-qty="+" data-key="${x.key}" aria-label="أكتر">+</button></div>
    </div>
    <button class="remove" data-remove="${x.key}" aria-label="شيل">×</button>
  </div>`).join('');
  const subtotal = cart.reduce((a, x) => a + x.price * x.qty, 0);
  total.innerHTML = `
    <div class="total-line"><span>المجموع</span><strong>${money(subtotal)}</strong></div>
    <div class="cart-checkout">
      <label>الفرع</label>
      <div class="branches-pick">${BRANCHES.map((b) => `<button data-branch="${b.id}" class="${branch === b.id ? 'active' : ''}">${b.name}</button>`).join('')}</div>
      <label>الاسم</label>
      <input id="guest-name" value="${guest.replace(/"/g, '&quot;')}" placeholder="اسمك">
      <label>ملاحظات</label>
      <textarea id="guest-note" placeholder="مثلاً: من غير بصل، العنوان...">${note}</textarea>
      <button class="wa-btn" id="send-wa">ابعت الطلب على واتساب</button>
      <div class="cart-actions"><button class="clear-cart">فضّي السلة</button></div>
    </div>`;
  bindCartFields();
}

function bindCartFields() {
  const nameEl = $('#guest-name');
  const noteEl = $('#guest-note');
  if (nameEl) nameEl.oninput = () => { guest = nameEl.value; localStorage.setItem('bh-guest', guest); };
  if (noteEl) noteEl.oninput = () => { note = noteEl.value; };
  $$('.branches-pick button').forEach((b) => {
    b.onclick = () => { branch = b.dataset.branch; localStorage.setItem('bh-branch', branch); renderCart(); };
  });
  const wa = $('#send-wa');
  if (wa) wa.onclick = sendWhatsApp;
}

function sendWhatsApp() {
  if (!cart.length) return;
  const b = BRANCHES.find((x) => x.id === branch) || BRANCHES[0];
  const lines = cart.map((x) => `• ${x.name}${x.size ? ' (' + x.size + ')' : ''} × ${x.qty} — ${x.price * x.qty} ج.م`);
  const subtotal = cart.reduce((a, x) => a + x.price * x.qty, 0);
  let msg = 'طلب من منيو برجر هاوس\n\n' + lines.join('\n') + `\n\nالمجموع: ${subtotal} ج.م\nالفرع: ${b.name}`;
  if (guest.trim()) msg += `\nالاسم: ${guest.trim()}`;
  if (note.trim()) msg += `\nملاحظات: ${note.trim()}`;
  const url = `https://wa.me/${b.phone}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
  toast('الطلب اتفتح على واتساب ' + b.name);
}

let toastTimer;
function toast(msg) {
  const el = $('.toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- events ---------- */
function bind() {
  document.addEventListener('click', (e) => {
    const sizeBtn = e.target.closest('[data-size]');
    if (sizeBtn) {
      const card = sizeBtn.closest('[data-card]');
      card.querySelectorAll('[data-size]').forEach((x) => x.classList.remove('active'));
      sizeBtn.classList.add('active');
      const it = ALL.find((a) => a.id === sizeBtn.dataset.for);
      const p = card.querySelector('.price');
      if (p && it.sizes) p.innerHTML = it.sizes[+sizeBtn.dataset.size].v + '<small>ج.م</small>';
      return;
    }
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      const card = addBtn.closest('[data-card]');
      const sel = card ? card.querySelector('[data-size].active') : null;
      add(addBtn.dataset.add, sel ? +sel.dataset.size : 0);
      return;
    }
    if (e.target.closest('.cart-trigger')) { $('.cart-drawer').classList.add('open'); renderCart(); }
    if (e.target.closest('.close-cart')) $('.cart-drawer').classList.remove('open');
    if (e.target.closest('.menu-toggle')) { $('.navlinks').classList.toggle('open'); $('.header').classList.toggle('menu-visible'); }
    const q = e.target.closest('[data-qty]');
    if (q) {
      const x = cart.find((c) => c.key === q.dataset.key);
      if (x) { x.qty += q.dataset.qty === '+' ? 1 : -1; if (x.qty < 1) cart = cart.filter((c) => c !== x); save(); }
    }
    const rem = e.target.closest('[data-remove]');
    if (rem) { cart = cart.filter((c) => c.key !== rem.dataset.remove); save(); }
    if (e.target.closest('.clear-cart')) { cart = []; save(); toast('السلة اتفضّت'); }
    if (e.target.closest('.back-top')) window.scrollTo({ top: 0, behavior: 'smooth' });
    const chip = e.target.closest('.filters button');
    if (chip) {
      $$('.filters button').forEach((b) => b.classList.remove('active'));
      chip.classList.add('active');
      applyFilter();
    }
  });
  const search = $('#product-search');
  if (search) search.addEventListener('input', applyFilter);
  window.addEventListener('scroll', () => {
    const h = $('.header'); const bt = $('.back-top');
    if (h) h.classList.toggle('scrolled', scrollY > 30);
    if (bt) bt.classList.toggle('visible', scrollY > 450);
  });
}

function counter() {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target; const target = +el.dataset.target; const start = performance.now();
    const run = (t) => {
      el.textContent = Math.min(target, Math.floor(((t - start) / 900) * target));
      if (t - start < 900) requestAnimationFrame(run); else el.textContent = target;
    };
    requestAnimationFrame(run);
    io.unobserve(el);
  }));
  $$('.counter').forEach((x) => io.observe(x));
  // safety net: if the observer never fired, land the final numbers
  setTimeout(() => {
    $$('.counter').forEach((el) => {
      if (!+el.textContent) el.textContent = el.dataset.target;
    });
  }, 2600);
}

/* ---------- init ---------- */
header();
footer();
renderFeatured();
renderMeals();
renderMenu();
renderCart();
bind();
counter();
applyFilter();
