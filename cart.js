// Cart functionality
class ShoppingCart {
    constructor() {
        this.cart = this.loadCart();
        this.total = 0;
        this.updateCartCount();
        this.render();
    }

    loadCart() {
        try {
            const saved = JSON.parse(localStorage.getItem('cart'));
            // Skip damaged entries, and ones saved before products had an id
            return Array.isArray(saved) ? saved.filter(item => item?.id && item.quantity > 0 && item.price >= 0) : [];
        } catch {
            return [];
        }
    }

    addItem(product) {
        const existingItem = this.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1,
                color: product.selectedColor
            });
        }
        
        this.saveCart();
        this.updateCartCount();
        this.showNotification('Item added to cart!');
    }

    removeItem(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartCount();
        this.showNotification('Item removed from cart!');
    }

    updateQuantity(productId, quantity) {
        const item = this.cart.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
                return;
            }
            item.quantity = quantity;
        }
        this.saveCart();
        this.updateCartCount();
    }

    calculateTotal() {
        this.total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        return this.total;
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.render();
    }

    render() {
        const list = document.querySelector('.cart-items');
        document.querySelector('.total-amount').textContent = '$' + this.calculateTotal().toFixed(2);
        document.querySelector('.checkout-btn').disabled = this.cart.length === 0;
        if (this.cart.length === 0) {
            const empty = document.createElement('p');
            empty.textContent = 'Your cart is empty.';
            list.replaceChildren(empty);
            return;
        }
        list.replaceChildren(...this.cart.map(item => this.renderItem(item)));
    }

    renderItem(item) {
        const row = document.createElement('div');
        row.className = 'cart-item';

        const image = document.createElement('img');
        image.src = item.image;
        image.alt = '';

        const details = document.createElement('div');
        details.className = 'cart-item-details';
        const name = document.createElement('strong');
        name.textContent = item.name;
        if (item.color) {
            const dot = document.createElement('span');
            dot.className = 'cart-item-color';
            dot.style.backgroundColor = item.color;
            name.append(' ', dot);
        }
        const price = document.createElement('p');
        price.textContent = '$' + (item.price * item.quantity).toFixed(2);

        const quantity = document.createElement('div');
        quantity.className = 'cart-item-quantity';
        const button = (text, label, action) => {
            const element = document.createElement('button');
            element.type = 'button';
            element.className = 'quantity-btn';
            element.textContent = text;
            element.setAttribute('aria-label', `${label} ${item.name}`);
            element.addEventListener('click', action);
            return element;
        };
        const count = document.createElement('span');
        count.textContent = item.quantity;
        quantity.append(
            button('−', 'One less', () => this.updateQuantity(item.id, item.quantity - 1)),
            count,
            button('+', 'One more', () => this.updateQuantity(item.id, item.quantity + 1)),
            button('×', 'Remove', () => this.removeItem(item.id))
        );

        details.append(name, price, quantity);
        row.append(image, details);
        return row;
    }

    updateCartCount() {
        const cartCount = document.querySelector('.cart-count');
        const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = count;
        cartCount.style.display = count > 0 ? 'block' : 'none';
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize cart
const cart = new ShoppingCart();

// The amount to charge: on sale items the old, crossed-out price comes first and must be skipped
function readPrice(productCard) {
    const price = productCard.querySelector('.price').cloneNode(true);
    price.querySelector('.original-price')?.remove();
    return parseFloat(price.textContent.replace('$', ''));
}

function readProduct(productCard) {
    const name = productCard.querySelector('h3').textContent.trim();
    const selectedColor = productCard.querySelector('.color-dot.active')?.style.backgroundColor || '';
    return {
        // The same item in another colour is a separate line in the cart
        id: [name, selectedColor].filter(Boolean).join(' / '),
        name,
        price: readPrice(productCard),
        image: productCard.querySelector('img').src,
        selectedColor
    };
}

// Add to cart functionality
document.querySelectorAll('.product-card .add-to-cart').forEach(button => {
    button.addEventListener('click', (e) => {
        cart.addItem(readProduct(e.target.closest('.product-card')));
    });
});

// Color selection
document.querySelectorAll('.color-dot').forEach(dot => {
    dot.addEventListener('click', (e) => {
        const productCard = e.target.closest('.product-card');
        productCard.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
        e.target.classList.add('active');
    });
});

// Cart Sidebar Toggle
document.querySelector('.cart-icon').addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('.cart-sidebar').classList.add('active');
});

document.querySelector('.close-cart').addEventListener('click', () => {
    document.querySelector('.cart-sidebar').classList.remove('active');
});

// Modal Toggle
function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.toggle('active');
}

// Login/Register Modal Triggers
document.querySelector('.login-btn').addEventListener('click', (e) => {
    e.preventDefault();
    toggleModal('login-modal');
});

