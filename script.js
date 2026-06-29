document.addEventListener('DOMContentLoaded', () => {
  // --- Custom Cursor Logic ---
  const dot = document.getElementById('cursor-dot');
  const outline = document.getElementById('cursor-outline');
  let hoverTargets = document.querySelectorAll('.hover-target, a, button');

  // Track mouse position
  window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;
    
    dot.style.left = `${posX}px`;
    dot.style.top = `${posY}px`;

    outline.animate({
      left: `${posX}px`,
      top: `${posY}px`
    }, { duration: 500, fill: "forwards" });
  });

  function attachCursorEvents() {
    hoverTargets = document.querySelectorAll('.hover-target, a, button');
    hoverTargets.forEach(target => {
      // Remove previous to avoid duplicates
      target.replaceWith(target.cloneNode(true));
    });
    // re-select after cloning
    hoverTargets = document.querySelectorAll('.hover-target, a, button');
    hoverTargets.forEach(target => {
      target.addEventListener('mouseenter', () => {
        outline.style.width = '60px';
        outline.style.height = '60px';
        
        if (document.body.classList.contains('light-theme-active')) {
          outline.style.backgroundColor = 'rgba(180, 41, 39, 0.1)';
          outline.style.borderColor = 'rgba(180, 41, 39, 0.8)';
        } else {
          outline.style.backgroundColor = 'rgba(249, 168, 37, 0.1)';
          outline.style.borderColor = 'rgba(249, 168, 37, 0.8)';
        }
        dot.style.transform = 'translate(-50%, -50%) scale(0)';
      });
      target.addEventListener('mouseleave', () => {
        outline.style.width = '40px';
        outline.style.height = '40px';
        outline.style.backgroundColor = 'transparent';
        if (document.body.classList.contains('light-theme-active')) {
          outline.style.borderColor = 'rgba(180, 41, 39, 0.5)';
        } else {
          outline.style.borderColor = 'rgba(255, 255, 255, 0.5)';
        }
        dot.style.transform = 'translate(-50%, -50%) scale(1)';
      });
      
      // Keep scroll links working
      if (target.classList.contains('scroll-link')) {
        target.addEventListener('click', smoothScroll);
      }
      
      // Re-attach add to cart
      if (target.classList.contains('btn-add')) {
        target.addEventListener('click', addToCart);
      }
    });
  }

  // --- Scroll & Theme Logic ---
  const heroSection = document.getElementById('hero');
  
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY;
    const heroHeight = heroSection.offsetHeight;
    
    // Switch cursor theme when leaving hero section
    if (scrollPos > heroHeight - 100) {
      document.body.classList.add('light-theme-active');
    } else {
      document.body.classList.remove('light-theme-active');
    }
  });

  function smoothScroll(e) {
    if(this.hash !== "") {
      e.preventDefault();
      const hash = this.hash;
      const targetElement = document.querySelector(hash);
      if(targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop,
          behavior: 'smooth'
        });
      }
    }
  }

  // --- Cart Logic ---
  let cart = [];
  const cartCountEl = document.getElementById('cart-count');
  const cartContainer = document.getElementById('cart-items-container');
  const subtotalEl = document.getElementById('cart-subtotal');
  const taxesEl = document.getElementById('cart-taxes');
  const totalEl = document.getElementById('cart-total');

  function addToCart(e) {
    const btn = e.currentTarget;
    const id = btn.getAttribute('data-id');
    const name = btn.getAttribute('data-name');
    const price = parseInt(btn.getAttribute('data-price'));
    const img = btn.getAttribute('data-img');

    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ id, name, price, img, qty: 1 });
    }
    
    // Animate button briefly
    btn.innerHTML = '<i class="fas fa-check"></i>';
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-plus"></i>';
    }, 1000);

    updateCartUI();
  }

  function updateCartUI() {
    // Update count
    const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
    cartCountEl.innerText = totalItems;

    // Render items
    if (cart.length === 0) {
      cartContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty. Add some delicious food!</p>';
    } else {
      cartContainer.innerHTML = '';
      cart.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
          <img src="${item.img}" alt="${item.name}">
          <div class="cart-item-details">
            <h4>${item.name}</h4>
            <p class="cart-item-price">₹${item.price}</p>
          </div>
          <div class="cart-item-actions">
            <button class="qty-btn dec hover-target" data-id="${item.id}">-</button>
            <span class="item-qty">${item.qty}</span>
            <button class="qty-btn inc hover-target" data-id="${item.id}">+</button>
          </div>
        `;
        cartContainer.appendChild(itemEl);
      });
      
      // Bind qty buttons
      document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', handleQtyChange);
      });
    }

    // Update Totals
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const taxes = subtotal > 0 ? Math.round(subtotal * 0.05) : 0; // 5% GST
    const total = subtotal + taxes;

    subtotalEl.innerText = `₹${subtotal}`;
    taxesEl.innerText = `₹${taxes}`;
    totalEl.innerText = `₹${total}`;
    
    // Reattach cursor events to newly created DOM elements
    attachCursorEvents();
  }

  function handleQtyChange(e) {
    const btn = e.currentTarget;
    const id = btn.getAttribute('data-id');
    const isInc = btn.classList.contains('inc');
    
    const itemIndex = cart.findIndex(item => item.id === id);
    if (itemIndex > -1) {
      if (isInc) {
        cart[itemIndex].qty++;
      } else {
        cart[itemIndex].qty--;
        if (cart[itemIndex].qty <= 0) {
          cart.splice(itemIndex, 1);
        }
      }
      updateCartUI();
    }
  }

  // --- Sliding Text Animation (Footer) ---
  const titleEl = document.getElementById('animated-title');
  const text = titleEl.innerText;
  titleEl.innerHTML = '';
  // Wrap each letter in a span
  text.split('').forEach((char, index) => {
    const span = document.createElement('span');
    span.innerText = char === ' ' ? '\u00A0' : char; // preserve spaces
    span.style.transitionDelay = `${index * 0.05}s`;
    titleEl.appendChild(span);
  });

  // Intersection Observer to trigger animation when scrolled into view
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting) {
        titleEl.classList.add('visible');
      }
    });
  }, { threshold: 0.5 });
  
  observer.observe(titleEl);

  // Initialize
  attachCursorEvents();
});
