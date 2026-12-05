/* Simple — one-page burger ordering.
   Plain JS, no build step. Edit MENU and TAX_RATE below; connect submitOrder() to a real backend. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- config
  const CURRENCY = '$';
  const TAX_RATE = 0.08;
  // Menu names, descriptions and prices are placeholders: replace with the client's real menu.
  const MENU = [
    { id: 'hen',   cat: 'burgers', kind: 'chicken', name: 'THE HOT HEN', desc: 'Crispy fried chicken, hot honey, slaw, pickles.',  price: 8.50 },
    { id: 'yard',  cat: 'burgers', kind: 'chicken', name: 'YARDBIRD',    desc: 'Grilled chicken, lettuce, tomato, garlic mayo.',   price: 7.90 },
    { id: 'royal', cat: 'burgers', kind: 'beef',    name: 'THE ROYAL',   desc: 'Double smash beef, cheddar, onions, house sauce.', price: 9.90 },
    { id: 'blue',  cat: 'burgers', kind: 'beef',    name: 'BIG BLUE',    desc: 'Beef patty, blue cheese, caramelised onion.',      price: 10.50 },
    { id: 'cola',   cat: 'drinks', kind: 'soda', label: 'COLA',   name: 'COLA',        desc: 'The classic. Ice cold, 16 oz.',     price: 2.50 },
    { id: 'lime',   cat: 'drinks', kind: 'soda', label: 'LIME',   name: 'LEMON-LIME',  desc: 'Crisp, fizzy, citrus. 16 oz.',      price: 2.50 },
    { id: 'orange', cat: 'drinks', kind: 'soda', label: 'ORANGE', name: 'ORANGE FIZZ', desc: 'Sunny orange soda. 16 oz.',         price: 2.50 },
    { id: 'root',   cat: 'drinks', kind: 'soda', label: 'ROOT',   name: 'ROOT BEER',   desc: 'Creamy vanilla, old-school. 16 oz.', price: 2.50 }
  ];

  /** Send the order somewhere real (API, email service, WhatsApp link...). Must return a Promise. */
  function submitOrder(order) {
    // TODO: replace with a real request, e.g.
    // return fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });
    console.info('Order placed (demo only):', order);
    return Promise.resolve();
  }

  // ---------------------------------------------------------------- state
  const state = { tab: 'burgers', qty: {}, placed: false, checkout: false, customer: null, orderNo: newOrderNo(), open: false };

  // ---------------------------------------------------------------- elements
  const $ = (sel) => document.querySelector(sel);
  const el = {
    grid: $('#menuGrid'), tabs: document.querySelectorAll('.tab'),
    scene: $('#scene'), bubble: $('#bubble'), status: $('#statusText'), ticketNo: $('#ticketNo'),
    stage: $('#stage'), stageWrap: $('#stageWrap'),
    unit: $('#printerUnit'), printer: $('#printer'), toggle: $('#receiptToggle'), printerCount: $('#printerCount'),
    orderNo: $('#orderNo'), orderTime: $('#orderTime'), itemCount: $('#itemCount'),
    empty: $('#emptyMsg'), lines: $('#lines'), subtotal: $('#subtotal'), tax: $('#tax'), total: $('#total'),
    placeBtn: $('#placeBtn'), stamp: $('#stamp'),
    form: $('#checkoutForm'), back: $('#checkoutBack'), addressField: $('#addressField'),
    orderType: $('#orderType'), customer: $('#customerInfo'), rcptName: $('#rcptName'), rcptPay: $('#rcptPay'), rcptNote: $('#rcptNote')
  };

  // ---------------------------------------------------------------- helpers
  function newOrderNo() { return '#' + String(Math.floor(1000 + Math.random() * 9000)); }
  const money = (n) => CURRENCY + n.toFixed(2);
  const qtyOf = (id) => state.qty[id] || 0;
  const count = () => MENU.reduce((a, m) => a + qtyOf(m.id), 0);
  const subtotal = () => MENU.reduce((a, m) => a + qtyOf(m.id) * m.price, 0);
  function clock() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  // ---------------------------------------------------------------- illustrations
  const BUN_TOP = '<path d="M34 52 Q44 60 54 52 Q64 60 74 52 Q84 60 94 52 Q104 60 114 52 Q124 60 134 52 Q144 60 154 52 Q164 60 166 52 L166 50 L34 50 Z" fill="#FFFDF2" stroke="#00267D" stroke-width="3"/><path d="M40 50 Q40 14 100 14 Q160 14 160 50 Z" fill="#F4E11B" stroke="#00267D" stroke-width="4"/><g fill="#00267D"><ellipse cx="80" cy="30" rx="3.5" ry="2"/><ellipse cx="100" cy="24" rx="3.5" ry="2"/><ellipse cx="120" cy="30" rx="3.5" ry="2"/><ellipse cx="92" cy="40" rx="3.5" ry="2"/><ellipse cx="112" cy="40" rx="3.5" ry="2"/></g>';
  const BUN_BOTTOM = '<path d="M40 80 H160 Q160 94 146 94 H54 Q40 94 40 80 Z" fill="#F4E11B" stroke="#00267D" stroke-width="4"/>';
  const ART = {
    beef: () => '<svg viewBox="30 8 140 90" aria-hidden="true">' + BUN_BOTTOM +
      '<rect x="36" y="58" width="128" height="20" rx="10" fill="#001A57" stroke="#F4E11B" stroke-width="3"/>' +
      '<polygon points="38,58 162,58 150,72 130,62 110,74 92,62 70,72 50,62" fill="#F4E11B" stroke="#00267D" stroke-width="3" stroke-linejoin="round"/>' + BUN_TOP + '</svg>',
    chicken: () => '<svg viewBox="30 8 140 90" aria-hidden="true">' + BUN_BOTTOM +
      '<path d="M36 66 Q40 55 54 57 Q62 50 74 56 Q86 49 98 55 Q110 49 122 55 Q134 49 146 56 Q160 54 164 66 Q162 80 146 78 Q134 84 122 79 Q110 84 98 79 Q86 84 74 79 Q62 84 52 78 Q38 80 36 66 Z" fill="#F4E11B" stroke="#00267D" stroke-width="3"/>' +
      '<g fill="#00267D"><circle cx="60" cy="67" r="2"/><circle cx="84" cy="64" r="2"/><circle cx="108" cy="69" r="2"/><circle cx="132" cy="64" r="2"/><circle cx="150" cy="69" r="2"/></g>' + BUN_TOP + '</svg>',
    soda: (m) => '<svg viewBox="40 0 120 100" aria-hidden="true">' +
      '<line x1="104" y1="30" x2="122" y2="2" stroke="#00267D" stroke-width="10" stroke-linecap="round"/><line x1="104" y1="30" x2="122" y2="2" stroke="#FFFDF2" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M76 36 H124 L116 96 H84 Z" fill="#FFFDF2" stroke="#00267D" stroke-width="4" stroke-linejoin="round"/>' +
      '<rect x="70" y="26" width="60" height="11" rx="5" fill="#F4E11B" stroke="#00267D" stroke-width="3"/>' +
      '<path d="M79 54 H121 L118 78 H82 Z" fill="#F4E11B" stroke="#00267D" stroke-width="3"/>' +
      '<text x="100" y="71" text-anchor="middle" font-family="Anton, sans-serif" font-size="12" fill="#0035AD">' + m.label + '</text>' +
      '<circle cx="58" cy="80" r="4" fill="none" stroke="#FFFDF2" stroke-width="2"><animate attributeName="cy" values="86;30" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2.4s" repeatCount="indefinite"/></circle>' +
      '<circle cx="144" cy="80" r="3" fill="none" stroke="#FFFDF2" stroke-width="2"><animate attributeName="cy" values="90;36" dur="1.9s" begin=".6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.9s" begin=".6s" repeatCount="indefinite"/></circle></svg>'
  };
  const ICON_MINUS = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><line x1="3" y1="9" x2="15" y2="9" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
  const ICON_PLUS = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><line x1="3" y1="9" x2="15" y2="9" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><line x1="9" y1="3" x2="9" y2="15" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';

  // ---------------------------------------------------------------- menu
  function renderMenu() {
    el.tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.tab === state.tab)));
    el.grid.innerHTML = MENU.filter((m) => m.cat === state.tab).map((m) =>
      '<article class="card" data-id="' + m.id + '">' +
        '<div class="card-top"><span class="tag">' + (m.cat === 'drinks' ? 'SODA' : m.kind.toUpperCase()) + '</span><span class="price">' + money(m.price) + '</span></div>' +
        '<div class="card-art">' + ART[m.kind](m) + '</div>' +
        '<h2 class="card-name">' + m.name + '</h2>' +
        '<p class="card-desc">' + m.desc + '</p>' +
        '<div class="card-actions">' +
          '<button type="button" class="add-btn" data-act="add">ADD TO ORDER +</button>' +
          '<div class="stepper" hidden>' +
            '<button type="button" class="step" data-act="sub" aria-label="Remove one ' + m.name + '">' + ICON_MINUS + '</button>' +
            '<span class="qty" aria-live="polite"></span>' +
            '<button type="button" class="step" data-act="add" aria-label="Add one ' + m.name + '">' + ICON_PLUS + '</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    ).join('');
    MENU.forEach(syncCard);
  }

  function syncCard(m) {
    const card = el.grid.querySelector('[data-id="' + m.id + '"]');
    if (!card) return;
    const n = qtyOf(m.id);
    card.querySelector('.add-btn').hidden = n > 0;
    card.querySelector('.stepper').hidden = n === 0;
    card.querySelector('.qty').textContent = n + ' IN ORDER';
  }

  function change(id, delta) {
    if (state.placed) return;
    const m = MENU.find((x) => x.id === id);
    const before = qtyOf(id);
    const after = Math.max(0, before + delta);
    if (after === before) return;
    state.qty[id] = after;

    // keep keyboard focus on a sensible control when add/stepper swap
    const card = el.grid.querySelector('[data-id="' + id + '"]');
    syncCard(m);
    if (card) {
      if (before === 0 && after > 0) card.querySelector('.step[data-act="add"]').focus();
      if (after === 0) card.querySelector('.add-btn').focus();
    }
    renderReceipt(id, delta > 0);
  }

  // ---------------------------------------------------------------- receipt
  function renderReceipt(changedId, added) {
    const n = count();
    const sub = subtotal();
    const tax = sub * TAX_RATE;
    const countTxt = n + (n === 1 ? ' ITEM' : ' ITEMS');

    el.orderNo.textContent = state.orderNo;
    el.orderTime.textContent = clock();
    el.itemCount.textContent = countTxt;
    el.printerCount.textContent = '· ' + countTxt;
    el.empty.hidden = n > 0;
    el.subtotal.textContent = money(sub);
    el.tax.textContent = money(tax);
    el.total.textContent = money(sub + tax);
    el.placeBtn.disabled = n === 0 && !state.placed;
    el.placeBtn.textContent = state.placed ? 'START A NEW ORDER' : state.checkout ? 'CONFIRM ORDER' : 'PLACE ORDER →';
    if (state.checkout && n === 0) closeCheckout();
    renderCustomer();

    // update lines in place so only new lines "print"
    const existing = new Map([...el.lines.children].map((li) => [li.dataset.id, li]));
    MENU.forEach((m) => {
      const q = qtyOf(m.id);
      let li = existing.get(m.id);
      if (q === 0) { if (li) li.remove(); return; }
      if (!li) {
        li = document.createElement('li');
        li.className = 'line feed';
        li.dataset.id = m.id;
        li.innerHTML = '<span class="q"></span><span class="n"></span><span class="amt"></span>';
      } else if (m.id === changedId) {
        li.classList.remove('feed', 'bump'); void li.offsetWidth; li.classList.add('bump');
      }
      li.querySelector('.q').textContent = q + '×';
      li.querySelector('.n').textContent = m.name;
      li.querySelector('.amt').textContent = (q * m.price).toFixed(2);
      el.lines.appendChild(li); // keeps menu order
    });

    if (changedId) {
      el.printer.classList.remove('printing'); void el.printer.offsetWidth; el.printer.classList.add('printing');
    }
    fitStage();
  }

  // ---------------------------------------------------------------- checkout form
  function formData() {
    const f = el.form.elements;
    return {
      type: f.type.value,
      name: f.name.value.trim(),
      phone: f.phone.value.trim(),
      address: f.type.value === 'DELIVERY' ? f.address.value.trim() : '',
      payment: f.payment.value,
      notes: f.notes.value.trim()
    };
  }

  function syncOrderType() {
    const delivery = el.form.elements.type.value === 'DELIVERY';
    el.addressField.hidden = !delivery;
    el.form.elements.address.required = delivery;
    renderCustomer();
  }

  function renderCustomer() {
    const show = state.checkout || state.placed;
    el.customer.hidden = !show;
    if (!show) { el.orderType.textContent = 'TAKEAWAY'; return; }
    const d = state.customer || formData();
    el.orderType.textContent = d.type;
    el.rcptName.textContent = (d.name || '—').toUpperCase();
    el.rcptPay.textContent = d.payment;
    el.rcptNote.hidden = !d.notes;
    el.rcptNote.textContent = 'NOTE: ' + d.notes;
  }

  function openCheckout() {
    state.checkout = true;
    el.form.hidden = false;
    el.stage.classList.add('checking');
    document.body.classList.add('checking');
    setOpen(!mobile.matches); // on mobile keep the sheet small so the form has room
    renderReceipt();
    el.form.elements.name.focus({ preventScroll: true });
    if (!mobile.matches) el.form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function closeCheckout() {
    state.checkout = false;
    el.form.hidden = true;
    el.form.classList.remove('tried');
    el.stage.classList.remove('checking');
    document.body.classList.remove('checking');
    el.placeBtn.textContent = state.placed ? 'START A NEW ORDER' : 'PLACE ORDER →';
    renderCustomer();
    fitStage();
  }

  /** Validates the form; returns true when it is OK to send. */
  function validCheckout() {
    el.form.classList.add('tried');
    if (el.form.checkValidity()) return true;
    const bad = el.form.querySelector(':invalid');
    if (bad) bad.focus();
    return false;
  }

  // ---------------------------------------------------------------- order flow
  function placeOrder() {
    if (count() === 0) return;
    if (!state.checkout) { openCheckout(); return; }
    if (!validCheckout()) return;
    const customer = formData();
    const order = {
      orderNo: state.orderNo,
      time: new Date().toISOString(),
      customer,
      items: MENU.filter((m) => qtyOf(m.id) > 0).map((m) => ({ id: m.id, name: m.name, qty: qtyOf(m.id), price: m.price })),
      subtotal: +subtotal().toFixed(2),
      tax: +(subtotal() * TAX_RATE).toFixed(2),
      total: +(subtotal() * (1 + TAX_RATE)).toFixed(2)
    };
    el.placeBtn.disabled = true;
    submitOrder(order).then(() => {
      state.placed = true;
      state.customer = customer;
      closeCheckout();
      el.scene.classList.add('placed');
      el.ticketNo.textContent = state.orderNo;
      el.bubble.hidden = false;
      el.stamp.hidden = false;
      el.status.textContent = 'ORDER ' + state.orderNo + ' ON THE GRILL';
      setOpen(true);
      renderReceipt();
    }).catch(() => {
      el.placeBtn.disabled = false;
      alert('Sorry, the order did not go through. Please try again.');
    });
  }

  function newOrder() {
    state.placed = false;
    state.customer = null;
    state.qty = {};
    el.form.reset();
    syncOrderType();
    state.orderNo = newOrderNo();
    el.scene.classList.remove('placed');
    el.bubble.hidden = true;
    el.stamp.hidden = true;
    el.status.textContent = 'GRILL IS HOT · TAKING ORDERS';
    el.lines.innerHTML = '';
    setOpen(false);
    renderMenu();
    renderReceipt();
  }

  function setOpen(open) {
    state.open = open;
    el.unit.classList.toggle('open', open);
    el.toggle.setAttribute('aria-expanded', String(open));
    el.toggle.textContent = open ? 'HIDE RECEIPT ▾' : 'VIEW RECEIPT ▴';
  }

  // ---------------------------------------------------------------- responsive scene
  const mobile = window.matchMedia('(max-width: 1099px)');
  function fitStage() {
    if (mobile.matches) {
      el.scene.setAttribute('viewBox', '0 110 520 290');
      el.stage.style.removeProperty('--stage-scale');
      el.stageWrap.style.height = '';
      return;
    }
    el.scene.setAttribute('viewBox', '0 0 520 600');
    const scale = Math.min(1, el.stageWrap.clientWidth / el.stage.offsetWidth);
    el.stage.style.setProperty('--stage-scale', scale.toFixed(3));
    el.stageWrap.style.height = Math.ceil(el.stage.offsetHeight * scale) + 'px';
  }

  // ---------------------------------------------------------------- events
  el.tabs.forEach((t) => t.addEventListener('click', () => {
    if (state.tab === t.dataset.tab) return;
    state.tab = t.dataset.tab;
    renderMenu();
  }));
  el.grid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const id = btn.closest('.card').dataset.id;
    change(id, btn.dataset.act === 'add' ? 1 : -1);
  });
  el.placeBtn.addEventListener('click', () => (state.placed ? newOrder() : placeOrder()));
  el.toggle.addEventListener('click', () => setOpen(!state.open));
  el.back.addEventListener('click', closeCheckout);
  el.form.addEventListener('submit', (e) => { e.preventDefault(); placeOrder(); });
  el.form.addEventListener('change', (e) => { if (e.target.name === 'type') syncOrderType(); else renderCustomer(); });
  el.form.addEventListener('input', renderCustomer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.checkout) closeCheckout(); });
  window.addEventListener('resize', fitStage);
  if (mobile.addEventListener) mobile.addEventListener('change', fitStage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitStage);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches && el.scene.pauseAnimations) {
    el.scene.pauseAnimations();
  }
  setInterval(() => { el.orderTime.textContent = clock(); }, 30000);

  // ---------------------------------------------------------------- go
  renderMenu();
  renderReceipt();
})();
