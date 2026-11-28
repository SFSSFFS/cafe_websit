


// =================================
// CINEMATIC INTRO
// =================================

document.addEventListener("DOMContentLoaded", () => {
    const introScreen = document.getElementById("introScreen");
    const introVideo = document.querySelector(".intro-video");
    const introSkip = document.getElementById("introSkip");

    if (!introScreen) return;

    let introTimer;
    const finishIntro = () => {
        if (!introScreen.isConnected) return;
        window.clearTimeout(introTimer);
        introScreen.classList.add("fade-out");
        document.body.style.overflow = "";
        if (introVideo) introVideo.pause();
        window.setTimeout(() => introScreen.remove(), 1250);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finishIntro();
        return;
    }

    document.body.style.overflow = "hidden";
    if (introVideo) {
        introVideo.muted = true;
        introVideo.play().catch(() => {});
    }

    if (introSkip) introSkip.addEventListener("click", finishIntro);
    introTimer = window.setTimeout(finishIntro, 3500);

});


// =================================
// MENU FILTER & SEARCH SYSTEM
// =================================

const menuGrid = document.getElementById("menu-preview-grid");
const menuSearch = document.getElementById("menuSearch");
const menuNoResults = document.getElementById("menuNoResults");
const filterButtons = document.querySelectorAll(".filter-btn");

let activeCategory = "All";


// DISPLAY PRODUCTS

