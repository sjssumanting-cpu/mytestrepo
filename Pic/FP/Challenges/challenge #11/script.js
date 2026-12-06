// Mobile Sidenav Menu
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

// Image Gallery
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
