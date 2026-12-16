// POSHAK CLOTH HOUSE - Supabase connected storefront

const SUPABASE_URL = "https://kedwmrkqhkhvkjlduuzm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_lyKyd6bCh4GpXZdTgRyD3A_Ln-XL9mC";

let products = [];
const SHOP_WHATSAPP = "923194390873";
let cart = [];
let activeFilter = "All";

const money = amount => "Rs. " + Number(amount).toLocaleString("en-PK");
const productGrid = document.getElementById("productGrid");

// LOAD PRODUCTS FROM SUPABASE
async function loadProducts() {
  productGrid.innerHTML = "<p>Loading products...</p>";

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/products?select=*&active=eq.true&stock=gt.0&order=created_at.desc`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const data = await response.json();

    products = data.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category || "Other",
      price: Number(p.price),
      description: p.description || "",
      image: p.image_url || "",
      tag: "AVAILABLE",
      sizes: p.sizes,
      colour: p.colour,
      stock: Number(p.stock)
    }));

    renderProducts();

  } catch (error) {
    console.error("Products loading error:", error);
    productGrid.innerHTML =
      "<p>Products could not be loaded. Please try again later.</p>";
  }
}

// DISPLAY PRODUCTS
function renderProducts() {
  const term = document.getElementById("searchInput").value.trim().toLowerCase();

  const visible = products.filter(p =>
    (activeFilter === "All" || p.category === activeFilter) &&
    (p.name.toLowerCase().includes(term) ||
     p.category.toLowerCase().includes(term))
  );

  productGrid.innerHTML = visible.length
    ? visible.map(p => `
      <article class="product-card">
        <div class="product-image-wrap">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
          <span class="product-tag">${p.tag}</span>
          <button class="add-button" onclick="addToCart('${p.id}')">ADD TO BAG +</button>
        </div>
        <div class="product-info">
          <h3>${p.name}</h3>
          <div class="product-meta">
            <strong>${money(p.price)}</strong>
            <span>${p.category.toUpperCase()}</span>
          </div>
        </div>
      </article>`).join("")
    : "<p>No products found. Try another search.</p>";
}

// ADD TO CART
function addToCart(id) {
  const product = products.find(p => String(p.id) === String(id));
  if (!product) return;

  const found = cart.find(item => String(item.id) === String(id));

  if (found) {
    if (found.qty >= product.stock) {
      alert("Sorry, only " + product.stock + " items are available.");
      return;
    }
    found.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  renderCart();
  openCart();
}

// CHANGE QUANTITY
function changeQty(id, delta) {
  const item = cart.find(p => String(p.id) === String(id));
  if (!item) return;

  if (delta > 0 && item.qty >= item.stock) {
    alert("Sorry, only " + item.stock + " items are available.");
    return;
  }

  item.qty += delta;

  if (item.qty <= 0) {
    cart = cart.filter(p => String(p.id) !== String(id));
  }

  renderCart();
}

// REMOVE ITEM
function removeItem(id) {
  cart = cart.filter(p => String(p.id) !== String(id));
  renderCart();
}

// CART TOTAL
function cartTotal() {
  return cart.reduce((sum, p) => sum + p.price * p.qty, 0);
}

// DISPLAY CART
function renderCart() {
  document.getElementById("cartCount").textContent =
    cart.reduce((sum, p) => sum + p.qty, 0);

  document.getElementById("cartTotal").textContent = money(cartTotal());
  document.getElementById("checkoutTotal").textContent = money(cartTotal());

  const holder = document.getElementById("cartItems");

  holder.innerHTML = cart.length
    ? cart.map(p => `
      <div class="cart-row">
        <img src="${p.image}" alt="">
        <div>
          <h4>${p.name}</h4>
          <p>${money(p.price)} each</p>
          <div class="quantity">
            <button onclick="changeQty('${p.id}',-1)">−</button>
            <span>${p.qty}</span>
            <button onclick="changeQty('${p.id}',1)">+</button>
          </div>
        </div>
        <button class="remove-item" onclick="removeItem('${p.id}')">Remove</button>
      </div>`).join("")
    : '<p class="empty-cart">Your bag is waiting for something lovely.</p>';
}

// OPEN CART
function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "false");
  document.getElementById("cartOverlay").classList.add("show");
}

// CLOSE CART
function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden", "true");
  document.getElementById("cartOverlay").classList.remove("show");
}

// OPEN CHECKOUT
function openCheckout() {
  if (!cart.length) {
    alert("Your shopping bag is empty.");
    return;
  }

  closeCart();
  document.getElementById("checkoutTotal").textContent = money(cartTotal());
  document.getElementById("checkoutModal").classList.add("show");
}

// CLOSE CHECKOUT
function closeCheckout() {
  document.getElementById("checkoutModal").classList.remove("show");
}

// FILTER PRODUCTS
document.getElementById("filters").addEventListener("click", e => {
  const btn = e.target.closest("[data-filter]");
  if (!btn) return;

  activeFilter = btn.dataset.filter;

  document.querySelectorAll(".filter").forEach(b =>
    b.classList.toggle("active", b === btn)
  );

  renderProducts();
});

// SEARCH
document.getElementById("searchInput").addEventListener("input", renderProducts);

// CART BUTTONS
document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("cartOverlay").addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", openCheckout);
document.getElementById("closeCheckout").addEventListener("click", closeCheckout);

// CLOSE CHECKOUT WHEN CLICKING OUTSIDE
document.getElementById("checkoutModal").addEventListener("click", e => {
  if (e.target.id === "checkoutModal") closeCheckout();
});

// MOBILE MENU
document.getElementById("menuToggle").addEventListener("click", () =>
  document.getElementById("mainNav").classList.toggle("open")
);

document.querySelectorAll(".main-nav a").forEach(a =>
  a.addEventListener("click", () =>
    document.getElementById("mainNav").classList.remove("open")
  )
);

// CATEGORY LINKS
document.querySelectorAll("[data-category]").forEach(a =>
  a.addEventListener("click", () => {
    activeFilter = a.dataset.category;

    document.querySelectorAll(".filter").forEach(b =>
      b.classList.toggle("active", b.dataset.filter === activeFilter)
    );

    renderProducts();
  })
);

// CHECKOUT AND SAVE ORDER TO SUPABASE
document.getElementById("checkoutForm").addEventListener("submit", async e => {
  e.preventDefault();

  if (!cart.length) {
    alert("Your shopping bag is empty.");
    closeCheckout();
    return;
  }

  const form = e.currentTarget;
  const submitButton = form.querySelector('[type="submit"]');

  const data = new FormData(form);
  const name = String(data.get("customerName") || "").trim();
  const phone = String(data.get("phone") || "").trim();
  const address = String(data.get("address") || "").trim();
  const notes = String(data.get("notes") || "").trim();

  const total = cartTotal();

  const orderItems = cart.map(p => ({
    product_id: p.id,
    name: p.name,
    price: p.price,
    quantity: p.qty,
    size: p.sizes || "",
    colour: p.colour || ""
  }));

  const lines = cart.map(p =>
    `• ${p.name} x ${p.qty} = ${money(p.price * p.qty)}`
  ).join("\n");

  const message =
    `Assalam-o-Alaikum POSHAK CLOTH HOUSE!\n\n` +
    `I would like to place a Cash on Delivery order.\n\n` +
    `Customer: ${name}\nPhone: ${phone}\n` +
    `Delivery address: ${address}\n\nORDER:\n${lines}\n\n` +
    `Total: ${money(total)}\nPayment: Cash on Delivery` +
    `${notes ? `\nNotes: ${notes}` : ""}\n\nPlease confirm my order.`;

  const whatsappUrl =
    `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(message)}`;

  // Open a temporary window so the browser does not block WhatsApp
  const whatsappWindow = window.open("about:blank", "_blank");

  if (submitButton) submitButton.disabled = true;

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/orders`,
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          customer_address: address,
          items: orderItems,
          total: total,
          status: "pending"
        })
      }
    );

    if (!response.ok) {
      throw new Error(await response.text());
    }

    // Clear cart only after successful order saving
    cart = [];
    renderCart();
    closeCheckout();
    form.reset();

    // Open WhatsApp after saving the order
    if (whatsappWindow && !whatsappWindow.closed) {
      whatsappWindow.location.href = whatsappUrl;
    } else {
      window.location.href = whatsappUrl;
    }

    alert("Your order has been saved! Please send the WhatsApp message.");

  } catch (error) {
    console.error("Order submission error:", error);

    if (whatsappWindow && !whatsappWindow.closed) {
      whatsappWindow.close();
    }

    alert("Order could not be saved. Please try again.");

  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

// CURRENT YEAR
document.getElementById("year").textContent = new Date().getFullYear();

// INITIALIZE
renderCart();
loadProducts();