function displayProducts() {

    if (!menuGrid || typeof products === "undefined") return;

    const searchTerm = menuSearch
        ? menuSearch.value.trim().toLowerCase()
        : "";

    const filteredProducts = products.filter(product => {

        const matchesCategory =
            activeCategory === "All" ||
            product.category === activeCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    menuGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card">

            <button
                class="product-add"
                data-product-id="${product.id}"
                aria-label="Add ${product.name} to your tray"
            >
                <img
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                >
                <span class="add-indicator">+</span>
            </button>

            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.category}</p>
                <span>${formatPrice(product.price)}</span>
            </div>

        </div>
    `).join("");

    if (menuNoResults) {
        menuNoResults.classList.toggle(
            "visible",
            filteredProducts.length === 0
        );
    }
}


// CATEGORY FILTERS

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        activeCategory = button.dataset.category;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        displayProducts();
    });

});


// SEARCH

if (menuSearch) {
    menuSearch.addEventListener("input", displayProducts);
}


// INITIAL DISPLAY

displayProducts();

// =================================
// COFFEE BEAN MENU TOGGLE
// =================================

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

function setMenu(isOpen) {
    mainNav.classList.toggle("open", isOpen);
    menuToggle.classList.toggle("active", isOpen);

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
    );
}

if (menuToggle && mainNav) {

    menuToggle.addEventListener("click", () => {
        setMenu(!mainNav.classList.contains("open"));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("click", (event) => {
        if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) {
            setMenu(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setMenu(false);
    });

    window.matchMedia("(min-width: 769px)").addEventListener("change", (event) => {
        if (event.matches) setMenu(false);
    });
}

 // =================================
 // PRODUCT DETAILS MODAL
 // =================================

const productModal = document.getElementById("productModal");
const modalClose = document.getElementById("productModalClose");

const modalImage = document.getElementById("modalProductImage");
const modalName = document.getElementById("modalProductName");
const modalCategory = document.getElementById("modalProductCategory");
const modalDescription = document.getElementById("modalProductDescription");
const modalPrice = document.getElementById("modalProductPrice");
const modalAddButton = document.getElementById("modalAddToTray");

let selectedProductId = null;
let previousProductFocus = null;


function openProductModal(productId) {

    const product = products.find(item => item.id === productId);

    if (!product || !productModal) return;

    selectedProductId = product.id;

    modalImage.src = product.image;
    modalImage.alt = product.name;

    modalName.textContent = product.name;
    modalCategory.textContent = product.category;

    modalPrice.textContent = formatPrice(product.price);
    modalDescription.textContent =
        product.description ||
        `Discover our ${product.name}, thoughtfully prepared to bring you a special coffee experience.`;


    productModal.classList.add("active");
    productModal.setAttribute("aria-hidden", "false");
    previousProductFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    modalClose.focus();
}


function closeProductModal() {

    if (!productModal) return;

    productModal.classList.remove("active");
    productModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    selectedProductId = null;
    if (previousProductFocus) previousProductFocus.focus();
}


// OPEN PRODUCT DETAILS

if (menuGrid) {

    menuGrid.addEventListener("click", (event) => {

        const productImage = event.target.closest(".product-add img");

        if (!productImage) return;

        const productButton = productImage.closest(".product-add");

        const productId = Number(productButton.dataset.productId);

        openProductModal(productId);

    });

}


// CLOSE MODAL

if (modalClose) {
    modalClose.addEventListener("click", closeProductModal);
}

if (productModal) {

    productModal.addEventListener("click", (event) => {

        if (event.target === productModal) {
            closeProductModal();
        }

    });

}

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
        closeProductModal();
    }

});


// ADD PRODUCT FROM MODAL

if (modalAddButton) {

    modalAddButton.addEventListener("click", () => {

        if (selectedProductId === null) return;

        addToCart(selectedProductId);

        closeProductModal();

    });

}


// =================================
// FLOATING SOCIAL BUTTONS
// =================================

const floatingSocial = document.getElementById("floatingSocial");

if (floatingSocial) {
    window.addEventListener("scroll", () => {
        if (window.scrollY > 300) {
            floatingSocial.classList.add("visible");
        } else {
            floatingSocial.classList.remove("visible");
        }
    });
}



 // =================================
 // ADD PRODUCTS TO THE COFFEE TRAY
 // =================================

if (menuGrid) {

    menuGrid.addEventListener("click", (event) => {

        const addButton = event.target.closest(".product-add");

        if (!addButton) return;

        // Clicking the image opens product details.
        if (event.target.closest(".product-add img")) return;

        const productId = Number(addButton.dataset.productId);

        addToCart(productId);

    });

}


document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && checkoutModal && checkoutModal.classList.contains("active")) {
        closeCheckout();
    }
});

 // =================================
 // CHECKOUT CONTROLS
 // =================================

const checkoutButton = document.getElementById("checkoutButton");
const checkoutModal = document.getElementById("checkoutModal");
const checkoutClose = document.getElementById("checkoutClose");

const checkoutTotal = document.getElementById("checkoutTotal");

const deliveryAddressField = document.getElementById("deliveryAddressField");
const customerAddress = document.getElementById("customerAddress");

const orderTypeInputs = document.querySelectorAll(
    'input[name="orderType"]'
);


// OPEN CHECKOUT

function openCheckout() {

    if (cart.length === 0) {
        alert("Your coffee tray is empty. Add something first!");
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    checkoutTotal.textContent = formatPrice(total);

    checkoutModal.classList.add("active");
    checkoutModal.setAttribute("aria-hidden", "false");
    document.getElementById("customerName").focus();
}


// CLOSE CHECKOUT

function closeCheckout() {
    checkoutModal.classList.remove("active");
    checkoutModal.setAttribute("aria-hidden", "true");
    if (checkoutButton) checkoutButton.focus();
}


// CHECKOUT BUTTON

if (checkoutButton) {
    checkoutButton.addEventListener("click", openCheckout);
}


// CLOSE BUTTON

if (checkoutClose) {
    checkoutClose.addEventListener("click", closeCheckout);
}


// CLICK OUTSIDE

if (checkoutModal) {

    checkoutModal.addEventListener("click", (event) => {

        if (event.target === checkoutModal) {
            closeCheckout();
        }

    });

}


// PICKUP / DELIVERY

function updateDeliveryField() {

    const selectedOption = document.querySelector(
        'input[name="orderType"]:checked'
    );

    const isDelivery = selectedOption &&
        selectedOption.value === "Delivery";

    deliveryAddressField.hidden = !isDelivery;
    customerAddress.required = Boolean(isDelivery);
}

orderTypeInputs.forEach(input => {
    input.addEventListener("change", updateDeliveryField);
});

updateDeliveryField();

 // =================================
 // WHATSAPP ORDER SUBMISSION
 // =================================

const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {

    checkoutForm.addEventListener("submit", (event) => {

        event.preventDefault();

        if (cart.length === 0) {
            alert("Your coffee tray is empty!");
            return;
        }

        const whatsappNumber = (cafeConfig.contact.whatsapp || "").replace(/\D/g, "");
        if (!whatsappNumber) {
            alert("WhatsApp ordering is not configured yet. Please contact the café directly.");
            return;
        }

        const customerName =
            document.getElementById("customerName").value.trim();

        const customerPhone =
            document.getElementById("customerPhone").value.trim();

        const orderType =
            document.querySelector('input[name="orderType"]:checked').value;

        const address =
            document.getElementById("customerAddress").value.trim();

        const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        let message = `*NEW ORDER — NOIR & BEAN* ☕

*CUSTOMER DETAILS*
Name: ${customerName}
Phone: ${customerPhone}
Order Type: ${orderType}`;

        if (orderType === "Delivery") {
            message += `\nAddress: ${address}`;
        }

        message += `\n\n*ORDER DETAILS*\n`;

        cart.forEach((item, index) => {

            message +=
                `${index + 1}. ${item.name}\n` +
                `Quantity: ${item.quantity}\n` +
                `Price: ${formatPrice(item.price * item.quantity)}\n\n`;

        });

        message +=
            `*TOTAL: ${formatPrice(total)}*\n\n` +
           `Thank you for choosing ${cafeConfig.name}!`;

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

        window.open(whatsappURL, "_blank", "noopener,noreferrer");

    });

}
const introCafeName = document.getElementById("introCafeName");

if (introCafeName) {
    introCafeName.textContent = cafeConfig.name;
}
const contactCafeName = document.getElementById("contactCafeName");

if (contactCafeName) {
    contactCafeName.textContent = `${cafeConfig.name}.`;
}
const footerCafeName = document.getElementById("footerCafeName");

if (footerCafeName) {
    footerCafeName.textContent = cafeConfig.name;
}
const heroCafeLocation = document.getElementById("heroCafeLocation");

if (heroCafeLocation) {
    heroCafeLocation.textContent = cafeConfig.location;
}
const footerCafeLocation = document.getElementById("footerCafeLocation");

if (footerCafeLocation) {
    footerCafeLocation.textContent = cafeConfig.location;
}
const cafeAddressElement = document.getElementById("cafeAddress");

if (cafeAddressElement) {
    cafeAddressElement.textContent = cafeConfig.address;
}
const cafeOpeningHours = document.getElementById("cafeOpeningHours");

if (cafeOpeningHours) {
    cafeOpeningHours.textContent = cafeConfig.openingHours;
}
// CONTACT SOCIAL LINKS

const contactInstagram = document.getElementById("contactInstagram");
const contactWhatsApp = document.getElementById("contactWhatsApp");

if (contactInstagram) {
    if (cafeConfig.contact.instagram) {
        contactInstagram.href = cafeConfig.contact.instagram;
    } else {
        contactInstagram.hidden = true;
    }
}

if (contactWhatsApp) {
    if (cafeConfig.contact.whatsapp) {
        contactWhatsApp.href = `https://wa.me/${cafeConfig.contact.whatsapp}`;
    } else {
        contactWhatsApp.hidden = true;
    }
}

