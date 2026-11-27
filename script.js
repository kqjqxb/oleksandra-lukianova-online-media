(() => {
  "use strict";

  /* ---------------- DATA ---------------- */
  const DATA = {
    ownership: { a: ["Державні і комунальні", 360810, 96.6], b: ["Приватні", 12678, 3.4] },
    types: [
      ["Ліцей з початковою школою та гімназією", 56.6],
      ["Гімназія з початковою школою", 15.1],
      ["Ліцей з дошкільним відділенням, початковою школою та гімназією", 10.4],
      ["Гімназія з дошкільним відділенням та початковою школою", 5.2],
      ["Ліцей", 4.4],
      ["Ліцей з гімназією", 3.2],
      ["Спеціальний заклад загальної середньої освіти", 2.3],
      ["Початкова школа", 1.1],
      ["Гімназія", 1.1],
      ["Початкова школа з дошкільним відділенням", 0.5],
      ["Ліцей з дошкільним відділенням та гімназією", 0.05, "<0,1%"],
    ],
    private: [
      ["м. Київ", 17.6], ["Київська обл.", 7.9], ["Одеська обл.", 5.6], ["Харківська обл.", 4.8],
      ["Львівська обл.", 3.1], ["Закарпатська обл.", 2.7], ["Вінницька обл.", 2.0],
    ],
    regions: [
      ["Львівська обл.", 32915, 3.1], ["м. Київ", 26545, 17.6], ["Дніпропетровська обл.", 25491, 1.6],
      ["Одеська обл.", 22489, 5.6], ["Київська обл.", 21240, 7.9], ["Івано-Франківська обл.", 19255, 1.5],
      ["Харківська обл.", 17889, 4.8], ["Вінницька обл.", 17571, 2.0], ["Рівненська обл.", 17542, 1.5],
      ["Закарпатська обл.", 17528, 2.7], ["Волинська обл.", 16186, 0.6], ["Хмельницька обл.", 14523, 1.3],
      ["Житомирська обл.", 14390, 1.1], ["Полтавська обл.", 14011, 1.4], ["Тернопільська обл.", 13259, 0.3],
      ["Черкаська обл.", 12261, 1.2], ["Чернівецька обл.", 11327, 1.9], ["Чернігівська обл.", 9665, 0.8],
      ["Кіровоградська обл.", 9615, 0.2], ["Миколаївська обл.", 9439, 0.3], ["Запорізька обл.", 9250, 1.4],
      ["Сумська обл.", 8733, 0.4], ["Херсонська обл.", 4781, 0.5],
    ],
    destroyed: [
      ["Харківська", 63], ["Донецька", 58], ["Херсонська", 43], ["Сумська", 21],
      ["Миколаївська", 19], ["Дніпропетровська", 16], ["Луганська", 11],
    ],
    damaged: [
      ["Харківська", 338], ["Дніпропетровська", 248], ["м. Київ", 156], ["Донецька", 141], ["Сумська", 140],
      ["Миколаївська", 132], ["Київська", 130], ["Херсонська", 114], ["Запорізька", 103], ["Чернігівська", 102],
    ],
  };

  const fmtInt = (n) => Math.round(n).toLocaleString("uk-UA").replace(/ | |,/g, " ");
  const fmtPct = (n) => n.toLocaleString("uk-UA", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "%";
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------------- CHART RENDERERS ---------------- */
  // Each renderer returns an "animate" function that sets final widths.
  const renderers = {
    ownership(root) {
      const { a, b } = DATA.ownership;
      const bar = el("div", "split__bar");
      const sa = el("div", "split__seg split__seg--a"); sa.title = `${a[0]}: ${fmtInt(a[1])} (${fmtPct(a[2])})`;
      const sb = el("div", "split__seg split__seg--b"); sb.title = `${b[0]}: ${fmtInt(b[1])} (${fmtPct(b[2])})`;
      bar.append(sa, sb);
      const legend = el("div", "split__legend",
        `<span><i class="sw sw--blue"></i>${a[0]} <b>${fmtInt(a[1])}</b> (${fmtPct(a[2])})</span>` +
        `<span><i class="sw sw--green"></i>${b[0]} <b>${fmtInt(b[1])}</b> (${fmtPct(b[2])})</span>`);
      root.append(bar, legend);
      return () => { sa.style.width = a[2] + "%"; sb.style.width = b[2] + "%"; };
    },

    types: (root) => barList(root, DATA.types, (v, row) => row[2] || fmtPct(v)),
    private: (root) => barList(root, DATA.private, (v) => fmtPct(v)),
    destroyed: (root) => barList(root, DATA.destroyed, (v) => fmtInt(v)),
    damaged: (root) => barList(root, DATA.damaged, (v) => fmtInt(v)),

    regions(root) {
      const limit = parseInt(root.dataset.limit || "0", 10);
      const max = Math.max(...DATA.regions.map((r) => r[1]));
      root.append(el("div", "regions__head", "<span>Область</span><span></span><span>Усього</span><span>Приват.</span>"));
      const rows = DATA.regions.map((r, i) => {
        const [name, total, p] = r;
        const priv = Math.round((total * p) / 100);
        const row = el("div", "region" + (limit && i >= limit ? " is-extra" : ""));
        row.dataset.total = total; row.dataset.priv = p;
        row.innerHTML =
          `<span class="region__name">${esc(name)}</span>` +
          `<span class="region__track"><span class="region__a"></span><span class="region__b"></span></span>` +
          `<span class="region__total">${fmtInt(total)}</span>` +
          `<span class="region__priv${p >= 5 ? " is-high" : ""}">${fmtPct(p)}</span>` +
          `<span class="region__tip"><b>${esc(name)}</b><br>Усього: ${fmtInt(total)} учителів<br>Державні й комунальні: ≈${fmtInt(total - priv)}<br><i>Приватні: ≈${fmtInt(priv)} (${fmtPct(p)})</i></span>`;
        row.addEventListener("click", () => {
          root.querySelectorAll(".region.is-hot").forEach((x) => x !== row && x.classList.remove("is-hot"));
          row.classList.toggle("is-hot");
        });
        root.append(row);
        return { row, total, p };
      });
      return () => rows.forEach(({ row, total, p }) => {
        const w = (total / max) * 100;
        row.querySelector(".region__a").style.width = w * (1 - p / 100) + "%";
        row.querySelector(".region__b").style.width = w * (p / 100) + "%";
      });
    },
  };

  function barList(root, rows, fmt) {
    const max = Math.max(...rows.map((r) => r[1]));
    const fills = rows.map((row, i) => {
      const b = el("div", "bar");
      b.innerHTML = `<span class="bar__label">${esc(row[0])}</span><span class="bar__track"><span class="bar__fill"></span></span><span class="bar__val">${fmt(row[1], row)}</span>`;
      const f = b.querySelector(".bar__fill");
      f.style.transitionDelay = i * 60 + "ms";
      root.append(b);
      return [f, Math.max((row[1] / max) * 100, 0.8)];
    });
    return () => fills.forEach(([f, w]) => (f.style.width = w + "%"));
  }

  const chartIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target._animate && e.target._animate();
      chartIO.unobserve(e.target);
    });
  }, { threshold: 0.2 });

  document.querySelectorAll("[data-chart]").forEach((root) => {
    const r = renderers[root.dataset.chart];
    if (!r) return;
    root._animate = r(root);
    chartIO.observe(root);
  });

  /* region sorting */
  document.querySelectorAll(".seg [data-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fig = btn.closest(".chart");
      const root = fig.querySelector(".regions");
      fig.querySelectorAll(".seg button").forEach((b) => b.classList.toggle("is-active", b === btn));
      const key = btn.dataset.sort;
      const rows = [...root.querySelectorAll(".region")];
      // FLIP animation
      const first = new Map(rows.map((r) => [r, r.getBoundingClientRect().top]));
      rows.sort((a, b) => parseFloat(b.dataset[key]) - parseFloat(a.dataset[key])).forEach((r) => root.append(r));
      rows.forEach((r) => {
        const dy = first.get(r) - r.getBoundingClientRect().top;
        if (!dy) return;
        r.style.transition = "none";
        r.style.transform = `translateY(${dy}px)`;
        requestAnimationFrame(() => requestAnimationFrame(() => { r.style.transition = ""; r.style.transform = ""; }));
      });
    });
  });

  /* expand compact regions */
  document.querySelectorAll("[data-expand]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const list = btn.parentElement.querySelector(".regions--compact");
      const open = list.classList.toggle("is-expanded");
      btn.textContent = open ? "Згорнути ↑" : "Показати всі області ↓";
    });
  });

  /* ---------------- COUNT UP ---------------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const node = e.target, to = +node.dataset.to, dur = to > 1000 ? 1800 : 1200, t0 = performance.now();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const step = (t) => {
        const k = reduce ? 1 : Math.min((t - t0) / dur, 1);
        node.textContent = fmtInt(to * (1 - Math.pow(1 - k, 4)));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      countIO.unobserve(node);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll(".countup").forEach((n) => countIO.observe(n));

  /* ---------------- REVEAL ---------------- */
  const revIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); revIO.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((n, i) => {
    if (n.closest(".hero__cards")) n.style.transitionDelay = (i % 4) * 90 + "ms";
    revIO.observe(n);
  });

  /* ---------------- NAV / SCROLL ---------------- */
  const nav = document.querySelector(".nav");
  const bar = document.querySelector(".progress span");
  const toTop = document.querySelector(".to-top");
  const hero = document.querySelector(".hero");
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("is-scrolled", y > hero.offsetHeight - 80);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    toTop.classList.toggle("is-visible", y > innerHeight * 1.2);
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  const burger = document.querySelector(".nav__burger");
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open);
  });
  document.querySelectorAll(".nav__links a").forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("is-open"); burger.setAttribute("aria-expanded", "false");
  }));

  // active rubric in nav
  const navLinks = [...document.querySelectorAll(".nav__links a")];
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main > section[id]").forEach((s) => secIO.observe(s));

  // active TOC item
  const tocLinks = [...document.querySelectorAll(".toc ol a")];
  const tocIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      tocLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  tocLinks.forEach((a) => { const t = document.querySelector(a.getAttribute("href")); t && tocIO.observe(t); });

  /* ---------------- SHARE ---------------- */
  const toast = document.querySelector(".toast");
  const showToast = (msg) => { toast.textContent = msg; toast.classList.add("is-visible"); clearTimeout(showToast.t); showToast.t = setTimeout(() => toast.classList.remove("is-visible"), 2200); };
  const icons = {
    tg: '<svg viewBox="0 0 24 24"><path d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2l-11 6.9-4.7-1.5c-1-.3-1-1 .2-1.5L20.6 3c.9-.3 1.6.2 1.3 1.3z"/></svg>',
    fb: '<svg viewBox="0 0 24 24"><path d="M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V1.6L14 1.6c-4 0-4.9 3-4.9 4.9v2H6.8v4h2.3V22H14v-9.5h3.3l.4-4H14z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M17.8 2.5h3.3l-7.2 8.2 8.5 10.8h-6.6l-5.2-6.8-6 6.8H1.3l7.7-8.8L.9 2.5h6.8l4.7 6.2 5.4-6.2zm-1.2 17h1.8L6.6 4.3H4.7l11.9 15.2z"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.4-3.4a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0zm-2.1 6.4a4.5 4.5 0 0 1-3.2-7.7l2.1-2.1a1 1 0 1 1 1.4 1.4l-2.1 2.1a2.5 2.5 0 0 0 3.5 3.5l2.1-2.1a1 1 0 0 1 1.4 1.4l-2.1 2.1a4.5 4.5 0 0 1-3.1 1.4zm7.5-5.8a1 1 0 0 1-.7-1.7l2.1-2.1a2.5 2.5 0 0 0-3.5-3.5l-2.1 2.1a1 1 0 1 1-1.4-1.4l2.1-2.1a4.5 4.5 0 0 1 6.3 6.3l-2.1 2.1a1 1 0 0 1-.7.3z"/></svg>',
  };
  document.querySelectorAll("[data-share]").forEach((box) => {
    const url = location.href.split("#")[0] + box.dataset.share;
    const u = encodeURIComponent(url), t = encodeURIComponent(box.dataset.title);
    box.innerHTML =
      `<span class="share__label">Поділитися</span>` +
      `<a href="https://t.me/share/url?url=${u}&text=${t}" target="_blank" rel="noopener" aria-label="Поділитися в Telegram">${icons.tg}</a>` +
      `<a href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener" aria-label="Поділитися у Facebook">${icons.fb}</a>` +
      `<a href="https://x.com/intent/post?url=${u}&text=${t}" target="_blank" rel="noopener" aria-label="Поділитися в X">${icons.x}</a>` +
      `<button type="button" aria-label="Скопіювати посилання">${icons.link}</button>`;
    box.querySelector("button").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(url); showToast("Посилання скопійовано"); }
      catch { showToast(url); }
    });
  });

  /* ---------------- VIDEO FACADE ---------------- */
  document.querySelectorAll(".video__facade").forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.video}?autoplay=1&rel=0`;
      f.title = "Макс Хвесик: актор з України, який будує свій шлях у Варшаві";
      f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      f.allowFullscreen = true;
      btn.replaceWith(f);
    });
  });
})();
