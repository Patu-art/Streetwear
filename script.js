"use strict";

/* STREETFORM — Drop 001 concept store. All catalogue data is demonstration content. */

const products = [
    { id: "sf001", code: "SF—001", name: "THE NOISE TEE", descriptor: "RELAXED / GRAPHIC", price: 399, tag: "THE FIRST PIECE", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1100&q=88", alt: "White T-shirt photographed as an apparel product" },
    { id: "sf002", code: "SF—002", name: "OFF GRID TEE", descriptor: "EVERYDAY / STREET", price: 499, tag: "NEW PERSPECTIVE", image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1100&q=88", alt: "Casual streetwear outfit in an outdoor setting" },
    { id: "sf003", code: "SF—003", name: "BLANK CANVAS", descriptor: "CLEAN / ESSENTIAL", price: 299, tag: "THE EVERYDAY", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1100&q=88", alt: "Editorial street fashion look" },
    { id: "sf004", code: "SF—004", name: "AFTER HOURS TEE", descriptor: "RELAXED / EXPRESSION", price: 599, tag: "AFTER DARK", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1100&q=88", alt: "Fashion editorial portrait in contemporary clothing" }
];

const $ = (selector, root = document) => root.querySelector(selector);
const productGrid = $("#product-grid");
const cartDrawer = $("#cart-drawer");
const cartOverlay = $("#cart-overlay");
const toast = $("#toast");
let activeFilter = "all";
let toastTimer;
let lastFocusedElement = null;
let cart = readCart();

function readCart() {
    try {
        const stored = JSON.parse(localStorage.getItem("streetform-cart") || "[]");
        if (!Array.isArray(stored)) return [];
        return stored
            .filter((item) => products.some((product) => product.id === item.id) && Number.isInteger(item.qty) && item.qty > 0)
            .map((item) => ({ id: item.id, qty: Math.min(item.qty, 99) }));
    } catch {
        return [];
    }
}

function persistCart() {
    try {
        localStorage.setItem("streetform-cart", JSON.stringify(cart));
    } catch {
        notify("BROWSER STORAGE IS UNAVAILABLE. YOUR BAG MAY NOT BE SAVED.");
    }
}

function money(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(value);
}

function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2400);
}

function getVisibleProducts() {
    const term = $("#product-search").value.trim().toLowerCase();
    let visible = products.filter((product) => {
        const matchesSearch = [product.name, product.descriptor, product.code].join(" ").toLowerCase().includes(term);
        const matchesFilter = activeFilter === "all" || (activeFilter === "under400" && product.price < 400);
        return matchesSearch && matchesFilter;
    });

    const sort = $("#sort-products").value;
    if (sort === "low") visible = [...visible].sort((a, b) => a.price - b.price);
    if (sort === "high") visible = [...visible].sort((a, b) => b.price - a.price);
    return visible;
}

function renderProducts() {
    const visible = getVisibleProducts();
    $("#product-total").textContent = String(visible.length).padStart(2, "0") + " PIECES SHOWN";

    if (!visible.length) {
        productGrid.innerHTML = '<p class="empty-results">NOTHING IN THIS EDIT. TRY ANOTHER SEARCH.</p>';
        return;
    }

    productGrid.innerHTML = visible.map((product) => `
        <article class="product-card">
            <div class="product-image" data-code="${product.code}">
                <img src="${product.image}" alt="${product.alt}" loading="lazy" decoding="async">
                <span class="product-tag">${product.tag}</span>
            </div>
            <div class="product-meta">
                <div><h3>${product.name}</h3><p>${product.descriptor}</p></div>
                <span class="product-price">${money(product.price)}</span>
            </div>
            <button class="add-button" type="button" data-add="${product.id}">
                <span>ADD TO BAG</span><span aria-hidden="true">＋</span>
            </button>
        </article>
    `).join("");
}

function addToBag(id) {
    const item = cart.find((entry) => entry.id === id);
    if (item) {
        if (item.qty >= 99) {
            notify("MAXIMUM DEMO QUANTITY REACHED.");
            return;
        }
        item.qty += 1;
    } else {
        cart.push({ id, qty: 1 });
    }
    persistCart();
    renderCart();
    notify("ADDED TO YOUR BAG.");
}

function updateQuantity(id, amount) {
    const item = cart.find((entry) => entry.id === id);
    if (!item) return;
    item.qty += amount;
    if (item.qty <= 0) cart = cart.filter((entry) => entry.id !== id);
    persistCart();
    renderCart();
}

function renderCart() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => {
        const product = products.find((entry) => entry.id === item.id);
        return sum + (product ? product.price * item.qty : 0);
    }, 0);

    $("#cart-count").textContent = String(count);
    $("#cart-items").innerHTML = cart.map((item) => {
        const product = products.find((entry) => entry.id === item.id);
        if (!product) return "";
        return `
            <article class="cart-row">
                <div class="cart-thumb"><img src="${product.image}" alt=""></div>
                <div>
                    <h3>${product.name}</h3>
                    <p>${money(product.price)} EACH</p>
                    <div class="quantity">
                        <button type="button" data-qty="${product.id}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
                        <span aria-live="polite">${item.qty}</span>
                        <button type="button" data-qty="${product.id}" data-change="1" aria-label="Add one ${product.name}">＋</button>
                    </div>
                </div>
                <strong>${money(product.price * item.qty)}</strong>
            </article>
        `;
    }).join("");

    $("#cart-empty").hidden = cart.length > 0;
    $("#cart-foot").hidden = cart.length === 0;
    $("#cart-subtotal").textContent = money(subtotal);
}

