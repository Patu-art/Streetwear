"use strict";

/* STREETFORM — Drop 01. This is a front-end demonstration. */

const products = [
    {
        id: "sf001",
        code: "SF—001",
        name: "THE NOISE TEE",
        descriptor: "RELAXED / GRAPHIC",
        price: 399,
        tag: "FIRST DROP",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
        imageAlt: "White T-shirt apparel photograph"
    },
    {
        id: "sf002",
        code: "SF—002",
        name: "OFF GRID TEE",
        descriptor: "EVERYDAY / RUST",
        price: 499,
        tag: "NEW FORM",
        image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=85",
        imageAlt: "Streetwear model in a casual oversized outfit"
    },
    {
        id: "sf003",
        code: "SF—003",
        name: "BLANK CANVAS",
        descriptor: "CLEAN / NATURAL",
        price: 299,
        tag: "THE ESSENTIAL",
        image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
        imageAlt: "Editorial street fashion photograph"
    },
    {
        id: "sf004",
        code: "SF—004",
        name: "AFTER HOURS TEE",
        descriptor: "RELAXED / OLIVE",
        price: 599,
        tag: "LIMITED CONCEPT",
        image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
        imageAlt: "Fashion editorial portrait"
    }
];

const select = (selector) => document.querySelector(selector);
const productGrid = select("#product-grid");
const cartCount = select("#cart-count");
const cartDrawer = select("#cart-drawer");
const cartOverlay = select("#cart-overlay");
const toast = select("#toast");
let cart = loadCart();
let toastTimer;

// Restore only valid cart entries saved in this browser.
function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem("streetform-cart") || "[]");
        if (!Array.isArray(saved)) return [];
        return saved.filter((item) => products.some((product) => product.id === item.id) && Number.isInteger(item.qty) && item.qty > 0);
    } catch {
        return [];
    }
}

function saveCart() {
    try {
        localStorage.setItem("streetform-cart", JSON.stringify(cart));
    } catch {
        showToast("BROWSER STORAGE IS UNAVAILABLE.");
    }
}

function formatMoney(amount) {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2100);
}

// Build the catalogue with real apparel photography, not CSS shirt drawings.
function renderProducts() {
    const term = select("#product-search").value.trim().toLowerCase();
    const sort = select("#sort-products").value;
    const visible = products.filter((product) => [product.name, product.descriptor, product.code].join(" ").toLowerCase().includes(term));

    if (sort === "low") visible.sort((a, b) => a.price - b.price);
    if (sort === "high") visible.sort((a, b) => b.price - a.price);

    select("#product-total").textContent = String(visible.length).padStart(2, "0") + " PIECES / DROP 01";

    if (visible.length === 0) {
        productGrid.innerHTML = '<p class="empty-results">NO MATCH FOUND. TRY ANOTHER SEARCH.</p>';
        return;
    }

    productGrid.innerHTML = visible.map((product) => {
        return '<article class="product-card">' +
            '<div class="product-art" data-code="' + product.code + '">' +
                '<img src="' + product.image + '" alt="' + product.imageAlt + '" loading="lazy" decoding="async">' +
                '<span class="product-tag">' + product.tag + '</span>' +
            '</div>' +
            '<div class="product-info"><div><h3>' + product.name + '</h3><p>' + product.descriptor + '</p></div>' +
                '<span class="product-price">' + formatMoney(product.price) + '</span></div>' +
            '<button class="add-button" data-add="' + product.id + '"><span>ADD TO BAG</span><span aria-hidden="true">＋</span></button>' +
        '</article>';
    }).join("");
}

function addToCart(productId) {
    const existing = cart.find((item) => item.id === productId);
    if (existing) existing.qty += 1;
    else cart.push({ id: productId, qty: 1 });
    saveCart();
    renderCart();
    showToast("ADDED TO YOUR BAG.");
}

function changeQuantity(productId, amount) {
    const item = cart.find((entry) => entry.id === productId);
    if (!item) return;
    item.qty += amount;
    if (item.qty <= 0) cart = cart.filter((entry) => entry.id !== productId);
    saveCart();
    renderCart();
}

function renderCart() {
    const count = cart.reduce((total, item) => total + item.qty, 0);
    const subtotal = cart.reduce((total, item) => {
        const product = products.find((entry) => entry.id === item.id);
        return total + (product ? product.price * item.qty : 0);
    }, 0);

    cartCount.textContent = String(count).padStart(2, "0");
    select("#cart-items").innerHTML = cart.map((item) => {
        const product = products.find((entry) => entry.id === item.id);
        if (!product) return "";
        return `
            <div class="cart-row">
                <div class="cart-thumb">
                    <img src="${product.image}" alt="">
                </div>
                <div>
                    <h3>${product.name}</h3>
                    <p>${formatMoney(product.price)} EACH</p>
                    <div class="quantity">
                        <button
                            type="button"
                            data-qty="${product.id}"
                            data-change="-1"
                            aria-label="Decrease quantity"
                        >−</button>
                        <span>${item.qty}</span>
                        <button
                            type="button"
                            data-qty="${product.id}"
                            data-change="1"
                            aria-label="Increase quantity"
                        >＋</button>
                    </div>
                </div>
                <strong>${formatMoney(product.price * item.qty)}</strong>
            </div>
        `;
    }).join("");

    select("#cart-empty").hidden = cart.length > 0;
    select("#cart-foot").hidden = cart.length === 0;
    select("#cart-subtotal").textContent = formatMoney(subtotal);
}

function openCart() {
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartOverlay.hidden = false;
    document.body.classList.add("cart-open");
    select("#cart-close").focus();
}

function closeCart() {
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartOverlay.hidden = true;
    document.body.classList.remove("cart-open");
    select("#cart-open").focus();
}

// Product search, sorting and add-to-bag actions.
productGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (button) addToCart(button.dataset.add);
});
select("#product-search").addEventListener("input", renderProducts);
select("#sort-products").addEventListener("change", renderProducts);

// Shopping bag actions.
select("#cart-items").addEventListener("click", (event) => {
    const button = event.target.closest("[data-qty]");
    if (button) changeQuantity(button.dataset.qty, Number(button.dataset.change));
});
select("#cart-open").addEventListener("click", openCart);
select("#cart-close").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
select("#continue-shopping").addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) closeCart();
});

// Mobile navigation.
select("#menu-toggle").addEventListener("click", () => {
    const nav = select("#mobile-nav");
    const isOpen = nav.classList.toggle("open");
    const button = select("#menu-toggle");
    button.setAttribute("aria-expanded", String(isOpen));
    button.innerHTML = isOpen ? "CLOSE <span>×</span>" : "MENU <span>+</span>";
});
select("#mobile-nav").addEventListener("click", (event) => {
    if (!event.target.closest("a")) return;
    select("#mobile-nav").classList.remove("open");
    select("#menu-toggle").setAttribute("aria-expanded", "false");
    select("#menu-toggle").innerHTML = "MENU <span>+</span>";
});

// Demo checkout does not take payment or create an order.
select("#checkout-button").addEventListener("click", () => {
    showToast("DEMO ONLY — OWNER MUST CONFIGURE REAL ORDERING.");
});

// Initial page state.
renderProducts();
renderCart();