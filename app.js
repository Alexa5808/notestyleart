// Email destino de la tienda.
// Para futuras modificaciones, cambia solo este valor.
const STORE_EMAIL = "notestyleartesanal@gmail.com";

// Referencia al formulario principal de solicitud.
const form = document.getElementById("orderForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");

// Controles de la barra lateral deslizante.
const openShopBtn = document.getElementById("openShopBtn");
const openShopFromHero = document.getElementById("openShopFromHero");
const closeShopBtn = document.getElementById("closeShopBtn");
const drawerOverlay = document.getElementById("drawerOverlay");
const cartCountBadge = document.getElementById("cartCountBadge");
const drawerCheckoutBtn = document.getElementById("drawerCheckoutBtn");
const mainCheckoutBtn = document.getElementById("mainCheckoutBtn");
const pageLoader = document.getElementById("pageLoader");
const loaderMessage = document.getElementById("loaderMessage");

// Botones de cada tarjeta para agregar productos al carrito.
const addCartButtons = document.querySelectorAll(".add-cart-btn");

// Elementos visuales del carrito.
const cartItemsList = document.getElementById("cartItems");
const cartStatus = document.getElementById("cartStatus");
const cartTotal = document.getElementById("cartTotal");

// Estado del carrito.
const cart = [];
let checkoutInProgress = false;

// Muestra en pantalla el email de destino actual para que el usuario lo vea.
document.getElementById("storeEmail").textContent = STORE_EMAIL;

// Actualiza automaticamente el anio del footer.
document.getElementById("year").textContent = new Date().getFullYear();

function parsePrice(priceText) {
    return Number(priceText.replace("$", ""));
}

function formatPrice(value) {
    return `$${value.toFixed(2)}`;
}

function getCartSummary() {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const totalAmount = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    return { totalItems, totalAmount };
}

function openShopDrawer() {
    document.body.classList.add("drawer-open");
}

function closeShopDrawer() {
    document.body.classList.remove("drawer-open");
}

function showPageLoader(message) {
    loaderMessage.textContent = message;
    pageLoader.classList.remove("hidden");
    document.body.classList.add("loading");
}

function hidePageLoader() {
    pageLoader.classList.add("hidden");
    document.body.classList.remove("loading");
}

function setDrawerCheckoutLabel(label) {
    const textNode = drawerCheckoutBtn.querySelector(".text");

    if (textNode) {
        textNode.textContent = label;
        return;
    }

    drawerCheckoutBtn.textContent = label;
}

function setCheckoutButtonsLoading(isLoading) {
    drawerCheckoutBtn.disabled = isLoading;
    mainCheckoutBtn.disabled = isLoading;
    setDrawerCheckoutLabel(isLoading ? "Preparando correo..." : "Comprar ahora");
    mainCheckoutBtn.textContent = isLoading ? "Preparando correo..." : "Pagar por email";
}

function renderCart() {
    cartItemsList.innerHTML = "";

    const summary = getCartSummary();
    cartCountBadge.textContent = String(summary.totalItems);

    if (cart.length === 0) {
        cartStatus.textContent = "Aun no agregas productos.";
        cartTotal.textContent = "$0.00";
        return;
    }

    cartStatus.textContent = "Revisa cantidades y luego pulsa \"Pagar por email\".";

    cart.forEach((item) => {
        const row = document.createElement("li");
        row.className = "cart-item";

        const info = document.createElement("div");
        info.innerHTML = `
            <p class="cart-item-name">${item.product}</p>
            <p class="cart-item-meta">${formatPrice(item.price)} c/u</p>
        `;

        const actions = document.createElement("div");
        actions.className = "cart-item-actions";

        const decreaseButton = document.createElement("button");
        decreaseButton.type = "button";
        decreaseButton.className = "qty-btn";
        decreaseButton.textContent = "-";
        decreaseButton.setAttribute("aria-label", `Quitar una unidad de ${item.product}`);
        decreaseButton.addEventListener("click", () => {
            item.quantity -= 1;

            if (item.quantity <= 0) {
                const index = cart.findIndex((cartItem) => cartItem.product === item.product);
                if (index !== -1) {
                    cart.splice(index, 1);
                }
            }

            renderCart();
        });

        const qty = document.createElement("span");
        qty.className = "qty-value";
        qty.textContent = String(item.quantity);

        const increaseButton = document.createElement("button");
        increaseButton.type = "button";
        increaseButton.className = "qty-btn";
        increaseButton.textContent = "+";
        increaseButton.setAttribute("aria-label", `Agregar una unidad de ${item.product}`);
        increaseButton.addEventListener("click", () => {
            item.quantity += 1;
            renderCart();
        });

        actions.append(decreaseButton, qty, increaseButton);
        row.append(info, actions);
        cartItemsList.appendChild(row);
    });

    cartTotal.textContent = formatPrice(summary.totalAmount);
}

