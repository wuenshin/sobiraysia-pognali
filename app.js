(() => {
  "use strict";
  const film = window.FILM;
  const chaptersRoot = document.getElementById("chapters");
  const nav = document.getElementById("chapter-nav");
  const chapterTotal = String(film.chapters.length).padStart(2, "0");

  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  const imageFigure = (image, extra = "") => `
    <figure class="photo ${extra}" data-reveal>
      <button class="photo-button" type="button" data-lightbox="${escapeHtml(image.src)}" aria-label="Открыть фотографию: ${escapeHtml(image.alt)}">
        <img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}" loading="lazy" decoding="async">
        <span class="photo-zoom" aria-hidden="true">↗</span>
      </button>
    </figure>`;
  const paragraphs = list => (list || []).map(text => `<p>${escapeHtml(text)}</p>`).join("");

  function renderChapter(chapter, index) {
    const intro = `<div class="chapter-copy" data-reveal><p class="kicker">${escapeHtml(chapter.kicker)}</p><h2 id="heading-${chapter.id}">${escapeHtml(chapter.title)}</h2><p class="chapter-subtitle">${escapeHtml(chapter.subtitle)}</p>${paragraphs(chapter.text)}</div>`;
    let body = "";
    if (chapter.cards) {
      body += `<div class="memory-cards">${chapter.cards.map((card, i) => `<article class="memory-card" data-reveal style="--line-index:${i}"><span>${escapeHtml(card.number)} <i>·</i> ${escapeHtml(card.label)}</span><h3>${escapeHtml(card.title)}</h3><p>${escapeHtml(card.text)}</p></article>`).join("")}</div>`;
    }
    if (chapter.chat?.length) {
      body += `<div class="dialogue" data-reveal aria-label="Фрагмент переписки">${chapter.chat.map(message => `<div class="chat-line${message.from === "danil" ? " from-danil" : ""}"><span>${message.from === "danil" ? "Данил" : "Кирилл"}</span><p>${escapeHtml(message.text)}</p></div>`).join("")}<small>${escapeHtml(chapter.chatLabel || "из переписки")}</small></div>`;
    }
    if (chapter.quote) {
      body += `<blockquote class="feature-quote" data-reveal><span>«</span><p>${escapeHtml(chapter.quote.text)}</p><cite>${escapeHtml(chapter.quote.by)}</cite></blockquote>`;
    }
    if (chapter.interlude) {
      body += `<aside class="interlude" data-reveal><span>${escapeHtml(chapter.interlude.label)}</span><h3>${escapeHtml(chapter.interlude.title)}</h3><p>${escapeHtml(chapter.interlude.text)}</p></aside>`;
    }
    if (chapter.images?.length) {
      body += `<div class="photo-grid photo-grid-${chapter.id}" aria-label="Фотографии главы ${index + 1}">${chapter.images.map((image, i) => imageFigure(image, chapter.images.length === 6 && i === 0 ? "photo-wide" : "")).join("")}</div>`;
    }
    if (chapter.stamp) body += `<div class="route-stamp" data-reveal><span>место действия</span><strong>${escapeHtml(chapter.stamp)}</strong><i aria-hidden="true">↗</i></div>`;
    if (chapter.distance) body += `<div class="distance-map" data-reveal><div><span>здесь</span><strong>Севастополь</strong></div><span class="distance-line" aria-hidden="true"><i></i></span><div><span>там</span><strong>Петербург</strong></div><small>разные города · одна переписка</small></div>`;
    if (chapter.letter) body += `<div class="letter" data-reveal>${paragraphs(chapter.letter.slice(0, -1))}<p class="last-line">${escapeHtml(chapter.letter.at(-1))}</p></div><figure class="final-portrait" data-reveal><button class="photo-button" type="button" data-lightbox="${escapeHtml(chapter.finalPortrait)}" aria-label="Открыть портрет Кирилла"><img src="${escapeHtml(chapter.finalPortrait)}" alt="${escapeHtml(chapter.finalAlt)}" loading="lazy" decoding="async"><span class="photo-zoom" aria-hidden="true">↗</span></button></figure>`;

    return `<section class="chapter chapter-${chapter.id}" id="chapter-${chapter.id}" aria-labelledby="heading-${chapter.id}"><div class="chapter-number" aria-hidden="true">${chapter.id}<span> / ${chapterTotal}</span></div>${intro}<div class="chapter-body">${body}</div>${index < film.chapters.length - 1 ? `<a class="next-chapter" href="#chapter-${film.chapters[index + 1].id}"><span>Дальше</span><span aria-hidden="true">↓</span></a>` : ""}</section>`;
  }

  film.chapters.forEach((chapter, index) => {
    const link = document.createElement("a");
    link.href = `#chapter-${chapter.id}`;
    link.textContent = chapter.nav;
    link.setAttribute("aria-label", `Глава ${index + 1}: ${chapter.nav}`);
    nav.append(link);
  });
  chaptersRoot.innerHTML = film.chapters.map(renderChapter).join("");

  const soundButton = document.getElementById("sound-toggle");
  const audio = document.getElementById("background-audio");
  if (film.musicSrc) {
    audio.src = film.musicSrc;
    soundButton.hidden = false;
    soundButton.addEventListener("click", async () => {
      if (audio.paused) {
        try { await audio.play(); soundButton.setAttribute("aria-pressed", "true"); document.getElementById("sound-label").textContent = "Звук включён"; }
        catch { document.getElementById("sound-label").textContent = "Нажмите ещё раз"; }
      } else { audio.pause(); soundButton.setAttribute("aria-pressed", "false"); document.getElementById("sound-label").textContent = "Звук выключен"; }
    });
  }

  const lightbox = document.getElementById("lightbox");
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-lightbox]");
    if (trigger) {
      document.getElementById("lightbox-image").src = trigger.dataset.lightbox;
      document.getElementById("lightbox-image").alt = trigger.querySelector("img")?.alt || "";
      lightbox.showModal();
      return;
    }
    if (event.target.closest(".lightbox-close")) lightbox.close();
  });
  lightbox.addEventListener("click", event => { if (event.target === lightbox) lightbox.close(); });

  const revealNodes = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); revealObserver.unobserve(entry.target); }
    }), { threshold: 0.12 });
    revealNodes.forEach(node => revealObserver.observe(node));
  } else revealNodes.forEach(node => node.classList.add("is-visible"));

  const allStops = [...document.querySelectorAll(".chapter")];
  const navLinks = [...nav.querySelectorAll("a")];
  const progress = document.getElementById("progress-bar");
  const pageCount = document.getElementById("page-count");
  const updateProgress = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
  const chapterObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const index = allStops.indexOf(entry.target);
    pageCount.textContent = `${String(index + 1).padStart(2, "0")} / ${chapterTotal}`;
    navLinks.forEach(link => link.classList.toggle("active", link.hash === `#${entry.target.id}`));
  }), { rootMargin: "-38% 0px -52% 0px" });
  allStops.forEach(stop => chapterObserver.observe(stop));
})();
