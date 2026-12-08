// Jagdish Stationery — site scripts
const PHONE = "916375061026"; // WhatsApp / phone number with country code
let io; // IntersectionObserver for scroll-reveal (created on first use)

// Product catalogue (prices are indicative)
const PRODUCTS = [
  { name: "Ball Pens (Pack of 10)", cat: "Writing", price: 50, unit: "per pack", img: "ball-pens", desc: "Smooth-writing blue, black and red ball pens for daily use." },
  { name: "Gel Pens (Pack of 5)", cat: "Writing", price: 60, unit: "per pack", img: "gel-pens", desc: "Bright, quick-drying gel pens for notes and headings." },
  { name: "HB Pencils (Pack of 10)", cat: "Writing", price: 50, unit: "per pack", img: "pencils", desc: "Dark, break-resistant HB pencils with eraser tips." },
  { name: "Highlighters (Set of 5)", cat: "Writing", price: 80, unit: "per set", img: "highlighters", desc: "Fluorescent highlighters to mark key points while studying." },
  { name: "Single-Line Notebook (172 pages)", cat: "Notebooks & Paper", price: 45, unit: "each", img: "notebook", desc: "Spiral-free school notebook with good-quality paper." },
  { name: "Long Register (200 pages)", cat: "Notebooks & Paper", price: 80, unit: "each", img: "register", desc: "Hard-bound long register for practicals and class notes." },
  { name: "A4 Copier Paper (500 sheets)", cat: "Notebooks & Paper", price: 280, unit: "per ream", img: "a4-paper", desc: "75 GSM A4 sheets for printing, assignments and projects." },
  { name: "Chart Paper (Assorted colours)", cat: "Notebooks & Paper", price: 10, unit: "per sheet", img: "chart-paper", desc: "Colourful chart paper for school projects and displays." },
  { name: "Geometry Box", cat: "School Essentials", price: 120, unit: "each", img: "geometry-box", desc: "Compass, divider, protractor, set squares, scale and more." },
  { name: "Scientific Calculator", cat: "School Essentials", price: 650, unit: "each", img: "calculator", desc: "Exam-friendly scientific calculator with 240+ functions." },
  { name: "Glue Stick & Scissors Combo", cat: "School Essentials", price: 50, unit: "per combo", img: "glue-scissors", desc: "Non-toxic glue stick with safe, sharp school scissors." },
  { name: "Wax Crayons (24 shades)", cat: "Art & Craft", price: 70, unit: "per box", img: "crayons", desc: "Bright, non-toxic crayons, perfect for young kids." },
  { name: "Water Colours (12 shades)", cat: "Art & Craft", price: 90, unit: "per box", img: "watercolours", desc: "Water colour cakes with brush for painting and art class." },
  { name: "Sketch Pens (Set of 24)", cat: "Art & Craft", price: 60, unit: "per set", img: "sketch-pens", desc: "Washable sketch pens in 24 vivid colours." },
  { name: "Sticky Notes (Pack of 3 pads)", cat: "Office & Files", price: 40, unit: "per pack", img: "sticky-notes", desc: "Self-stick notes for reminders, revision and bookmarks." },
  { name: "File Folders", cat: "Office & Files", price: 20, unit: "each", img: "file-folders", desc: "Plastic and paper folders to keep assignments organised." },
];

// Mobile navigation
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
if (toggle && links) {
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
}

// Footer year
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

// Product grid (products page + featured on home page)
function productCard(p) {
  return `
    <article class="product reveal">
      <img src="images/${p.img}.svg" alt="${p.name}" loading="lazy" width="240" height="180">
      <div class="product-body">
        <span class="product-cat">${p.cat}</span>
        <h3>${p.name}</h3>
        <p class="desc">${p.desc}</p>
        <div class="price-row">
          <span><span class="price">₹${p.price}</span> <span class="unit">${p.unit}</span></span>
          <span class="bulk-tag">Bulk available</span>
        </div>
      </div>
    </article>`;
}

const featured = document.getElementById("featured-grid");
if (featured) {
  const picks = ["notebook", "ball-pens", "geometry-box", "sketch-pens"];
  featured.innerHTML = PRODUCTS.filter((p) => picks.includes(p.img)).map(productCard).join("");
}

const grid = document.getElementById("product-grid");
if (grid) {
  const filterWrap = document.getElementById("filters");
  const search = document.getElementById("search");
  const empty = document.getElementById("empty");
  const cats = ["All", ...new Set(PRODUCTS.map((p) => p.cat))];
  let active = new URLSearchParams(location.search).get("cat") || "All";
  if (!cats.includes(active)) active = "All";

  filterWrap.innerHTML = cats
    .map((c) => `<button class="filter-btn${c === active ? " active" : ""}" data-cat="${c}" type="button">${c}</button>`)
    .join("");

  function render() {
    const q = search.value.trim().toLowerCase();
    const list = PRODUCTS.filter(
      (p) => (active === "All" || p.cat === active) && (p.name + " " + p.desc).toLowerCase().includes(q)
    );
    grid.innerHTML = list.map(productCard).join("");
    empty.style.display = list.length ? "none" : "block";
    observeReveal();
  }

  filterWrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    active = btn.dataset.cat;
    filterWrap.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    render();
  });
  search.addEventListener("input", render);
  render();
}

// Product dropdown in bulk order form
const itemSelect = document.getElementById("bulk-item");
if (itemSelect) {
  itemSelect.innerHTML =
    '<option value="">Select an item</option>' +
    PRODUCTS.map((p) => `<option>${p.name}</option>`).join("") +
    "<option>Mixed / multiple items</option>";
}

// Forms -> validated, then sent as a WhatsApp message (no server needed)
function setupForm(formId, buildMessage) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((field) => {
      const wrap = field.closest(".field");
      let valid = field.value.trim() !== "";
      if (valid && field.type === "tel") valid = /^[6-9]\d{9}$/.test(field.value.replace(/\D/g, "").slice(-10));
      if (valid && field.type === "number") valid = Number(field.value) > 0;
      wrap.classList.toggle("invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) return;
    const data = Object.fromEntries(new FormData(form));
    const url = `https://wa.me/${PHONE}?text=${encodeURIComponent(buildMessage(data))}`;
    const msg = form.querySelector(".form-msg");
    if (msg) msg.style.display = "block";
    window.open(url, "_blank", "noopener");
    form.reset();
  });
  form.querySelectorAll("input, select, textarea").forEach((f) =>
    f.addEventListener("input", () => f.closest(".field")?.classList.remove("invalid"))
  );
}

setupForm("bulk-form", (d) =>
  `Hello Jagdish Stationery, I want to place a BULK ORDER.\n\nName: ${d.name}\nPhone: ${d.phone}\nOrganisation: ${d.org || "-"}\nItem: ${d.item}\nQuantity: ${d.qty}\nDetails: ${d.details || "-"}`
);
setupForm("contact-form", (d) =>
  `Hello Jagdish Stationery,\n\nName: ${d.name}\nPhone: ${d.phone}\nSubject: ${d.subject}\nMessage: ${d.message}`
);

// Scroll reveal
function observeReveal() {
  const els = document.querySelectorAll(".reveal:not(.visible)");
  if (!("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("visible"));
  io = io || new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  els.forEach((el) => io.observe(el));
}
observeReveal();