function addToCart(product, priceText) {
    const existingItem = cart.find((item) => item.product === product);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            product,
            price: parsePrice(priceText),
            quantity: 1
        });
    }

    renderCart();
}

// Al pulsar "Agregar al carrito", guarda el producto y baja al bloque de pago.
addCartButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
        const productCard = event.currentTarget.closest(".product");
        const product = productCard.dataset.product;
        const price = productCard.dataset.price;

        addToCart(product, price);
        openShopDrawer();
    });
});

openShopBtn.addEventListener("click", openShopDrawer);
openShopFromHero.addEventListener("click", () => {
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
});
closeShopBtn.addEventListener("click", closeShopDrawer);
drawerOverlay.addEventListener("click", closeShopDrawer);

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeShopDrawer();
    }
});

// Boton rapido desde la barra: tramita el email o lleva al formulario si faltan datos.
drawerCheckoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
        cartStatus.textContent = "Agrega al menos una libreta antes de tramitar el pedido.";
        return;
    }

    closeShopDrawer();

    if (form.checkValidity()) {
        form.requestSubmit();
        return;
    }

    document.getElementById("pedido").scrollIntoView({ behavior: "smooth" });
    nameInput.focus();
});

// Construye y abre el correo con todos los productos del carrito.
function openCartCheckoutEmail(details) {
    const summary = getCartSummary();
    const subject = `Pedido Libreta Nova - ${summary.totalItems} productos`;

    const productsLines = cart.map((item) => {
        const subtotal = item.price * item.quantity;
        return `- ${item.product} | Cantidad: ${item.quantity} | Subtotal: ${formatPrice(subtotal)}`;
    });

    const bodyLines = [
        "Hola, quiero realizar la siguiente compra:",
        "",
        ...productsLines,
        "",
        `Total de unidades: ${summary.totalItems}`,
        `Total a pagar: ${formatPrice(summary.totalAmount)}`,
        "",
        `Nombre: ${details.name}`,
        `Email de contacto: ${details.email}`,
        "",
        "Notas adicionales:",
        details.message || "Sin notas adicionales."
    ];

    const mailto = `mailto:${STORE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
    window.location.href = mailto;
}

function processCheckout(details) {
    if (checkoutInProgress) {
        return;
    }

    checkoutInProgress = true;
    setCheckoutButtonsLoading(true);
    showPageLoader("Preparando pedido por email...");

    setTimeout(() => {
        openCartCheckoutEmail(details);

        setTimeout(() => {
            setCheckoutButtonsLoading(false);
            hidePageLoader();
            checkoutInProgress = false;
        }, 1000);
    }, 650);
}

// Intercepta el pago del formulario para validar datos y carrito antes de abrir el correo.
form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.reportValidity()) {
        return;
    }

    if (cart.length === 0) {
        cartStatus.textContent = "Agrega al menos una libreta antes de pagar.";
        openShopDrawer();
        return;
    }

    const details = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        message: messageInput.value.trim()
    };

    processCheckout(details);
});

renderCart();

window.addEventListener("load", () => {
    setTimeout(() => {
        hidePageLoader();
    }, 700);
});
