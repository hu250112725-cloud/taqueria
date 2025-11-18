// Cart functionality
let cart = [];

function addToCart(itemName, price) {
    const existingItem = cart.find(item => item.name === itemName);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name: itemName, price: price, quantity: 1 });
    }
    
    updateCartDisplay();
    showNotification(`${itemName} agregado al carrito 🔥`);
}

function updateCartDisplay() {
    const cartPreview = document.getElementById('cartPreview');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cart.length > 0) {
        cartPreview.style.display = 'block';
        
        cartItems.innerHTML = cart.map(item => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 1rem; color: rgba(255, 255, 255, 0.9);">
                <span>${item.name} x${item.quantity}</span>
                <span>$${item.price * item.quantity}</span>
            </div>
        `).join('');
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = total;
    } else {
        cartPreview.style.display = 'none';
    }
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, var(--primary), var(--secondary));
        color: var(--dark);
        padding: 1rem 2rem;
        border-radius: 50px;
        font-weight: 700;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 10px 40px rgba(255, 61, 0, 0.5);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Smooth scroll
function scrollToOrder() {
    document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
}

// Nav background on scroll
window.addEventListener('scroll', () => {
    const nav = document.getElementById('nav');
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});

// Parallax effect for floating icons
document.addEventListener('mousemove', (e) => {
    const icons = document.querySelectorAll('.floating-icon');
    icons.forEach((icon, index) => {
        const speed = (index + 1) * 0.02;
        const x = (window.innerWidth - e.pageX * speed) / 100;
        const y = (window.innerHeight - e.pageY * speed) / 100;
        icon.style.transform = `translateX(${x}px) translateY(${y}px)`;
    });
});

// Counter animation for hero stats
function animateCounter(element, target, duration) {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start).toLocaleString();
        }
    }, 16);
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.2,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Animate counters when hero section is visible
            if (entry.target.classList.contains('hero-stats')) {
                const counters = entry.target.querySelectorAll('.stat-number');
                counters.forEach(counter => {
                    const target = parseInt(counter.getAttribute('data-target'));
                    animateCounter(counter, target, 2000);
                });
                observer.unobserve(entry.target);
            }
            
            // Add animation class to other elements
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements on page load
window.addEventListener('load', () => {
    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) observer.observe(heroStats);
    
    const animatedElements = document.querySelectorAll('.feature-card, .menu-item, .testimonial-card, .contact-card');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Carousel controls
function scrollCarousel(direction) {
    const carousel = document.querySelector('.menu-carousel');
    const scrollAmount = 400;
    carousel.scrollBy({
        left: direction * scrollAmount,
        behavior: 'smooth'
    });
}

// Auto-scroll carousel
let carouselInterval;
function startAutoScroll() {
    const carousel = document.querySelector('.menu-carousel');
    carouselInterval = setInterval(() => {
        if (carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 10) {
            carousel.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            scrollCarousel(1);
        }
    }, 5000);
}

// Stop auto-scroll on user interaction
document.querySelector('.menu-carousel')?.addEventListener('mouseenter', () => {
    clearInterval(carouselInterval);
});

document.querySelector('.menu-carousel')?.addEventListener('mouseleave', () => {
    startAutoScroll();
});

// Start auto-scroll on page load
window.addEventListener('load', startAutoScroll);

// Modal functions
function showOrderModal() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío. Agrega algunos tacos primero 🌮');
        return;
    }
    
    const modal = document.getElementById('orderModal');
    const modalCartItems = document.getElementById('modalCartItems');
    const modalTotal = document.getElementById('modalTotal');
    
    modalCartItems.innerHTML = cart.map(item => `
        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem; color: rgba(255, 255, 255, 0.9); padding: 0.5rem; background: rgba(255, 255, 255, 0.05); border-radius: 10px;">
            <span>${item.name} x${item.quantity}</span>
            <span>$${item.price * item.quantity}</span>
        </div>
    `).join('');
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    modalTotal.textContent = total;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeOrderModal() {
    const modal = document.getElementById('orderModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function submitOrder(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const orderData = {
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        nombre: formData.get('nombre'),
        telefono: formData.get('telefono'),
        direccion: formData.get('direccion'),
        instrucciones: formData.get('instrucciones')
    };
    
    console.log('Orden realizada:', orderData);
    
    alert(`¡Gracias por tu orden! 🔥\n\nTotal: $${orderData.total}\n\nTu pedido llegará en 30-45 minutos.\n\nPor ahora esta es una demo. Pronto podrás ordenar en línea.`);
    
    cart = [];
    updateCartDisplay();
    closeOrderModal();
    event.target.reset();
}

function callPhone() {
    window.location.href = 'tel:5538348226';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('orderModal');
    if (event.target == modal) {
        closeOrderModal();
    }
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    const modal = document.getElementById('orderModal');
    if (e.key === 'Escape' && modal.style.display === 'block') {
        closeOrderModal();
    }
});

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Performance optimization: Lazy loading for images (if added later)
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                imageObserver.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
}

// Console easter egg
console.log(`
🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥
   TAQUERÍA FUEGO
   ¡Preparado con 🔥 y 💛!
   
   ¿Eres desarrollador?
   ¡Únete a nuestro equipo!
   contacto@fuegotaco.mx
🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥🔥
`);
