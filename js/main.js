// ========== Navigation ==========
function syncNav() {
  const current = ["#about", "#menu", "#hours"].includes(location.hash)
    ? location.hash
    : "#home";
  document.querySelectorAll("header nav a").forEach((link) => {
    if (link.hash === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("hashchange", syncNav);
syncNav();

// ========== Hero dish selector ==========
const heroTabs = document.querySelector(".tabs");
const heroButtons = heroTabs.querySelectorAll("button");
const heroPhotos = document.querySelectorAll(".photo");

heroButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    heroButtons.forEach((b, i) => b.setAttribute("aria-pressed", i === index));
    heroPhotos.forEach((photo, i) => {
      photo.classList.toggle("is-active", i === index);
      photo.setAttribute("aria-hidden", i !== index);
    });
  });
});
heroTabs.hidden = false; // controls appear only when they can work

// ========== Shared menu elements ==========
const menu = document.querySelector("#menu");
const track = menu.querySelector(".menu-grid");
const cards = [...track.querySelectorAll(".menu-card")];
const filters = menu.querySelector(".filters");
const filterButtons = filters.querySelectorAll("button");
const filterStatus = menu.querySelector(".filter-status");
const viewSwitch = menu.querySelector(".view-switch");
const viewButtons = viewSwitch.querySelectorAll("button");
const pager = menu.querySelector(".dish-pager");
const progressBar = pager.querySelector(".dish-progress span");
const dishStatus = pager.querySelector(".dish-status");
const phone = window.matchMedia("(max-width: 639.98px)");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

let visibleCards = cards; // dishes matching the selected category
let activeIndex = 0; // position within visibleCards
let swipeChosen = false;
let settleTimer;

const isSwiping = () => menu.classList.contains("is-swipe");
const offsetOf = (index) =>
  visibleCards[index].offsetLeft - visibleCards[0].offsetLeft;

// ========== Category filtering ==========
function applyFilter(selected) {
  const category = selected.dataset.filter;
  filterButtons.forEach((button) =>
    button.setAttribute("aria-pressed", button === selected),
  );
  cards.forEach((card) => {
    card.hidden = category !== "all" && card.dataset.category !== category;
  });
  visibleCards = cards.filter((card) => !card.hidden);
  track.classList.toggle('is-pair', visibleCards.length === 2);
  filterStatus.textContent = `Showing ${selected.textContent.trim()}: ${visibleCards.length} dishes`;

  // Start again at the first matching dish
  clearTimeout(settleTimer);
  track.scrollLeft = 0;
  numberButtons.forEach((button, i) => {
    button.hidden = cards[i].hidden;
  });
  markDish(0);
}

filterButtons.forEach((button) =>
  button.addEventListener("click", () => applyFilter(button)),
);

// ========== Grid and Swipe View (phones only) ==========
function applyView() {
  const on = swipeChosen && phone.matches;
  menu.classList.toggle("is-swipe", on);
  if (on) {
    track.tabIndex = 0;
    track.setAttribute("role", "region");
    track.setAttribute(
      "aria-label",
      "Signature dishes, swipe or use arrow keys",
    );
    track.scrollLeft = offsetOf(activeIndex);
  } else {
    ["tabindex", "role", "aria-label"].forEach((name) =>
      track.removeAttribute(name),
    );
    track.scrollLeft = 0;
  }
}

viewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    swipeChosen = button.dataset.view === "swipe";
    viewButtons.forEach((b) => b.setAttribute("aria-pressed", b === button));
    applyView();
  });
});
phone.addEventListener("change", applyView);
window.addEventListener("resize", () => {
  if (isSwiping()) track.scrollLeft = offsetOf(activeIndex);
});

// ========== Numbered carousel navigation ==========
// One button per dish, keeping the dish's own number
const numberButtons = cards.map((card) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = card.querySelector(".menu-number").textContent.trim();
  button.setAttribute(
    "aria-label",
    `${button.textContent}, ${card.querySelector("h3").textContent}`,
  );
  button.addEventListener("click", () => showDish(visibleCards.indexOf(card)));
  pager.querySelector(".dish-numbers").append(button);
  return button;
});

function markDish(index) {
  activeIndex = index;
  numberButtons.forEach((button, i) => {
    if (cards[i] === visibleCards[index])
      button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
  progressBar.style.transform = `scaleX(${(index + 1) / visibleCards.length})`;
  dishStatus.textContent = `${index + 1} of ${visibleCards.length} dishes`;
}

function showDish(index) {
  const next = Math.max(0, Math.min(visibleCards.length - 1, index));
  track.scrollTo({
    left: offsetOf(next),
    behavior: calm.matches ? "auto" : "smooth",
  });
  markDish(next);
}

// Keep the active number in step with swiping, once scrolling settles
track.addEventListener("scroll", () => {
  if (!isSwiping()) return;
  clearTimeout(settleTimer);
  settleTimer = setTimeout(
    () => markDish(Math.round(track.scrollLeft / offsetOf(1))),
    80,
  );
});

track.addEventListener("keydown", (event) => {
  const target = {
    ArrowLeft: activeIndex - 1,
    ArrowRight: activeIndex + 1,
    Home: 0,
    End: visibleCards.length - 1,
  }[event.key];
  if (!isSwiping() || target === undefined) return;
  event.preventDefault();
  showDish(target);
});

filters.hidden = false;
viewSwitch.hidden = false;
pager.hidden = false;
markDish(0);
