(function () {
  const STORAGE_KEY = "armiera_lang";
  const WHATSAPP_NUMBER = "6285780246909";
  const GENERAL_INQUIRY_TEXT =
    "Hi Admin Spa Armiera! 👋\n\n" +
    "Selamat pagi/siang. Saya ingin bertanya mengenai layanan dan treatment yang tersedia di Spa Armiera.\n\n" +
    "Mohon informasinya ya, Admin. Terima kasih! 😊";

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function buildTreatmentBookingMessage(title, minutes, price, lang) {
    if (lang === "en") {
      return (
        "Hi Admin Spa Armiera! 👋\n\n" +
        "I would like to book the following treatment:\n" +
        `• Treatment: ${title}\n` +
        `• Duration: ${minutes} Minutes\n` +
        `• Price: ${price}\n\n` +
        "Please let me know the available therapist schedule. Thank you! 😊"
      );
    }

    return (
      "Halo Admin Spa Armiera! 👋\n\n" +
      "Saya ingin melakukan booking treatment berikut:\n" +
      `• Treatment: ${title}\n` +
      `• Durasi: ${minutes} Menit\n` +
      `• Harga: ${price}\n\n` +
      "Mohon info ketersediaan jadwal terapisnya ya, Admin. Terima kasih! 😊"
    );
  }

  function initWhatsAppLinks() {
    const url = buildWhatsAppUrl(GENERAL_INQUIRY_TEXT);
    document.querySelectorAll("[data-wa-general]").forEach((el) => {
      el.setAttribute("href", url);
    });
  }

  function getLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "en" ? "en" : "id";
  }

  function setLang(lang) {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    applyTranslations(lang);
    updateLangButtons(lang);

    if (document.getElementById("treatmentsGrid")) {
      renderHomeTreatments(lang);
    }
    if (document.getElementById("treatmentDetailRoot")) {
      renderTreatmentDetail(lang);
    }
  }

  function updateLangButtons(lang) {
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      const btnLang = btn.getAttribute("data-lang-btn");
      btn.classList.toggle("active", btnLang === lang);
      btn.setAttribute("aria-pressed", btnLang === lang ? "true" : "false");
    });
  }

  function applyTranslations(lang) {
    const dict = window.ARMIERA_DATA.ui[lang];
    if (!dict) return;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (dict[key] !== undefined) {
        el.innerHTML = dict[key];
      }
    });
  }

  function renderHomeTreatments(lang) {
    const grid = document.getElementById("treatmentsGrid");
    if (!grid) return;

    const treatments = window.ARMIERA_DATA.treatments;
    grid.innerHTML = treatments
      .map((item) => {
        const title = item.name[lang] || item.name.id;
        return `
          <a href="treatment.html?id=${encodeURIComponent(item.id)}" class="treatment-card" aria-label="${title}">
            <img src="${item.image}" alt="${title}" />
            <div class="treatment-card-overlay">
              <h3 class="treatment-card-title">${title}</h3>
              <span class="treatment-card-line" aria-hidden="true"></span>
            </div>
          </a>
        `;
      })
      .join("");
  }

  function getSelectedTreatment() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const list = window.ARMIERA_DATA.treatments;
    return list.find((t) => t.id === id) || list[0];
  }

  function renderTreatmentDetail(lang) {
    const root = document.getElementById("treatmentDetailRoot");
    if (!root) return;

    const item = getSelectedTreatment();
    const ui = window.ARMIERA_DATA.ui[lang];
    const title = item.name[lang] || item.name.id;
    const tagline = item.tagline[lang] || item.tagline.id;
    const tags = item.tags[lang] || item.tags.id;
    const explanation = item.explanation[lang] || item.explanation.id;
    const concept = item.concept[lang] || item.concept.id;

    document.title = `${title} — Armiera Premium Spa`;

    const imgEl = document.getElementById("detailImage");
    if (imgEl) {
      imgEl.src = item.image;
      imgEl.alt = title;
    }

    const titleEl = document.getElementById("detailTitle");
    if (titleEl) titleEl.textContent = title;

    const taglineEl = document.getElementById("detailTagline");
    if (taglineEl) taglineEl.textContent = tagline;

    const tagsEl = document.getElementById("detailTags");
    if (tagsEl) {
      tagsEl.innerHTML = tags.map((tag) => `<span class="detail-tag">${tag}</span>`).join("");
    }

    const expEl = document.getElementById("detailExplanation");
    if (expEl) {
      expEl.innerHTML = explanation.map((p) => `<p>${p}</p>`).join("");
    }

    const conceptEl = document.getElementById("detailConcept");
    if (conceptEl) {
      conceptEl.innerHTML = concept.map((p) => `<p>${p}</p>`).join("");
    }

    const pricingGrid = document.getElementById("detailPricingGrid");
    if (pricingGrid) {
      pricingGrid.innerHTML = item.prices
        .map((p) => {
          const waMsg = buildTreatmentBookingMessage(title, p.minutes, p.price, lang);
          const waUrl = buildWhatsAppUrl(waMsg);
          return `
          <div class="price-card">
            <div class="price-card-top">
              <div class="price-duration">${p.minutes} ${ui.minuteLabel}</div>
              <div class="price-amount">${p.price}</div>
              <div class="price-note">${ui.priceNote}</div>
            </div>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-gold price-book-btn">
              <span>${ui.bookingNow}</span>
            </a>
          </div>
        `;
        })
        .join("");
    }
  }

  function initHeaderScroll() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initMobileMenu() {
    const btn = document.getElementById("mobileMenuBtn");
    const nav = document.getElementById("mainNavLinks");
    const header = document.querySelector(".site-header");
    if (!btn || !nav) return;

    const setOpen = (open) => {
      nav.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    };

    btn.setAttribute("aria-expanded", "false");

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(!nav.classList.contains("open"));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (nav.classList.contains("open") && header && !header.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        setOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && nav.classList.contains("open")) {
        setOpen(false);
      }
    });
  }

  function initLanguageSwitcher() {
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.getAttribute("data-lang-btn");
        if (chosen === "id" || chosen === "en") {
          setLang(chosen);
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeaderScroll();
    initMobileMenu();
    initLanguageSwitcher();
    initWhatsAppLinks();
    setLang(getLang());
  });
})();
