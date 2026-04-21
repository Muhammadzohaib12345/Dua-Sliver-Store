/* ============================================================
   SILVER JEWELS - Main JavaScript
   ============================================================ */

// ─── CART STATE ───────────────────────────────
const cart = {
  items: JSON.parse(localStorage.getItem('sj_cart') || '[]'),
  
  save() {
    localStorage.setItem('sj_cart', JSON.stringify(this.items));
    this.updateUI();
  },
  
  add(product) {
    const existing = this.items.find(i => i.id === product.id && i.size === product.size);
    if (existing) {
      existing.qty += product.qty || 1;
    } else {
      this.items.push({ ...product, qty: product.qty || 1 });
    }
    this.save();
    showToast(`${product.name} added to cart ✓`);
    openCart();
  },
  
  remove(id, size) {
    this.items = this.items.filter(i => !(i.id === id && i.size === size));
    this.save();
  },
  
  updateQty(id, size, delta) {
    const item = this.items.find(i => i.id === id && i.size === size);
    if (item) {
      item.qty = Math.max(1, item.qty + delta);
      this.save();
    }
  },
  
  total() {
    return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  },
  
  count() {
    return this.items.reduce((sum, i) => sum + i.qty, 0);
  },
  
  updateUI() {
    // Update cart count badges
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = this.count();
      el.style.display = this.count() > 0 ? 'flex' : 'none';
    });
    
    // Render cart items
    renderCartItems();
  }
};

// ─── PRELOADER ───────────────────────────────
window.addEventListener('load', () => {
  setTimeout(() => {
    const preloader = document.getElementById('preloader');
    if (preloader) preloader.classList.add('hidden');
  }, 800);
});

// ─── NAVBAR SCROLL ───────────────────────────
const navbar = document.querySelector('.navbar');
if (navbar) {
  const isLightPage = navbar.classList.contains('light-nav');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
      if (!isLightPage) navbar.classList.remove('light');
    } else {
      navbar.classList.remove('scrolled');
      if (isLightPage) navbar.classList.add('light');
    }
  });
}

// ─── MOBILE NAV ──────────────────────────────
const hamburger = document.querySelector('.hamburger');
const mobileNav = document.querySelector('.mobile-nav');

