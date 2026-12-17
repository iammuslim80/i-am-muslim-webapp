const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

function closeMobileMenu() {
  if (!menuToggle || !mainNav) return;
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileMenu();
  });

  document.addEventListener("click", (event) => {
    if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMobileMenu();
  });
}

const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`);
    });
  }, { rootMargin: "-20% 0px -65%", threshold: [0.05, 0.25, 0.5] });

  observedSections.forEach((section) => sectionObserver.observe(section));
}

const privacyLink = document.querySelector('.footer-links a[href="#privacy"]');
const privacyDialog = document.getElementById("privacy");
const dialogClose = privacyDialog?.querySelector(".dialog-close");

function closePrivacyDialog() {
  if (!privacyDialog) return;
  if (typeof privacyDialog.close === "function") privacyDialog.close();
  else privacyDialog.removeAttribute("open");
}

if (privacyLink && privacyDialog) {
  privacyLink.addEventListener("click", (event) => {
    event.preventDefault();
    if (typeof privacyDialog.showModal === "function") privacyDialog.showModal();
    else privacyDialog.setAttribute("open", "");
  });

  dialogClose?.addEventListener("click", closePrivacyDialog);

  privacyDialog.addEventListener("click", (event) => {
    if (event.target === privacyDialog) closePrivacyDialog();
  });
}

const phoneVideo = document.querySelector(".phone-frame video");
if (phoneVideo) {
  phoneVideo.muted = true;
  phoneVideo.play().catch(() => {
    // The poster remains visible when browser autoplay is blocked.
  });
}

function updateTime() {
  if (!$("#clockLabel") || !$("#dateLabel")) return;
  const now = new Date();
  $("#clockLabel").textContent = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit"
  });

  const gregorian = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  let hijri = "";
  try {
    const parts = new Intl.DateTimeFormat("en-US-u-ca-islamic", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).formatToParts(now);
    const values = Object.fromEntries(parts.filter(part => part.type !== "literal").map(part => [part.type, part.value]));
    hijri = `${values.day} ${values.month} ${values.year} AH`;
  } catch (_) {
    hijri = "26 Jumada II 1448 AH";
  }

  $("#dateLabel").textContent = `${gregorian} · ${hijri}`;
}
updateTime();
setInterval(updateTime, 1000);

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

const pageTitles = {
  dashboard: "Dashboard",
  prayer: "Prayer Times",
  quran: "Al-Quran Reader",
  hadith: "Authentic Hadith",
  tasbih: "Digital Tasbih",
  qibla: "Qibla Direction",
  dua: "Duas",
  bookmarks: "Bookmarks",
  privacy: "Privacy Policy"
};

function openPage(page) {
  const dashboard = $(".dashboard");
  const feature = $("#featurePage");
  dashboard.hidden = page !== "dashboard";
  feature.hidden = page === "dashboard";

  $$('.nav-item[data-page]').forEach(n => n.classList.toggle("active", n.dataset.page === page));
  $(".sidebar").classList.remove("open");

  if (page === "dashboard") return;
  const back = `<button class="back-button" data-back="dashboard">← Dashboard</button>`;
  let content = "";
  if (page === "prayer") content = `<div class="feature-header"><div><p class="eyebrow">TODAY'S PRAYERS</p><h1>Prayer Times</h1></div>${back}</div><div class="feature-panel prayer-strip">${$(".prayer-strip").outerHTML}</div>`;
  if (page === "quran") content = `<div class="feature-header"><div><p class="eyebrow">CONTINUE READING</p><h1>Al-Fatihah</h1></div>${back}</div><div class="feature-panel quran-reader"><p class="surah-arabic">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيْمِ</p><div class="verse-row"><p class="arabic">١ ٱلْحَمْدُ لِلَّٰهِ رَبِّ ٱلْعَٰلَمِينَ</p><p>In the name of Allah, the Entirely Merciful, the Especially Merciful.</p></div><div class="verse-row"><p class="arabic">٢ ٱلرَّحْمَٰنِ ٱلرَّحِيْمِ</p><p>All praise is for Allah — Lord of all worlds.</p></div><div class="verse-row"><p class="arabic">٣ مَٰلِكِ يَوْمِ ٱلدِّينِ</p><p>The Master of the Day of Judgment.</p></div></div>`;
  if (page === "hadith") content = `<div class="feature-header"><div><p class="eyebrow">ALL 10 AUTHENTIC COLLECTIONS</p><h1>Hadith</h1></div>${back}</div><div class="feature-panel"><input class="hadith-search" id="hadithSearch" placeholder="Find hadith or enter hadith number"><div class="collection-grid" id="collectionGrid">${["Sahih al-Bukhari", "Sahih Muslim", "Sunan Abu Dawud", "Jami at-Tirmidhi", "Sunan an-Nasa'i", "Sunan Ibn Majah", "Musnad Ahmad", "Sunan Darimi", "Muwatta Malik", "Riyad as-Salihin"].map(x => `<button class="collection-item" data-collection="${x}"><strong>${x}</strong><span>Indonesian · Arabic</span></button>`).join("")}</div></div>`;
  if (page === "tasbih") content = `<div class="feature-header"><div><p class="eyebrow">DIGITAL TASBIH</p><h1>Dhikr Counter</h1></div>${back}</div><div class="feature-panel tasbih-center"><h3 id="dhikrName">SubhanAllah</h3><div class="tasbih-count" id="tasbihCount">0</div><button class="tasbih-button" id="tasbihButton">Count Tasbih</button><button class="back-button" id="tasbihReset">Reset</button></div>`;
  if (page === "qibla") content = `<div class="feature-header"><div><p class="eyebrow">CURRENT LOCATION</p><h1>Qibla Direction</h1></div>${back}</div><div class="feature-panel tasbih-center"><div style="font-size:150px;color:var(--gold);line-height:1">⌖</div><h2>Facing the Ka'bah</h2><p>Direction: approximately 294° from North</p></div>`;
  if (page === "dua") content = `<div class="feature-header"><div><p class="eyebrow">DUA BOOK</p><h1>Daily Dua</h1></div>${back}</div><div class="feature-panel quran-reader"><p class="surah-arabic">رَّبِّ زِدْنِي عِلْمًا</p><h3 style="text-align:center">My Lord, increase me in knowledge.</h3><p style="text-align:center;color:var(--muted)">Surah Taha · 20:114</p></div>`;
  if (page === "bookmarks") content = `<div class="feature-header"><div><p class="eyebrow">SAVED CONTENT</p><h1>Bookmarks</h1></div>${back}</div><div class="feature-panel"><div class="collection-grid"><div class="collection-item"><strong>Surah At-Talaq · Ayah 3</strong><span>Daily Quran Verse</span></div><div class="collection-item"><strong>Al-Fatihah · Ayah 1</strong><span>Last read</span></div></div></div>`;
  if (page === "privacy") content = `<div class="feature-header"><div><p class="eyebrow">EFFECTIVE SEPTEMBER 20, 2026</p><h1>I AM MUSLIM APP — Privacy Policy</h1></div>${back}</div><div class="feature-panel policy-panel">
    <section><h2>1. Introduction</h2><p>I AM MUSLIM APP ("the App") respects your privacy and is committed to protecting your information. This Privacy Policy explains how the App may access, use, process, store, and share information when you use it.</p></section>
    <section><h2>2. Information and Permissions</h2><h3>Location Information</h3><p>The App may request approximate or precise device location for location-based Islamic services. You can control location permissions through your Android device settings.</p><h3>Internet Access</h3><p>The App may use Internet access to retrieve online content, communicate with online services, and provide certain functionality.</p></section>
    <section><h2>3. Advertising</h2><p>The App may use third-party advertising services. Advertising providers may process advertising identifiers, device information, and interactions with advertisements according to their own privacy policies.</p></section>
    <section><h2>4. Third-Party Services</h2><p>The App may use third-party services, including Google Maps and Google Mobile Ads when enabled. These providers may process information according to their respective privacy policies.</p></section>
    <section><h2>5. How Information Is Used</h2><ul><li>Provide and operate App functionality.</li><li>Provide location-based features when enabled and permitted.</li><li>Display advertisements when enabled.</li><li>Improve reliability, security, and performance.</li><li>Respond to requests and support inquiries.</li><li>Comply with applicable legal requirements.</li></ul></section>
    <section><h2>6. Data Sharing</h2><p>The App may share or allow access to information with third-party service providers when necessary for App functionality. It does not intentionally sell users' personal information to third parties.</p></section>
    <section><h2>7. Data Security</h2><p>Reasonable measures are used to protect information processed through the App. No electronic transmission or storage method can be guaranteed completely secure.</p></section>
    <section><h2>8. Data Retention and Deletion</h2><p>The App does not intentionally retain personal information longer than necessary. Third-party services may retain information according to their own policies.</p></section>
    <section><h2>9. Children's Privacy</h2><p>The App does not knowingly collect personal information from children without appropriate authorization.</p></section>
    <section><h2>10. Your Choices</h2><p>You can manage permissions through Android settings. You may stop using the App or uninstall it at any time.</p></section>
    <section><h2>11. Changes</h2><p>This policy may be updated to reflect changes to the App, third-party services, or legal requirements. Updated versions will be published with a revised effective date.</p></section>
    <section><h2>12. Contact Us</h2><p><strong>App Name:</strong> I AM MUSLIM APP<br><strong>Package Name:</strong> com.iammuslim.app</p><p>For privacy-related questions or requests, contact the developer using the Google Play Store listing.</p></section>
    <section><h2>13. Consent</h2><p>By using I AM MUSLIM APP, you acknowledge this Privacy Policy and the practices described in it.</p><p class="policy-copyright">© 2026 I AM MUSLIM APP. All rights reserved.</p></section>
  </div>`;

  feature.innerHTML = content;
  bindFeatureEvents(page);
}