const contactSocialLinks = document.querySelector(".social-links");
if (contactSocialLinks && contactInstagram.hidden && contactWhatsApp.hidden) {
    contactSocialLinks.hidden = true;
}
// FLOATING SOCIAL LINKS
const floatingWhatsApp = document.getElementById("floatingWhatsApp");
const floatingInstagram = document.getElementById("floatingInstagram");

function openSocialLink(url, platform) {
    if (!url) {
        window.alert(`${platform} is not configured yet. Add the café's verified contact details in js/config.js.`);
        return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
}

if (floatingWhatsApp) {
    floatingWhatsApp.addEventListener("click", () => {
        const number = cafeConfig.contact.whatsapp;
        openSocialLink(number ? `https://wa.me/${number}` : "", "WhatsApp");
    });
}

if (floatingInstagram) {
    floatingInstagram.addEventListener("click", () => {
        openSocialLink(cafeConfig.contact.instagram, "Instagram");
    });
}
// CAFE SLOGAN

const introCafeSlogan = document.getElementById("introCafeSlogan");
const footerCafeSlogan = document.getElementById("footerCafeSlogan");

if (introCafeSlogan) {
    introCafeSlogan.textContent = cafeConfig.slogan;
}

if (footerCafeSlogan) {
    footerCafeSlogan.textContent = cafeConfig.slogan;
}
// PAGE SEO CONFIGURATION

document.title = `${cafeConfig.name} | Specialty Coffee House`;

const pageDescription = document.getElementById("pageDescription");

if (pageDescription) {
    pageDescription.content =
        `Discover ${cafeConfig.name}, a specialty coffee experience in ${cafeConfig.location}. ${cafeConfig.slogan}`;
}
// GOOGLE MAPS CONFIGURATION

const cafeDirections = document.getElementById("cafeDirections");
const cafeMap = document.getElementById("cafeMap");

const encodedAddress = encodeURIComponent(cafeConfig.address);

if (cafeDirections) {
    cafeDirections.href =
        `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
}

if (cafeMap) {
    cafeMap.src =
        `https://www.google.com/maps?q=${encodedAddress}&output=embed`;
}
// CAFE THEME CONFIGURATION

const cafeWebsite = document.getElementById("cafeWebsite");

if (cafeWebsite) {
    cafeWebsite.style.setProperty(
        "--cafe-background",
        cafeConfig.theme.colors.background
    );

    cafeWebsite.style.setProperty(
        "--cafe-espresso",
        cafeConfig.theme.colors.espresso
    );

    cafeWebsite.style.setProperty(
        "--cafe-gold",
        cafeConfig.theme.colors.gold
    );

    cafeWebsite.style.setProperty(
        "--cafe-ivory",
        cafeConfig.theme.colors.ivory
    );

    cafeWebsite.style.setProperty(
        "--cafe-muted",
        cafeConfig.theme.colors.muted
    );
}
