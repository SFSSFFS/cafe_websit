
 // =================================
 // THE COFFEE TRAY - CART SYSTEM
 // =================================

let cart = [];


// ADD PRODUCT TO CART

function addToCart(productId) {
    const product = products.find(item => item.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCartCount();
    renderCart();
    animateToTray(productId);
}


// UPDATE TRAY COUNTER

function updateCartCount() {
    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCount.textContent = totalItems;
}


// RENDER CART ITEMS

function renderCart() {
    const trayItems = document.getElementById("trayItems");
    const cartTotal = document.getElementById("cartTotal");

    if (!trayItems || !cartTotal) return;

    // EMPTY TRAY

    if (cart.length === 0) {
        trayItems.innerHTML = `
            <div class="empty-tray">
                <div class="empty-tray-icon">☕</div>

                <span>THE PERFECT CUP IS WAITING</span>

                <h3>Your tray is empty.</h3>

                <p>
                    Discover something special from our curated menu.
                </p>

                <button
                    class="browse-menu-button"
                    onclick="document.getElementById('menu').scrollIntoView({behavior:'smooth'}); closeTray();"
                >
                    EXPLORE THE MENU ↗
                </button>
            </div>
        `;

       cartTotal.textContent = formatPrice(0);
        return;
    }

    // DISPLAY PRODUCTS

    trayItems.innerHTML = cart.map(item => `
        <div class="tray-item" data-product-id="${item.id}">

            <img src="${item.image}" alt="${item.name}">

            <div class="tray-item-info">
                <h3>${item.name}</h3>
                <p>${formatPrice(item.price)}</p>

                <div class="quantity-controls">
                    <button type="button" aria-label="Decrease ${item.name} quantity" onclick="changeQuantity(${item.id}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button type="button" aria-label="Increase ${item.name} quantity" onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
            </div>

            <button
                class="remove-item"
                onclick="removeFromCart(${item.id})"
                aria-label="Remove ${item.name}"
            >
                &times;
            </button>

        </div>
    `).join("");

    // CALCULATE TOTAL

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

   cartTotal.textContent = formatPrice(total);

    // TOTAL ANIMATION

    cartTotal.classList.remove("total-updated");
    void cartTotal.offsetWidth;
    cartTotal.classList.add("total-updated");
}


// CHANGE PRODUCT QUANTITY

function changeQuantity(productId, amount) {
    const item = cart.find(item => item.id === productId);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }

    updateCartCount();
    renderCart();
}


// REMOVE PRODUCT WITH ANIMATION

function removeFromCart(productId) {
    const itemElement = document.querySelector(
        `.tray-item[data-product-id="${productId}"]`
    );

    if (!itemElement) return;

    itemElement.style.pointerEvents = "none";
    itemElement.classList.add("removing");

    setTimeout(() => {
        cart = cart.filter(item => item.id !== productId);

        updateCartCount();
        renderCart();

    }, 400);
}


// FLYING PRODUCT ANIMATION

function animateToTray(productId) {
    const productButton = document.querySelector(
        `.product-add[data-product-id="${productId}"]`
    );

    const tray = document.getElementById("coffeeTray");

    if (!productButton || !tray) return;

    const productImage = productButton.querySelector("img");

    if (!productImage) return;

    const imageRect = productImage.getBoundingClientRect();
    const trayRect = tray.getBoundingClientRect();

    const flyingImage = productImage.cloneNode();

    flyingImage.classList.add("flying-coffee");

    flyingImage.style.left = `${imageRect.left}px`;
    flyingImage.style.top = `${imageRect.top}px`;
    flyingImage.style.width = `${imageRect.width}px`;
    flyingImage.style.height = `${imageRect.height}px`;

    document.body.appendChild(flyingImage);

    const startX = imageRect.left + imageRect.width / 2;
    const startY = imageRect.top + imageRect.height / 2;

    const endX = trayRect.left + trayRect.width / 2;
    const endY = trayRect.top + trayRect.height / 2;

    const deltaX = endX - startX;
    const deltaY = endY - startY;

    const animation = flyingImage.animate([
        {
            transform: "translate(0, 0) scale(1) rotate(0deg)",
            opacity: 1,
            offset: 0
        },
        {
            transform: `translate(${deltaX * 0.18}px, ${deltaY * 0.18 - 95}px) scale(0.85) rotate(-8deg)`,
            opacity: 1,
            offset: 0.25
        },
        {
            transform: `translate(${deltaX * 0.55}px, ${deltaY * 0.55 - 65}px) scale(0.55) rotate(10deg)`,
            opacity: 1,
            offset: 0.68
        },
        {
            transform: `translate(${deltaX}px, ${deltaY}px) scale(0.12) rotate(25deg)`,
            opacity: 0,
            offset: 1
        }
    ], {
        duration: 1100,
        easing: "cubic-bezier(.22,.75,.25,1)",
        fill: "forwards"
    });

    animation.onfinish = () => {
        flyingImage.remove();

        tray.classList.remove("tray-arrival");

        void tray.offsetWidth;

        tray.classList.add("tray-arrival");
    };
}


// COFFEE TRAY PANEL CONTROLS

function openTray() {
    trayPanel.classList.add("open");
    trayOverlay.classList.add("open");
    trayPanel.setAttribute("aria-hidden", "false");
    trayPanel.inert = false;

    document.body.style.overflow = "hidden";
    trayClose.focus();
}

function closeTray() {
    trayPanel.classList.remove("open");
    trayOverlay.classList.remove("open");
    trayPanel.setAttribute("aria-hidden", "true");
    trayPanel.inert = true;

    document.body.style.overflow = "";
    trayTrigger.focus();
}

if (trayTrigger) {
    trayTrigger.addEventListener("click", openTray);
}

if (trayClose) {
    trayClose.addEventListener("click", closeTray);
}

if (trayOverlay) {
    trayOverlay.addEventListener("click", closeTray);
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeTray();
    }
});
