/* ===== PetHouse – script.js ===== */

/* ---------- 1. DATA ----------
   To use your own photos/videos, add  img: "images/buddy.jpg"  and
   video: "videos/buddy.mp4"  to any pet. If they are missing, the site
   uses an online photo, and falls back to a cartoon picture if offline. */
const DEFAULT_VIDEO = "https://www.w3schools.com/html/mov_bbb.mp4";

const pets = [
  { id: 1,  name: "Buddy",    type: "Dog",    breed: "Labrador",        age: 2,   gender: "Male",   about: "Loves fetch, swimming and belly rubs. Great with kids." },
  { id: 2,  name: "Luna",     type: "Cat",    breed: "Persian",         age: 1,   gender: "Female", about: "Fluffy, calm and happiest curled up on your lap." },
  { id: 3,  name: "Coco",     type: "Rabbit", breed: "Holland Lop",     age: 0.5, gender: "Female", about: "A tiny bundle of energy who binkies around the room." },
  { id: 4,  name: "Charlie",  type: "Dog",    breed: "Beagle",          age: 5,   gender: "Male",   about: "Gentle senior with a great nose and a lazy streak." },
  { id: 5,  name: "Milo",     type: "Cat",    breed: "Tabby",           age: 3,   gender: "Male",   about: "Curious explorer. Will chase any string you own." },
  { id: 6,  name: "Kiwi",     type: "Bird",   breed: "Green Parrot",    age: 2,   gender: "Female", about: "Chatty and clever. Already knows five words." },
  { id: 7,  name: "Daisy",    type: "Dog",    breed: "Golden Retriever",age: 0.4, gender: "Female", about: "A playful puppy who is learning to sit and shake." },
  { id: 8,  name: "Snowball", type: "Rabbit", breed: "Angora",          age: 2,   gender: "Male",   about: "Soft as a cloud. Enjoys carrots and quiet evenings." },
  { id: 9,  name: "Oliver",   type: "Cat",    breed: "Maine Coon",      age: 6,   gender: "Male",   about: "A big, gentle companion who purrs like a motor." },
  { id: 10, name: "Mango",    type: "Bird",   breed: "Cockatiel",       age: 1,   gender: "Male",   about: "Whistles tunes in the morning and loves attention." }
];

const EMOJI  = { Dog: "🐶", Cat: "🐱", Rabbit: "🐰", Bird: "🦜" };
const COLORS = { Dog: ["#ffe0a3", "#ffb347"], Cat: ["#d9ccff", "#a58bff"], Rabbit: ["#ffd0e0", "#ff8fb1"], Bird: ["#c4f1cf", "#5fd38a"] };
const KEYWORD = { Dog: "dog", Cat: "cat", Rabbit: "rabbit", Bird: "parrot" };

/* ---------- 2. HELPERS ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => pets.find(p => p.id === Number(id));

const ageText = a => a < 1 ? `${Math.round(a * 12)} months` : `${a} yr${a > 1 ? "s" : ""}`;
const ageGroup = a => a < 1 ? "baby" : a <= 3 ? "young" : "adult";

// Cartoon picture (used when the online photo can't load)
function art(type) {
  const [c1, c2] = COLORS[type];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
    <rect width="480" height="360" fill="url(#g)"/>
    <circle cx="90" cy="70" r="40" fill="#fff" opacity=".25"/><circle cx="410" cy="300" r="60" fill="#fff" opacity=".2"/>
    <text x="240" y="240" font-size="190" text-anchor="middle">${EMOJI[type]}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
const photo = p => p.img || `https://loremflickr.com/480/360/${KEYWORD[p.type]}?lock=${p.id}`;
const imgTag = p => `<img src="${photo(p)}" alt="${p.name}, a ${p.age < 1 ? "young " : ""}${p.breed}" loading="lazy" data-type="${p.type}" onerror="fallbackImg(this)">`;
window.fallbackImg = img => { img.onerror = null; img.src = art(img.dataset.type); };

/* ---------- 3. STATE ---------- */
let adopted = new Set(), favs = new Set();
const filters = { type: "All", age: "all", q: "" };
try {
  adopted = new Set(JSON.parse(localStorage.getItem("ph_adopted") || "[]"));
  favs    = new Set(JSON.parse(localStorage.getItem("ph_favs") || "[]"));
} catch (e) { /* storage not available – keep in memory */ }
const save = () => {
  try {
    localStorage.setItem("ph_adopted", JSON.stringify([...adopted]));
    localStorage.setItem("ph_favs", JSON.stringify([...favs]));
  } catch (e) {}
};

