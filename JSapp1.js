const cartCountElement = document.getElementById('cart-count');
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');

let cart = loadCartFromLocalStorage();

function loadCartFromLocalStorage() {
    try {
        const storedCart = localStorage.getItem('srikanyaComfartsCart');
        return storedCart ? JSON.parse(storedCart) : [];
    } catch (e) {
        console.error('Error loading cart from localStorage:', e);
        return [];
    }
}

function saveCartToLocalStorage() {
    localStorage.setItem('srikanyaComfartsCart', JSON.stringify(cart));
}

const productCatalog = {
    'pizza': {
        name: 'Pizza',
        price: 200.99,
        img: './assets/pizza.jpeg',
        related: ['fries', 'coke', 'burger', 'popcorn']
    },
    'burger': {
        name: 'Burger',
        price: 150.00,
        img: './assets/burger.jpeg',
        related: ['fries', 'coke', 'pizza', 'thumpsup']
    },
    'fries': {
        name: 'Fries',
        price: 75.00,
        img: './assets/fries.jpeg',
        related: ['burger', 'coke', 'pizza', 'samosa']
    },
    'coke': {
        name: 'Coke',
        price: 50.00,
        img: './assets/cocoCola.jpeg',
        related: ['pizza', 'burger', 'fries', 'popcorn']
    },
    'salad': {
        name: 'Side Salad',
        price: 350.00,
        img: './assets/salad.jpeg',
        related: ['pizza', 'burger', 'coke']
    },
    'popcorn': {
        name: 'Popcorn',
        price: 450.00,
        img: './assets/popcorn.jpeg',
        related: ['coke', 'thumpsup', 'fries']
    },
    'samosa': {
        name: 'Samosa',
        price: 50.00,
        img: './assets/samosa.jpeg',
        related: ['thumpsup', 'coke', 'fries']
    },
    'thumpsup': {
        name: 'Thumps Up',
        price: 100.00,
        img: './assets/thumpsUp.jpeg',
        related: ['burger', 'coke', 'pizza', 'samosa']
    },
};

function updateCartDisplay() {
    let totalItemsInCart = 0;
    let totalPrice = 0;

    cart.forEach(item => {
        totalItemsInCart += item.quantity;
        totalPrice += item.price * item.quantity;
    });

    if (cartCountElement) {
        cartCountElement.textContent = totalItemsInCart;
        cartCountElement.classList.toggle('active', totalItemsInCart > 0);
    }

    const cartItemsList = document.getElementById('cart-items-list');
    const totalPriceDisplay = document.getElementById('total-price-display');

    if (cartItemsList && totalPriceDisplay) {
        cartItemsList.innerHTML = '';

        if (cart.length === 0) {
            cartItemsList.innerHTML = '<li class="empty-cart-message">Your cart is empty.</li>';
        } else {
            cart.forEach(item => {
                const listItem = document.createElement('li');
                listItem.innerHTML = `
                    <span>${item.name} (x${item.quantity})</span>
                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                `;
                cartItemsList.appendChild(listItem);
            });
        }
        totalPriceDisplay.textContent = totalPrice.toFixed(2);
    }
}

function addItemToCart(productId) {
    const product = productCatalog[productId];

    if (!product) {
        console.error(`Product with ID "${productId}" not found in catalog.`);
        return;
    }

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            quantity: 1
        });
    }

    saveCartToLocalStorage();
    updateCartDisplay();

    if (window.location.pathname.includes('products.html')) {
        displayRelatedItems(productId);
    }
}

function performSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    if (!window.location.pathname.includes('products.html')) {
        window.location.href = `products.html?search=${encodeURIComponent(searchTerm)}`;
        return;
    }

    const productCards = document.querySelectorAll('.products-grid .product-card');
    if (productCards.length === 0) return;

    productCards.forEach(card => {
        const productName = card.querySelector('h3').textContent.toLowerCase();
        card.style.display = productName.includes(searchTerm) ? 'block' : 'none';
    });
}

function displayRelatedItems(currentProductId) {
    const relatedProductsGrid = document.getElementById('related-products-grid');
    const relatedItemsSection = document.querySelector('.related-items-section');

    if (!relatedProductsGrid || !relatedItemsSection) return;

    const product = productCatalog[currentProductId];
    relatedProductsGrid.innerHTML = '';

    if (product && product.related && product.related.length > 0) {
        let itemsToShow = 0;

        product.related.forEach(relatedId => {
            const relatedProduct = productCatalog[relatedId];
            if (relatedProduct && !cart.some(item => item.id === relatedId)) {
                const productCard = document.createElement('div');
                productCard.classList.add('product-card');
                productCard.innerHTML = `
                    <img src="${relatedProduct.img}" alt="${relatedProduct.name}" class="product-image"
                         data-product-name="${relatedProduct.name}"
                         data-product-price="${relatedProduct.price}"
                         data-product-id="${relatedId}">
                    <h3>${relatedProduct.name}</h3>
                    <p>$${relatedProduct.price.toFixed(2)}</p>
                `;
                relatedProductsGrid.appendChild(productCard);
                itemsToShow++;

                const newProductImage = productCard.querySelector('.product-image');
                newProductImage.addEventListener('click', () => {
                    addItemToCart(newProductImage.dataset.productId);
                    relatedItemsSection.style.display = 'none';
                });
            }
        });

        relatedItemsSection.style.display = itemsToShow > 0 ? 'block' : 'none';
    } else {
        relatedItemsSection.style.display = 'none';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartDisplay();

    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }
    if (searchInput) {
        searchInput.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                performSearch();
            }
        });
    }

    if (window.location.pathname.includes('products.html')) {
        const productImages = document.querySelectorAll('.product-image');
        productImages.forEach(image => {
            image.addEventListener('click', () => {
                const productId = image.dataset.productId;
                if (productId) {
                    addItemToCart(productId);
                } else {
                    console.warn('Could not add item: Missing product ID on image.');
                }
            });
        });

        const urlParams = new URLSearchParams(window.location.search);
        const urlSearchTerm = urlParams.get('search');
        if (urlSearchTerm) {
            if (searchInput) {
                searchInput.value = urlSearchTerm;
            }
            performSearch();
        }
    }
});
