const bar = document.getElementById("bar");
const close = document.getElementById("close");
const nav = document.getElementById("navbar");

if (bar) {
  bar.addEventListener("click", () => {
    nav.classList.add("active");
  });
}

if (close) {
  close.addEventListener("click", () => {
    nav.classList.remove("active");
  });
}

// "Shop Now" button on the HOME page goes to the Shop page
const shopNowBtn = document.getElementById("shopNowBtn");

if (shopNowBtn) {
  shopNowBtn.addEventListener("click", () => {
    window.location.href = "shop.html";
  });
}

// =====================================================================
// CART: the sizes, and the small tools used by every page
// =====================================================================
const sizeList = ["Small", "Medium", "Large", "XL", "XXL"];

// read the cart from the browser's memory
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("infiniteLeafCart")) || [];
  } catch (error) {
    return [];
  }
}

// save the cart, then update the little number on the cart icon
function saveCart(cart) {
  localStorage.setItem("infiniteLeafCart", JSON.stringify(cart));
  updateCartCount();
}

// the little number on the cart icon (how many items are in the cart)
function updateCartCount() {
  let total = 0;
  getCart().forEach((item) => {
    total += item.qty;
  });

  document
    .querySelectorAll(
      '#navbar a[href="cart.html"], #mobile a[href="cart.html"]',
    )
    .forEach((link) => {
      let badge = link.querySelector(".cart-count");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "cart-count";
        link.appendChild(badge);
      }
      badge.textContent = total;
      badge.style.display = total > 0 ? "flex" : "none";
    });
}

// a small message at the bottom of the screen
function showToast(message) {
  const old = document.getElementById("toast");
  if (old) old.remove();

  const toast = document.createElement("div");
  toast.id = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2500);
}

// put a product in the cart
function addToCart(productId, color, size, qty) {
  const product = products[productId];
  const cart = getCart();

  // same product + same color + same size? just add to its quantity
  const found = cart.find(
    (item) =>
      item.id === productId && item.color === color && item.size === size,
  );

  if (found) {
    found.qty += qty;
  } else {
    cart.push({
      id: productId,
      name: product.name,
      price: product.price,
      image: product.images[0],
      color: color,
      size: size,
      qty: qty,
    });
  }

  saveCart(cart);
  showToast(product.name + " was added to your cart");
}

// fill a <select> with a list of choices
function fillSelect(select, firstText, list) {
  select.innerHTML = "";
  const first = document.createElement("option");
  first.value = "";
  first.textContent = firstText;
  select.appendChild(first);

  list.forEach((choice) => {
    const option = document.createElement("option");
    option.value = choice;
    option.textContent = choice;
    select.appendChild(option);
  });
}

// the number on the cart icon is updated on every page
updateCartCount();

//  click a product -> open that product's own page
const productCards = document.querySelectorAll(".pro");

productCards.forEach((card) => {
  card.addEventListener("click", (event) => {
    // the small cart icon has its own job (next problem)
    if (event.target.closest(".cart")) return;

    const picture = card.querySelector("img").getAttribute("src"); // example: Pic/FP/p2.jpg
    const productId = picture.split("/").pop().split(".")[0]; // example: p2
    window.location.href = "sproduct.html?id=" + productId;
  });
});

// =====================================================================
// click the small CART ICON of a product -> choose color + size -> Add To Cart
// =====================================================================
let modalProductId = null;

function getProductId(card) {
  const picture = card.querySelector("img").getAttribute("src"); // example: Pic/FP/p2.jpg
  return picture.split("/").pop().split(".")[0]; // example: p2
}

function buildCartModal() {
  if (document.getElementById("cartModal")) return;

  document.body.insertAdjacentHTML(
    "beforeend",
    `<div id="cartModal" class="cart-modal">
       <div class="cart-modal-box">
         <button type="button" id="cmClose" class="cart-modal-close">&times;</button>
         <img id="cmImg" class="cart-modal-img" src="" alt="" />
         <div class="cart-modal-info">
           <h4 id="cmName"></h4>
           <p id="cmPrice"></p>
           <label for="cmColor">Color</label>
           <select id="cmColor"></select>
           <label for="cmSize">Size</label>
           <select id="cmSize"></select>
           <label for="cmQty">Quantity</label>
           <input type="number" id="cmQty" value="1" min="1" />
           <button type="button" id="cmAdd" class="normal">Add To Cart</button>
         </div>
       </div>
     </div>`,
  );

  document.getElementById("cmClose").addEventListener("click", closeCartModal);

  // click the dark area outside the box to close
  document.getElementById("cartModal").addEventListener("click", (event) => {
    if (event.target.id === "cartModal") closeCartModal();
  });

  document.getElementById("cmAdd").addEventListener("click", () => {
    const color = document.getElementById("cmColor").value;
    const size = document.getElementById("cmSize").value;
    const qty = parseInt(document.getElementById("cmQty").value);

    if (!color) return showToast("Please select a color");
    if (!size) return showToast("Please select a size");
    if (!qty || qty < 1) return showToast("Quantity must be at least 1");

    addToCart(modalProductId, color, size, qty);
    closeCartModal();
  });
}