/* ---------- 4. RENDER PET CARDS + FILTERING ---------- */
const grid = $("#grid");

function render() {
  const q = filters.q.trim().toLowerCase();
  const list = pets.filter(p =>
    (filters.type === "All" || p.type === filters.type) &&
    (filters.age === "all" || ageGroup(p.age) === filters.age) &&
    (!q || p.name.toLowerCase().includes(q) || p.breed.toLowerCase().includes(q))
  );

  $("#count").textContent = `Showing ${list.length} of ${pets.length} pets`;

  grid.innerHTML = list.length ? list.map((p, i) => {
    const gone = adopted.has(p.id);
    return `
    <article class="card ${gone ? "is-adopted" : ""}" style="--i:${i}">
      <div class="photo">
        ${imgTag(p)}
        <span class="badge">${EMOJI[p.type]} ${p.type}</span>
        <button class="fav ${favs.has(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Favourite ${p.name}">♥️</button>
        ${gone ? '<div class="ribbon">Adopted 🎉</div>' : ""}
      </div>
      <div class="info">
        <h3>${p.name}</h3>
        <p class="meta">${p.breed} · ${ageText(p.age)} · ${p.gender}</p>
        <p class="about">${p.about}</p>
        <div class="actions">
          <button class="btn ghost small" data-view="${p.id}">▶️ Watch</button>
          <button class="btn small" data-adopt="${p.id}" ${gone ? "disabled" : ""}>${gone ? "Adopted" : "Adopt"}</button>
        </div>
      </div>
    </article>`;
  }).join("") : '<p class="empty">No pets match these filters. Try a different type or age.</p>';

  updateStats();
  fillPetSelect();
}

function updateStats() {
  $("#statAvail").textContent = pets.length - adopted.size;
  $("#statAdopted").textContent = adopted.size;
  $("#statFavs").textContent = favs.size;
}

// Filter events
$("#typeChips").addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  $$(".chip").forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  filters.type = chip.dataset.type;
  render();
});
$("#ageFilter").addEventListener("change", e => { filters.age = e.target.value; render(); });
$("#search").addEventListener("input", e => { filters.q = e.target.value; render(); });

/* ---------- 5. CARD ACTIONS (favourite / watch / adopt) ---------- */
grid.addEventListener("click", e => {
  const fav = e.target.closest("[data-fav]");
  const view = e.target.closest("[data-view]");
  const adopt = e.target.closest("[data-adopt]");

  if (fav) {
    const id = Number(fav.dataset.fav);
    favs.has(id) ? favs.delete(id) : favs.add(id);
    fav.classList.toggle("on");
    save(); updateStats();
    toast(favs.has(id) ? `${byId(id).name} added to favourites ❤️` : "Removed from favourites");
  }
  if (view) openModal(byId(view.dataset.view));
  if (adopt) goToForm(adopt.dataset.adopt);
});

/* ---------- 6. MODAL WITH <video> ---------- */
const modal = $("#petModal");

function openModal(p) {
  $("#modalBody").innerHTML = `
    <video controls autoplay muted playsinline poster="${photo(p)}">
      <source src="${p.video || DEFAULT_VIDEO}" type="video/mp4">
      Your browser does not support the video tag.
    </video>
    <div class="modal-info">
      <h3>${p.name}</h3>
      <div class="tags"><span>${EMOJI[p.type]} ${p.type}</span><span>${p.breed}</span><span>${ageText(p.age)}</span><span>${p.gender}</span></div>
      <p>${p.about}</p>
      <button class="btn" ${adopted.has(p.id) ? "disabled" : ""} id="modalAdopt" data-id="${p.id}">
        ${adopted.has(p.id) ? "Already adopted" : `Adopt ${p.name}`}
      </button>
    </div>`;
  modal.showModal();
}
function closeModal() { modal.close(); $("#modalBody").innerHTML = ""; } // clearing also stops the video
$("#closeModal").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
modal.addEventListener("cancel", () => { $("#modalBody").innerHTML = ""; });
$("#modalBody").addEventListener("click", e => {
  const b = e.target.closest("#modalAdopt");
  if (b && !b.disabled) { closeModal(); goToForm(b.dataset.id); }
});

