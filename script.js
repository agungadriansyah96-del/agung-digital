/* =========================================================
   Agung Digital — Landing Page Script
   ========================================================= */

// ---- Pengaturan WhatsApp ----
// Ganti nomor di sini kalau nanti berubah (format 62, tanpa 0 di depan).
const WA_NUMBER = "6287767540598";

const WA_MESSAGES = {
  umum:   "Halo Agung Digital, saya mau konsultasi pembuatan website.",
  kasir:  "Halo Agung Digital, saya tertarik Paket Aplikasi Kasir Web (Rp5.000.000).",
  umkm:   "Halo Agung Digital, saya tertarik Paket Website UMKM (Rp5.000.000).",
  bisnis: "Halo Agung Digital, saya tertarik Paket Website Bisnis Digital (Rp5.000.000).",
  demo:   "Halo Agung Digital, saya mau lihat demo aplikasi kasir."
};

function waLink(key) {
  const text = WA_MESSAGES[key] || WA_MESSAGES.umum;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
}

// Pasang link WhatsApp ke semua elemen yang punya atribut data-wa
document.querySelectorAll("[data-wa]").forEach((el) => {
  el.href = waLink(el.dataset.wa);
  el.target = "_blank";
  el.rel = "noopener";

  // Catat klik ke Google Analytics 4 (aktif otomatis kalau gtag sudah dipasang)
  el.addEventListener("click", () => {
    if (typeof window.gtag === "function") {
      window.gtag("event", "klik_whatsapp", { lokasi_tombol: el.dataset.loc || "lainnya" });
    }
  });
});

// ---- Navbar: bayangan saat di-scroll ----
const navbar = document.getElementById("navbar");
const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 10);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---- Menu hamburger (HP) ----
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  hamburger.classList.toggle("open", open);
  hamburger.setAttribute("aria-expanded", String(open));
}
hamburger.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// ---- FAQ accordion ----
document.querySelectorAll(".faq-item").forEach((item) => {
  const btn = item.querySelector(".faq-q");
  const panel = item.querySelector(".faq-a");

  btn.addEventListener("click", () => {
    const isOpen = item.classList.contains("open");

    // Tutup yang lain supaya rapi
    document.querySelectorAll(".faq-item.open").forEach((other) => {
      if (other !== item) {
        other.classList.remove("open");
        other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        other.querySelector(".faq-a").style.maxHeight = null;
      }
    });

    item.classList.toggle("open", !isOpen);
    btn.setAttribute("aria-expanded", String(!isOpen));
    panel.style.maxHeight = isOpen ? null : panel.scrollHeight + "px";
  });
});

// ---- Kartu harga: efek aktif pindah saat di-hover / diketuk ----
const pricing = document.querySelector(".pricing");
const priceCards = pricing ? [...pricing.querySelectorAll(".price")] : [];
let selectedCard = pricing ? pricing.querySelector(".price.active") : null;
const canHover = window.matchMedia("(hover: hover)").matches;

function activate(card) {
  if (!card || card.classList.contains("active")) return;
  priceCards.forEach((c) => c.classList.remove("active", "pop"));
  card.classList.add("active");
  void card.offsetWidth;        // restart animasi
  card.classList.add("pop");
}
priceCards.forEach((card) => {
  card.addEventListener("animationend", () => card.classList.remove("pop"));
  if (canHover) card.addEventListener("mouseenter", () => activate(card));
  card.addEventListener("click", () => { selectedCard = card; activate(card); });
});
if (pricing && canHover) {
  // Kalau mouse keluar area harga, kembali ke kartu yang terakhir dipilih
  pricing.addEventListener("mouseleave", () => activate(selectedCard));
}

// ---- Lightbox portofolio ----
const lightbox = document.getElementById("lightbox");
const openLb = () => {
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
};
const closeLb = () => {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
};
document.getElementById("openLightbox").addEventListener("click", openLb);
lightbox.addEventListener("click", closeLb);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });

// ---- Delay berurutan untuk elemen yang sejajar (kartu muncul satu-satu) ----
document.querySelectorAll(".grid-3, .steps").forEach((group) => {
  group.querySelectorAll(":scope > .reveal").forEach((el, i) => {
    el.style.transitionDelay = (i * 0.12) + "s";
    // hapus delay setelah muncul supaya efek hover tetap cepat
    el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
  });
});
document.querySelectorAll(".porto .features li").forEach((li, i) => {
  li.style.transitionDelay = (0.3 + i * 0.07) + "s";
});

// ---- Animasi muncul saat di-scroll ----
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("visible"));
}

// ---- Tooltip tombol WhatsApp melayang (muncul sekali) ----
const waTip = document.getElementById("waTip");
setTimeout(() => {
  waTip.classList.add("show");
  setTimeout(() => waTip.classList.remove("show"), 5000);
}, 3500);

// ---- Garis proses kerja tergambar saat terlihat ----
const steps = document.querySelector(".steps");
if (steps && "IntersectionObserver" in window) {
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { steps.classList.add("drawn"); obs.disconnect(); }
  }, { threshold: 0.3 }).observe(steps);
} else if (steps) { steps.classList.add("drawn"); }

// ---- Progress bar scroll ----
const progress = document.getElementById("scrollProgress");
function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
}
window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

// ---- Laptop miring 3D mengikuti mouse (hanya di laptop/desktop) ----
const heroVisual = document.getElementById("heroVisual");
const laptop = document.getElementById("laptop");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (heroVisual && laptop && canHover && !reduceMotion) {
  heroVisual.addEventListener("mousemove", (e) => {
    const r = heroVisual.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    laptop.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg) translateZ(10px)`;
  });
  heroVisual.addEventListener("mouseleave", () => { laptop.style.transform = ""; });
}

// ---- Tahun otomatis di footer ----
document.getElementById("year").textContent = new Date().getFullYear();