document.querySelector('.register-btn').addEventListener('click', (e) => {
    e.preventDefault();
    toggleModal('register-modal');
});

// Close Modal Buttons
document.querySelectorAll('.close-modal').forEach(button => {
    button.addEventListener('click', () => {
        button.closest('.modal').classList.remove('active');
    });
});

// Close Modal when clicking outside
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Filter Buttons
document.querySelectorAll('.filter-btn').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        showMatchingProducts();
    });
});

// A product must fit both the chosen category and the search box
const productSearch = document.querySelector('.product-search');
function showMatchingProducts() {
    const category = document.querySelector('.filter-btn.active').textContent.trim();
    const search = productSearch.value.trim().toLowerCase();
    let shown = 0;
    document.querySelectorAll('.product-card').forEach(card => {
        const inCategory = category === 'All' || card.dataset.category.split(' ').includes(category);
        card.hidden = !inCategory || !card.querySelector('h3').textContent.toLowerCase().includes(search);
        shown += !card.hidden;
    });
    document.querySelector('.no-products').hidden = shown > 0;
}
productSearch.addEventListener('input', showMatchingProducts);

// Category cards choose the matching filter, then the link scrolls to the products
document.querySelectorAll('.category-link[data-filter]').forEach(link => {
    link.addEventListener('click', () => {
        [...document.querySelectorAll('.filter-btn')]
            .find(button => button.textContent.trim() === link.dataset.filter)?.click();
    });
});

// Quick View
let quickViewCard = null;
document.querySelectorAll('.product-card').forEach(card => {
    const quickViewBtn = document.createElement('button');
    quickViewBtn.type = 'button';
    quickViewBtn.className = 'quick-view-btn';
    quickViewBtn.textContent = 'Quick View';
    card.appendChild(quickViewBtn);

    quickViewBtn.addEventListener('click', () => {
        quickViewCard = card;
        const product = readProduct(card);
        const modal = document.getElementById('quick-view-modal');
        modal.querySelector('.quick-view-image').src = product.image;
        modal.querySelector('.quick-view-name').textContent = product.name;
        modal.querySelector('.quick-view-price').textContent = '$' + product.price.toFixed(2);
        modal.classList.add('active');
    });
});

document.querySelector('.quick-view-add').addEventListener('click', () => {
    cart.addItem(readProduct(quickViewCard));
    document.getElementById('quick-view-modal').classList.remove('active');
});

// Smooth Scroll for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        // A bare "#" is not a valid selector and used to throw an error
        const target = href.length > 1 ? document.querySelector(href) : null;
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add hover effect to product images
document.querySelectorAll('.product-card img').forEach(img => {
    img.addEventListener('mouseenter', () => {
        img.style.transform = 'scale(1.05)';
    });
    
    img.addEventListener('mouseleave', () => {
        img.style.transform = 'scale(1)';
    });
});

// Add click effect to buttons, except Quick View, which uses transform to stay centred
document.querySelectorAll('button:not(.quick-view-btn), .cta-button').forEach(button => {
    button.addEventListener('mousedown', () => {
        button.style.transform = 'translateY(0)';
    });
    
    button.addEventListener('mouseup', () => {
        button.style.transform = 'translateY(-2px)';
    });
    
    button.addEventListener('mouseleave', () => {
        button.style.transform = 'translateY(0)';
    });
});

// Newsletter Form Animation
const newsletterForm = document.querySelector('.newsletter-form');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const button = newsletterForm.querySelector('button');
        button.textContent = 'Subscribing...';
        button.style.opacity = '0.7';
        
        // Simulate form submission
        setTimeout(() => {
            button.textContent = 'Demo: not sent';
            button.style.opacity = '1';
            newsletterForm.reset();
            
            setTimeout(() => {
                button.textContent = 'Subscribe';
            }, 2000);
        }, 1000);
    });
}

// Add loading animation to Add to Cart buttons
document.querySelectorAll('.product-card .add-to-cart').forEach(button => {
    button.addEventListener('click', function() {
        const originalText = this.textContent;
        this.textContent = 'Adding...';
        this.style.opacity = '0.7';
        
        setTimeout(() => {
            this.textContent = 'Added!';
            this.style.opacity = '1';
            
            setTimeout(() => {
                this.textContent = originalText;
            }, 1000);
        }, 500);
    });
});

// Forms with no server behind them: say so instead of pretending the message was sent
document.querySelectorAll('.contact-form form, .footer-newsletter').forEach(form => {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        form.reset();
        cart.showNotification('This is a demo shop, so nothing was sent.');
    });
});

document.querySelector('.checkout-btn').addEventListener('click', () => {
    cart.showNotification('This is a demo shop, so there is no checkout.');
});