/* ---------- 7. HERO POLAROID STACK ---------- */
const heroPets = [1, 2, 3].map(byId);
function renderStack() {
  $("#heroStack").innerHTML = heroPets.map((p, i) =>
    `<figure class="polaroid p${i}">${imgTag(p)}<span>${p.name}</span></figure>`).join("");
}
$("#heroStack").addEventListener("click", () => {
  heroPets.push(heroPets.shift());   // bring the next pet to the front
  renderStack();
});

/* ---------- 8. ADOPTION FORM + VALIDATION ---------- */
const form = $("#adoptForm");
const petSelect = $("#petSelect");

function fillPetSelect() {
  const current = petSelect.value;
  petSelect.innerHTML = '<option value="">Choose a pet</option>' +
    pets.filter(p => !adopted.has(p.id))
        .map(p => `<option value="${p.id}">${EMOJI[p.type]} ${p.name} (${p.breed})</option>`).join("");
  petSelect.value = [...petSelect.options].some(o => o.value === current) ? current : "";
  showPreview();
}

function showPreview() {
  const p = byId(petSelect.value);
  $("#petPreview").innerHTML = p
    ? `${imgTag(p)}<div><h3>${p.name}</h3><p class="meta">${p.breed} · ${ageText(p.age)}</p></div>`
    : '<p class="placeholder">Pick a pet to see their photo here.</p>';
}
petSelect.addEventListener("change", showPreview);

function goToForm(id) {
  petSelect.value = id;
  check("petId");
  showPreview();
  $("#adopt").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => form.elements.fullName.focus({ preventScroll: true }), 600);
}

// One rule per field: returns true if OK, or an error message
const rules = {
  fullName: v => /^[A-Za-z][A-Za-z .'-]{2,}$/.test(v.trim()) || "Enter your full name using letters only (at least 3 characters).",
  email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Enter a valid email, like name@example.com.",
  phone:    v => /^[6-9]\d{9}$/.test(v.trim()) || "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.",
  age:      v => (v !== "" && +v >= 18 && +v <= 80) || "You must be between 18 and 80 years old to adopt.",
  petId:    v => !!v || "Choose the pet you want to adopt.",
  housing:  v => !!v || "Select where the pet will live.",
  address:  v => v.trim().length >= 10 || "Enter your full address (at least 10 characters).",
  reason:   v => v.trim().length >= 20 || "Write at least 20 characters about why you want to adopt.",
  agree:    (v, el) => el.checked || "Accept the care promise to continue."
};

function check(name) {
  const el = form.elements[name];
  const result = rules[name](el.value, el);
  const ok = result === true;
  $(`#err-${name}`).textContent = ok ? "" : result;
  const wrap = el.closest(".field");
  if (wrap) { wrap.classList.toggle("invalid", !ok); wrap.classList.toggle("valid", ok); }
  return ok;
}

// Live validation as the user types / leaves a field
Object.keys(rules).forEach(name => {
  const el = form.elements[name];
  el.addEventListener("blur", () => check(name));
  el.addEventListener("input", () => { if (el.closest(".invalid")) check(name); });
});
form.elements.phone.addEventListener("input", e => { e.target.value = e.target.value.replace(/\D/g, ""); }); // digits only
form.elements.reason.addEventListener("input", e => { $("#reasonCount").textContent = e.target.value.length; });

form.addEventListener("submit", e => {
  e.preventDefault();
  const results = Object.keys(rules).map(n => [n, check(n)]);
  const firstBad = results.find(r => !r[1]);
  if (firstBad) {
    form.elements[firstBad[0]].focus();
    return toast("Please fix the highlighted fields.");
  }

  const pet = byId(form.elements.petId.value);
  const owner = form.elements.fullName.value.trim().split(" ")[0];
  adopted.add(pet.id);
  save();

  form.innerHTML = `
    <div class="success">
      <h3>Thank you, ${owner}! 🎉</h3>
      <p>Your request to adopt <b>${pet.name}</b> has been received. We will call you within 2 days to arrange a visit.</p>
      <p><button class="btn" type="button" onclick="location.reload()">Adopt another pet</button></p>
    </div>`;
  render();
  confetti();
});

/* ---------- 9. SMALL EXTRAS ---------- */
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

function confetti() {
  const bits = ["🎉", "🐾", "❤️", "✨", "🦴"];
  for (let i = 0; i < 28; i++) {
    const s = document.createElement("span");
    s.className = "confetti";
    s.textContent = bits[i % bits.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.fontSize = 16 + Math.random() * 18 + "px";
    s.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.append(s);
    setTimeout(() => s.remove(), 3200);
  }
}

/* ---------- 10. START ---------- */
renderStack();
render()