function openCartModal(productId) {
  buildCartModal();
  const product = products[productId];
  modalProductId = productId;

  document.getElementById("cmImg").src = product.images[0];
  document.getElementById("cmImg").alt = product.name;
  document.getElementById("cmName").textContent = product.name;
  document.getElementById("cmPrice").textContent = product.price + " Pesos";
  fillSelect(
    document.getElementById("cmColor"),
    "Select Color",
    product.colors,
  );
  fillSelect(document.getElementById("cmSize"), "Select Size", sizeList);
  document.getElementById("cmQty").value = 1;

  document.getElementById("cartModal").classList.add("open");
}

function closeCartModal() {
  const modal = document.getElementById("cartModal");
  if (modal) modal.classList.remove("open");
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCartModal();
});

document.querySelectorAll(".pro .cart").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openCartModal(getProductId(link.closest(".pro")));
  });
});

//  the Product page shows the product that was clicked
const productName = document.getElementById("productName");

if (productName) {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const product = products[id] || products["n1"];

  document.title = "Infinite Leaf - " + product.name;
  document.getElementById("productCategory").textContent =
    "Home / " + product.category;
  productName.textContent = product.name;
  document.getElementById("productPrice").textContent =
    product.price + " Pesos";
  document.getElementById("productDetails").textContent = product.details;

  // big picture = the first picture of the product
  const mainImg = document.getElementById("MainImg");
  mainImg.src = product.images[0];
  mainImg.alt = product.name;

  // small pictures: one for every file in the "images" list
  const smallImages = document.getElementById("smallImages");
  smallImages.innerHTML = "";

  if (product.images.length > 1) {
    product.images.forEach((file, i) => {
      const box = document.createElement("div");
      box.className = "small-img-col";

      const pic = document.createElement("img");
      pic.src = file;
      pic.alt = product.name + ", picture " + (i + 1);
      pic.className = "small-img";
      pic.setAttribute("width", "100%");

      // click a small picture -> it becomes the big picture
      pic.addEventListener("click", () => {
        mainImg.src = file;
      });

      box.appendChild(pic);
      smallImages.appendChild(box);
    });
  }

  // ----- color + size choices, and the Add To Cart button -----
  const productId = products[id] ? id : "n1";
  const colorSelect = document.getElementById("colorSelect");
  const sizeSelect = document.getElementById("sizeSelect");
  fillSelect(colorSelect, "Select Color", product.colors);
  fillSelect(sizeSelect, "Select Size", sizeList);

  document.getElementById("addToCartBtn").addEventListener("click", () => {
    const color = colorSelect.value;
    const size = sizeSelect.value;
    const qty = parseInt(document.getElementById("qtyInput").value);

    if (!color) return showToast("Please select a color");
    if (!size) return showToast("Please select a size");
    if (!qty || qty < 1) return showToast("Quantity must be at least 1");

    addToCart(productId, color, size, qty);
  });
}

/* Shop Now button*/

const Shopnow = document.getElementById("Shopnow");

if (Shopnow) {
  Shopnow.addEventListener("click", () => {
    window.location.href = "shop.html";
  });
}

// =====================================================================
// the CART page shows everything that was added
// =====================================================================
const cartBody = document.getElementById("cartBody");

function renderCart() {
  const cart = getCart();
  cartBody.innerHTML = "";
  let subtotal = 0;

  cart.forEach((item, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><a href="#" class="remove-item"><i class="fas fa-times-circle"></i></a></td>
      <td><img src="" alt="" /></td>
      <td><span class="item-name"></span><br /><small class="item-options"></small></td>
      <td class="item-price"></td>
      <td><input type="number" min="1" value="1" /></td>
      <td class="item-subtotal"></td>`;

    row.querySelector("img").src = item.image;
    row.querySelector("img").alt = item.name;
    row.querySelector(".item-name").textContent = item.name;
    row.querySelector(".item-options").textContent =
      "Color: " + item.color + " | Size: " + item.size;
    row.querySelector(".item-price").textContent = item.price + " Pesos";
    row.querySelector("input").value = item.qty;
    row.querySelector(".item-subtotal").textContent =
      item.price * item.qty + " Pesos";

    // remove button
    row.querySelector(".remove-item").addEventListener("click", (event) => {
      event.preventDefault();
      cart.splice(index, 1);
      saveCart(cart);
      renderCart();
    });

    // change the quantity
    row.querySelector("input").addEventListener("change", (event) => {
      const newQty = parseInt(event.target.value);
      cart[index].qty = newQty && newQty > 0 ? newQty : 1;
      saveCart(cart);
      renderCart();
    });

    cartBody.appendChild(row);
    subtotal += item.price * item.qty;
  });

  document.getElementById("cartSubtotal").textContent = subtotal + " Pesos";
  document.getElementById("cartTotal").textContent = subtotal + " Pesos";
  document.getElementById("cartEmpty").style.display =
    cart.length === 0 ? "block" : "none";
}

if (cartBody) {
  renderCart();
}
