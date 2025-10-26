// Simple BeatStars-style front-end (no backend).
// - Loads beats from beats.json
// - Search / filter / sort
// - Audio players per card
// - Cart in localStorage
// - Checkout opens payment_link (per license) in new tabs

const state = {
  beats: [],
  filtered: [],
  cart: [],
};

const els = {
  grid: document.getElementById('beatsGrid'),
  search: document.getElementById('searchInput'),
  genre: document.getElementById('genreFilter'),
  sort: document.getElementById('sortSelect'),
  cartBtn: document.getElementById('cartButton'),
  cartDrawer: document.getElementById('cartDrawer'),
  closeCart: document.getElementById('closeCart'),
  cartItems: document.getElementById('cartItems'),
  cartTotal: document.getElementById('cartTotal'),
  cartCount: document.getElementById('cartCount'),
  checkoutStripe: document.getElementById('checkoutStripe'),
  checkoutPayPal: document.getElementById('checkoutPayPal'),
  toast: document.getElementById('toast'),
};

const currency = (n) => `$${n.toFixed(2)}`;

function showToast(msg){
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  setTimeout(()=> els.toast.classList.remove('show'), 1600);
}

function loadCart(){
  try{
    state.cart = JSON.parse(localStorage.getItem('beatstore_cart')||'[]');
  }catch{state.cart=[]}
  renderCart();
}
function saveCart(){
  localStorage.setItem('beatstore_cart', JSON.stringify(state.cart));
}

function cartAdd(item){
  state.cart.push(item);
  saveCart();
  renderCart();
  showToast('Added to cart');
}
function cartRemove(idx){
  state.cart.splice(idx,1);
  saveCart();
  renderCart();
}
function cartTotal(){
  return state.cart.reduce((s,i)=> s + (i.price||0), 0);
}
function renderCart(){
  els.cartItems.innerHTML='';
  state.cart.forEach((it, idx)=>{
    const row = document.createElement('div');
    row.className='cart-item';
    row.innerHTML = \`
      <img src="\${it.cover}" alt="cover"/>
      <div style="flex:1">
        <h4>\${it.title}</h4>
        <div class="muted">\${it.licenseLabel}</div>
      </div>
      <strong>\${currency(it.price)}</strong>
      <button class="icon-btn" aria-label="Remove">✕</button>
    \`;
    row.querySelector('button').addEventListener('click', ()=> cartRemove(idx));
    els.cartItems.appendChild(row);
  });
  els.cartTotal.textContent = currency(cartTotal());
  els.cartCount.textContent = String(state.cart.length);
}

function openCart(){ els.cartDrawer.classList.add('open'); }
function closeCart(){ els.cartDrawer.classList.remove('open'); }

async function loadBeats(){
  const res = await fetch('beats.json');
  const data = await res.json();
  state.beats = data.map((b, i)=> ({...b, index:i}));
  state.filtered = [...state.beats];
  renderGrid();
}

function matchQuery(b, q){
  const hay = (b.title + ' ' + b.genre + ' ' + (b.key||'') + ' ' + (b.bpm||'') + ' ' + (b.mood||[]).join(' ')).toLowerCase();
  return hay.includes(q.toLowerCase());
}

function applyFilters(){
  const q = els.search.value.trim();
  const g = els.genre.value;
  let arr = [...state.beats];
  if(q) arr = arr.filter(b=> matchQuery(b, q));
  if(g) arr = arr.filter(b=> b.genre === g);
  const sort = els.sort.value;
  if(sort === 'bpm-asc') arr.sort((a,b)=> (a.bpm||0) - (b.bpm||0));
  if(sort === 'bpm-desc') arr.sort((a,b)=> (b.bpm||0) - (a.bpm||0));
  if(sort === 'title-asc') arr.sort((a,b)=> a.title.localeCompare(b.title));
  if(sort === 'title-desc') arr.sort((a,b)=> b.title.localeCompare(a.title));
  // 'recent' fallback keeps original order (beats.json order)
  state.filtered = arr;
}

function renderGrid(){
  applyFilters();
  els.grid.innerHTML = '';
  state.filtered.forEach(b=>{
    const card = document.createElement('div');
    card.className = 'beat-card';
    const moods = (b.mood||[]).map(m=> \`<span class="tag">\${m}</span>\`).join('');
    card.innerHTML = \`
      <div class="beat-cover"><img src="\${b.cover}" alt="cover for \${b.title}"/></div>
      <div>
        <div class="beat-meta">
          <h3 class="beat-title">\${b.title}</h3>
          <div class="meta-row">
            <span>\${b.genre}</span>
            <span>•</span>
            <span>\${b.key||''}</span>
            <span>•</span>
            <span>\${b.bpm||'--'} BPM</span>
          </div>
          <div class="tags">\${moods}</div>
        </div>
        <div class="player">
          <audio controls preload="none" src="\${b.audio}"></audio>
        </div>
        <div class="card-actions">
          <button class="btn add-basic">Add Basic (\${currency(b.licenses.basic.price)})</button>
          <button class="btn add-premium">Premium (\${currency(b.licenses.premium.price)})</button>
          <button class="btn add-unlimited">Unlimited (\${currency(b.licenses.unlimited.price)})</button>
        </div>
      </div>
    \`;
    // Button handlers
    card.querySelector('.add-basic').addEventListener('click', ()=>{
      cartAdd({ id: b.id+'-basic', title: b.title, cover: b.cover, price: b.licenses.basic.price, license: 'basic', licenseLabel: b.licenses.basic.label, payment_link: b.licenses.basic.payment_link });
    });
    card.querySelector('.add-premium').addEventListener('click', ()=>{
      cartAdd({ id: b.id+'-premium', title: b.title, cover: b.cover, price: b.licenses.premium.price, license: 'premium', licenseLabel: b.licenses.premium.label, payment_link: b.licenses.premium.payment_link });
    });
    card.querySelector('.add-unlimited').addEventListener('click', ()=>{
      cartAdd({ id: b.id+'-unlimited', title: b.title, cover: b.cover, price: b.licenses.unlimited.price, license: 'unlimited', licenseLabel: b.licenses.unlimited.label, payment_link: b.licenses.unlimited.payment_link });
    });
    els.grid.appendChild(card);
  });
}

function handleCheckout(provider){
  // Open payment links in new tabs — one per item (simple approach).
  // Replace each item's payment_link in beats.json with your actual Stripe/PayPal link.
  if(state.cart.length === 0){
    showToast('Your cart is empty');
    return;
  }
  const missing = state.cart.filter(i => !i.payment_link);
  if(missing.length){
    alert('Some items do not have payment links set yet. Edit beats.json and add your Stripe/PayPal links.');
    return;
  }
  state.cart.forEach(i => {
    // Optional: choose provider-specific links if you add them
    window.open(i.payment_link, '_blank');
  });
  showToast('Opened checkout links in new tabs');
}

document.getElementById('year').textContent = new Date().getFullYear();

// Events
els.search.addEventListener('input', renderGrid);
els.genre.addEventListener('change', renderGrid);
els.sort.addEventListener('change', renderGrid);
els.cartBtn.addEventListener('click', openCart);
els.closeCart.addEventListener('click', closeCart);
els.checkoutStripe.addEventListener('click', ()=> handleCheckout('stripe'));
els.checkoutPayPal.addEventListener('click', ()=> handleCheckout('paypal'));

loadBeats();
loadCart();
