// POSHAK CLOTH HOUSE - customer storefront
// Replace these sample products with the shop's real catalogue.
// The future admin portal will manage products from a shared database.
const products = [
  {id:1,name:"Classic Lawn Suit",category:"Women",price:3490,tag:"NEW ARRIVAL",image:"https://images.unsplash.com/photo-1583391733956-6c78276477e3?auto=format&fit=crop&w=700&q=80"},
  {id:2,name:"Everyday Kurta",category:"Men",price:2790,tag:"BESTSELLER",image:"https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=700&q=80"},
  {id:3,name:"Embroidered 3-Piece",category:"Women",price:5990,tag:"LIMITED EDITION",image:"https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80"},
  {id:4,name:"Traditional Waistcoat",category:"Men",price:4290,tag:"NEW ARRIVAL",image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=80"},
  {id:5,name:"Little Star Outfit",category:"Kids",price:1990,tag:"JUST IN",image:"https://images.unsplash.com/photo-1519238263530-99c2c4b4b6b8?auto=format&fit=crop&w=700&q=80"},
  {id:6,name:"Elegant Summer Dress",category:"Women",price:3890,tag:"EDITOR'S PICK",image:"https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=700&q=80"},
  {id:7,name:"Casual Cotton Shirt",category:"Men",price:2290,tag:"EVERYDAY",image:"https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=80"},
  {id:8,name:"Kids Festive Set",category:"Kids",price:2490,tag:"SPECIAL",image:"https://images.unsplash.com/photo-1519238263530-99c2c4b4b6b8?auto=format&fit=crop&w=700&q=80"}
];
const SHOP_WHATSAPP = "923194390873";
let cart = [];
let activeFilter = "All";

const money = amount => "Rs. " + amount.toLocaleString("en-PK");
const productGrid = document.getElementById("productGrid");

function renderProducts(){
  const term = document.getElementById("searchInput").value.trim().toLowerCase();
  const visible = products.filter(p => (activeFilter === "All" || p.category === activeFilter) && (p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)));
  productGrid.innerHTML = visible.length ? visible.map(p => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <span class="product-tag">${p.tag}</span>
        <button class="add-button" onclick="addToCart(${p.id})">ADD TO BAG +</button>
      </div>
      <div class="product-info"><h3>${p.name}</h3><div class="product-meta"><strong>${money(p.price)}</strong><span>${p.category.toUpperCase()}</span></div></div>
    </article>`).join("") : '<p>No products found. Try another search.</p>';
}

function addToCart(id){
  const found = cart.find(item => item.id === id);
  if(found) found.qty++;
  else cart.push({...products.find(p => p.id === id), qty:1});
  renderCart();
  openCart();
}
function changeQty(id, delta){
  const item = cart.find(p => p.id === id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0) cart = cart.filter(p => p.id !== id);
  renderCart();
}
function removeItem(id){cart = cart.filter(p => p.id !== id);renderCart()}
function cartTotal(){return cart.reduce((sum,p)=>sum+p.price*p.qty,0)}
function renderCart(){
  document.getElementById("cartCount").textContent = cart.reduce((sum,p)=>sum+p.qty,0);
  document.getElementById("cartTotal").textContent = money(cartTotal());
  document.getElementById("checkoutTotal").textContent = money(cartTotal());
  const holder = document.getElementById("cartItems");
  holder.innerHTML = cart.length ? cart.map(p=>`
    <div class="cart-row">
      <img src="${p.image}" alt="">
      <div><h4>${p.name}</h4><p>${money(p.price)} each</p><div class="quantity"><button onclick="changeQty(${p.id},-1)">−</button><span>${p.qty}</span><button onclick="changeQty(${p.id},1)">+</button></div></div>
      <button class="remove-item" onclick="removeItem(${p.id})">Remove</button>
    </div>`).join("") : '<p class="empty-cart">Your bag is waiting for something lovely.</p>';
}
function openCart(){
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden","false");
  document.getElementById("cartOverlay").classList.add("show");
}
function closeCart(){
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartDrawer").setAttribute("aria-hidden","true");
  document.getElementById("cartOverlay").classList.remove("show");
}
function openCheckout(){
  if(!cart.length){alert("Your shopping bag is empty.");return;}
  closeCart();
  document.getElementById("checkoutTotal").textContent = money(cartTotal());
  document.getElementById("checkoutModal").classList.add("show");
}
function closeCheckout(){document.getElementById("checkoutModal").classList.remove("show")}

document.getElementById("filters").addEventListener("click",e=>{
  const btn=e.target.closest("[data-filter]");
  if(!btn)return;
  activeFilter=btn.dataset.filter;
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===btn));
  renderProducts();
});
document.getElementById("searchInput").addEventListener("input",renderProducts);
document.getElementById("openCart").addEventListener("click",openCart);
document.getElementById("closeCart").addEventListener("click",closeCart);
document.getElementById("cartOverlay").addEventListener("click",closeCart);
document.getElementById("checkoutButton").addEventListener("click",openCheckout);
document.getElementById("closeCheckout").addEventListener("click",closeCheckout);
document.getElementById("checkoutModal").addEventListener("click",e=>{if(e.target.id==="checkoutModal")closeCheckout()});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));
document.querySelectorAll("[data-category]").forEach(a=>a.addEventListener("click",()=>{
  activeFilter=a.dataset.category;
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter===activeFilter));
  renderProducts();
}));
document.getElementById("checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  if(!cart.length){alert("Your shopping bag is empty.");closeCheckout();return;}
  const data=new FormData(e.currentTarget);
  const name=data.get("customerName").trim();
  const phone=data.get("phone").trim();
  const address=data.get("address").trim();
  const notes=data.get("notes").trim();
  const lines=cart.map(p=>`• ${p.name} x ${p.qty} = ${money(p.price*p.qty)}`).join("\n");
  const message=`Assalam-o-Alaikum POSHAK CLOTH HOUSE!\n\nI would like to place a Cash on Delivery order.\n\nCustomer: ${name}\nPhone: ${phone}\nDelivery address: ${address}\n\nORDER:\n${lines}\n\nTotal: ${money(cartTotal())}\nPayment: Cash on Delivery${notes?`\nNotes: ${notes}`:""}\n\nPlease confirm my order.`;
  const url=`https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(message)}`;
  window.open(url,"_blank","noopener");
  closeCheckout();
});
document.getElementById("year").textContent=new Date().getFullYear();
renderProducts();
renderCart();