function bindFeatureEvents(page) {
  $$('[data-back]').forEach(b => b.addEventListener("click", () => openPage("dashboard")));
  if (page === "tasbih") {
    let count = Number(localStorage.getItem("iammuslim-tasbih") || 0);
    $("#tasbihCount").textContent = count;
    $("#tasbihButton").onclick = () => {
      count++;
      $("#tasbihCount").textContent = count;
      localStorage.setItem("iammuslim-tasbih", count);
    };
    $("#tasbihReset").onclick = () => {
      count = 0;
      $("#tasbihCount").textContent = 0;
      localStorage.setItem("iammuslim-tasbih", 0);
    };
  }
  if (page === "hadith") {
    $("#hadithSearch").addEventListener("input", e => {
      $$(".collection-item").forEach(c => c.hidden = !c.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
    });
    $$(".collection-item").forEach(c => c.onclick = () => showToast(c.dataset.collection + " selected"));
  }
}

$$('[data-open]').forEach(b => b.addEventListener("click", () => openPage(b.dataset.open)));
$$('[data-page]').forEach(n => n.addEventListener("click", () => openPage(n.dataset.page)));
$(".bookmark-button")?.addEventListener("click", e => {
  e.currentTarget.textContent = e.currentTarget.textContent === "♡" ? "♥" : "♡";
  showToast(e.currentTarget.textContent === "♥" ? "Verse saved to bookmarks" : "Verse removed from bookmarks");
});

window.addEventListener("load", () => {
  setTimeout(() => $("#splashScreen")?.classList.add("hidden"), 1800);
});