if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
    document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
  });
  
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ─── CART SIDEBAR ────────────────────────────
function openCart() {
  document.querySelector('.cart-overlay')?.classList.add('open');
  document.querySelector('.cart-sidebar')?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.querySelector('.cart-overlay')?.classList.remove('open');
  document.querySelector('.cart-sidebar')?.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('.cart-btn').forEach(btn => {
  btn.addEventListener('click', openCart);
});

document.querySelector('.cart-overlay')?.addEventListener('click', closeCart);
document.querySelector('.cart-close')?.addEventListener('click', closeCart);

function renderCartItems() {
  const container = document.querySelector('.cart-items');
  const subtotal = document.querySelector('.cart-subtotal-amount');
  if (!container) return;
  
  if (cart.items.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <i class="fas fa-shopping-bag"></i>
        <p>Your cart is empty</p>
      </div>`;
    if (subtotal) subtotal.textContent = 'Rs 0';
    return;
  }
  
  container.innerHTML = cart.items.map(item => `
    <div class="cart-item">
      <img class="cart-item-img" src="${item.img}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=200&q=80'">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">Rs ${item.price.toLocaleString()} ${item.size ? '· Size: ' + item.size : ''}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="cart.updateQty('${item.id}','${item.size}',-1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="cart.updateQty('${item.id}','${item.size}',1)">+</button>
          <span class="cart-item-remove" onclick="cart.remove('${item.id}','${item.size}')">Remove</span>
        </div>
      </div>
    </div>
  `).join('');
  
  if (subtotal) subtotal.textContent = `Rs ${cart.total().toLocaleString()}`;
}

// ─── SCROLL REVEAL ───────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ─── MARQUEE DUPLICATE ───────────────────────
const marqueeTrack = document.querySelector('.marquee-track');
if (marqueeTrack) {
  marqueeTrack.innerHTML += marqueeTrack.innerHTML;
}

// ─── TOAST NOTIFICATION ──────────────────────
function showToast(message) {
  const container = document.querySelector('.toast-container') || createToastContainer();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function createToastContainer() {
  const div = document.createElement('div');
  div.className = 'toast-container';
  document.body.appendChild(div);
  return div;
}

// ─── FILTER TABS ─────────────────────────────
document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', function() {
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    this.classList.add('active');
    
    const cat = this.dataset.cat;
    const cards = document.querySelectorAll('.product-card[data-cat]');
    cards.forEach(card => {
      if (cat === 'all' || card.dataset.cat === cat) {
        card.style.display = '';
        card.style.animation = 'fadeIn 0.4s ease';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// ─── PRODUCT GALLERY THUMB ───────────────────
document.querySelectorAll('.product-thumb').forEach(thumb => {
  thumb.addEventListener('click', function() {
    document.querySelectorAll('.product-thumb').forEach(t => t.classList.remove('active'));
    this.classList.add('active');
    const mainImg = document.querySelector('.product-main-img');
    if (mainImg) {
      mainImg.style.opacity = '0';
      mainImg.style.transform = 'scale(0.97)';
      setTimeout(() => {
        mainImg.src = this.src;
        mainImg.style.opacity = '1';
        mainImg.style.transform = 'scale(1)';
      }, 200);
      mainImg.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    }
  });
});

// ─── SIZE SELECT ─────────────────────────────
document.querySelectorAll('.size-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    const group = this.closest('.size-options');
    group?.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
    this.classList.add('active');
  });
});

// ─── QTY CONTROLS (Detail Page) ──────────────
const qtyDisplay = document.querySelector('.detail-qty-display');
const qtyMinus = document.querySelector('.detail-qty-minus');
const qtyPlus  = document.querySelector('.detail-qty-plus');

if (qtyDisplay && qtyMinus && qtyPlus) {
  let qty = 1;
  qtyMinus.addEventListener('click', () => { qty = Math.max(1, qty - 1); qtyDisplay.textContent = qty; });
  qtyPlus.addEventListener('click',  () => { qty++; qtyDisplay.textContent = qty; });
}

// ─── ADD TO CART BUTTONS ─────────────────────
document.querySelectorAll('.add-to-cart').forEach(btn => {
  btn.addEventListener('click', function(e) {
    e.preventDefault(); e.stopPropagation();
    const card = this.closest('[data-product]') || this.closest('.product-card');
    if (!card) return;
    
    const selectedSize = card.querySelector('.size-btn.active')?.textContent || '';
    cart.add({
      id:    card.dataset.id || Math.random().toString(36).substr(2, 9),
      name:  card.dataset.name || card.querySelector('.product-name')?.textContent || 'Product',
      price: parseInt(card.dataset.price) || 0,
      img:   card.querySelector('img')?.src || '',
      size:  selectedSize
    });
  });
});

// ─── NEWSLETTER ──────────────────────────────
document.querySelector('.newsletter-form')?.addEventListener('submit', function(e) {
  e.preventDefault();
  const input = this.querySelector('input');
  if (input?.value) {
    showToast('Subscribed successfully! ✓');
    input.value = '';
  }
});

// ─── CONTACT FORM ────────────────────────────
document.querySelector('.contact-form-el')?.addEventListener('submit', function(e) {
  e.preventDefault();
  showToast('Message sent! We\'ll be in touch soon ✓');
  this.reset();
});

// ─── ACTIVE NAV LINK ─────────────────────────
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
  if (a.getAttribute('href') === currentPage) {
    a.classList.add('active');
  }
});

// ─── INIT ─────────────────────────────────────
cart.updateUI();
renderCartItems();