function openBag() {
    lastFocusedElement = document.activeElement;
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartDrawer.setAttribute("aria-modal", "true");
    cartOverlay.hidden = false;
    document.body.classList.add("cart-open");
    $("#cart-close").focus();
}

function closeBag() {
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartDrawer.removeAttribute("aria-modal");
    cartOverlay.hidden = true;
    document.body.classList.remove("cart-open");
    if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus();
}

function trapBagFocus(event) {
    if (event.key !== "Tab" || !cartDrawer.classList.contains("is-open")) return;
    const focusable = [...cartDrawer.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
}

productGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (button) addToBag(button.dataset.add);
});

$("#product-search").addEventListener("input", renderProducts);
$("#sort-products").addEventListener("change", renderProducts);

document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;
        document.querySelectorAll("[data-filter]").forEach((filterButton) => {
            const selected = filterButton === button;
            filterButton.classList.toggle("is-active", selected);
            filterButton.setAttribute("aria-pressed", String(selected));
        });
        renderProducts();
    });
});

$("#cart-items").addEventListener("click", (event) => {
    const button = event.target.closest("[data-qty]");
    if (button) updateQuantity(button.dataset.qty, Number(button.dataset.change));
});

$("#cart-open").addEventListener("click", openBag);
$("#cart-close").addEventListener("click", closeBag);
cartOverlay.addEventListener("click", closeBag);
$("#continue-shopping").addEventListener("click", closeBag);

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) closeBag();
    trapBagFocus(event);
});

$("#menu-toggle").addEventListener("click", () => {
    const nav = $("#main-nav");
    const button = $("#menu-toggle");
    const isOpen = nav.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(isOpen));
    button.innerHTML = isOpen ? "CLOSE <span>×</span>" : "MENU <span>+</span>";
});

$("#main-nav").addEventListener("click", (event) => {
    if (!event.target.closest("a")) return;
    $("#main-nav").classList.remove("is-open");
    $("#menu-toggle").setAttribute("aria-expanded", "false");
    $("#menu-toggle").innerHTML = "MENU <span>+</span>";
});

$("#checkout-button").addEventListener("click", () => {
    notify("DEMO ONLY — REAL CHECKOUT IS NOT CONNECTED.");
});

renderProducts();
renderCart();
