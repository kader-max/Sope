// cart.js

const cartRef = database.ref('cart');

function getCart(callback) {
    cartRef.on('value', (snapshot) => {
        const cart = snapshot.val() || [];
        callback(cart);
    });
}

function saveCart(cart) {
    cartRef.set(cart);
}

function addToCart(product) {
    cartRef.once('value', (snapshot) => {
        const cart = snapshot.val() || [];
        const existingProductIndex = cart.findIndex(item => item.name === product.name);

        if (existingProductIndex !== -1) {
            cart[existingProductIndex].quantity++;
        } else {
            product.quantity = 1;
            cart.push(product);
        }

        saveCart(cart);
    });
}

function removeFromCart(index) {
    cartRef.once('value', (snapshot) => {
        const cart = snapshot.val() || [];
        cart.splice(index, 1);
        saveCart(cart);
    });
}

function updateQuantity(index, change) {
    cartRef.once('value', (snapshot) => {
        const cart = snapshot.val() || [];
        cart[index].quantity += change;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }

        saveCart(cart);
    });
}

function clearCart() {
    cartRef.remove();
}

function getProductFromCard(card) {
    const name = card.querySelector('h3').textContent;
    const price = parseFloat(card.querySelector('.font-bold.text-lg').textContent.replace('$', ''));
    const image = card.querySelector('img').src;
    return { name, price, image };
}

function displayCartItems(cart) {
    const cartItemsContainer = document.querySelector('#cart-sidebar > div > div:nth-child(2)');
    const cartHeader = document.querySelector('#cart-sidebar > div > div:nth-child(1) > h2');
    const cartButtonSpan = document.querySelector('#cart-button > span');
    const cartFooter = document.querySelector('#cart-sidebar > div > div:nth-child(3)');

    cartItemsContainer.innerHTML = '';

    if (!cart || cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-gray-500 p-6">Your cart is empty.</p>';
        cartHeader.textContent = 'Your Cart (0)';
        cartButtonSpan.textContent = '0';
        cartFooter.classList.add('hidden');
        return;
    }

    cartFooter.classList.remove('hidden');
    let subtotal = 0;
    let totalItems = 0;

    cart.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'flex items-center py-4 border-b';
        cartItem.innerHTML = `
            <div class="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                <img src="${item.image}" alt="${item.name}" class="h-16 object-contain">
            </div>
            <div class="ml-4 flex-1">
                <h3 class="font-medium">${item.name}</h3>
                <div class="flex items-center justify-between mt-2">
                    <span class="font-bold">$${(item.price * item.quantity).toFixed(2)}</span>
                    <div class="flex items-center border rounded">
                        <button class="px-2 py-1 text-gray-600 hover:text-primary" onclick="updateQuantity(${index}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="px-3">${item.quantity}</span>
                        <button class="px-2 py-1 text-gray-600 hover:text-primary" onclick="updateQuantity(${index}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
            <button class="ml-4 text-gray-400 hover:text-red-500" onclick="removeFromCart(${index})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        cartItemsContainer.appendChild(cartItem);
        subtotal += item.price * item.quantity;
        totalItems += item.quantity;
    });

    cartHeader.textContent = `Your Cart (${totalItems})`;
    cartButtonSpan.textContent = totalItems;

    const subtotalElement = cartFooter.querySelector('div:nth-child(1) > span:nth-child(2)');
    const totalElement = cartFooter.querySelector('div:nth-child(3) > span:nth-child(2)');

    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    totalElement.textContent = `$${subtotal.toFixed(2)}`; // Assuming shipping is free
}

document.addEventListener('DOMContentLoaded', () => {
    getCart(displayCartItems);

    const addToCartButtons = document.querySelectorAll('.product-card button');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const card = this.closest('.product-card');
            const product = getProductFromCard(card);
            addToCart(product);

            // Animation effect
            const cartIcon = this.querySelector('i');
            cartIcon.classList.remove('fa-shopping-cart');
            cartIcon.classList.add('fa-check');
            
            this.classList.remove('bg-primary');
            this.classList.add('bg-accent');
            
            setTimeout(() => {
                cartIcon.classList.remove('fa-check');
                cartIcon.classList.add('fa-shopping-cart');
                this.classList.remove('bg-accent');
                this.classList.add('bg-primary');
            }, 1000);
            
            // Show notification
            const notification = document.createElement('div');
            notification.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg';
            notification.innerHTML = '<i class="fas fa-check-circle mr-2"></i> Item added to cart!';
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.remove();
            }, 3000);
        });
    });

    const orderForm = document.getElementById('order-form');
    orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(orderForm);
        const customer = {
            name: formData.get('name'),
            phone: formData.get('phone'),
            address: formData.get('address')
        };

        cartRef.once('value', (snapshot) => {
            const cart = snapshot.val() || [];
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

            const order = {
                customer,
                products: cart,
                total: total.toFixed(2),
                timestamp: new Date().toISOString()
            };

            saveOrder(order);
            clearCart();

            const checkoutForm = document.getElementById('checkout-form');
            checkoutForm.classList.add('hidden');
            const overlay = document.getElementById('overlay');
            overlay.classList.add('hidden');
            document.body.style.overflow = '';
            alert('Order placed successfully!');
        });
    });
});
