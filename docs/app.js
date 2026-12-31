(() => {
  const cfg = window.COUNTDOWN || {};
  const $ = (id) => document.getElementById(id);
  const MICKEY = "M";
  const DAY = 86400000;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------- flip cards ----------
  const face = (v) => `<div class="face">${v === MICKEY ? '<svg><use href="#mickey"/></svg>' : v}</div>`;
  const half = (pos, v, flap) => `<div class="half ${pos}${flap ? " flap" : ""}">${face(v)}</div>`;

  function setCard(card, next) {
    const prev = card.dataset.v;
    if (prev === next) return;
    card.dataset.v = next;
    clearTimeout(card.timer);
    const settle = () => { card.innerHTML = half("t", next) + half("b", next); };
    if (prev === undefined || still.matches || document.hidden) return settle();
    card.innerHTML = half("t", next) + half("b", prev) + half("t", prev, true) + half("b", next, true);
    card.timer = setTimeout(settle, 640);
  }

  function setCards(unit, text) {
    const box = document.querySelector(`[data-unit="${unit}"]`);
    while (box.children.length < text.length) box.prepend(Object.assign(document.createElement("div"), { className: "card" }));
    while (box.children.length > text.length) box.firstChild.remove();
    [...text].forEach((c, i) => setCard(box.children[i], c));
  }

  const two = (n) => String(n).padStart(2, "0");
  // 4 -> Mickey 0 4, as on the Disney sign
  const days = (n) => two(n).padStart(3, MICKEY);

  // ---------- timers ----------
  const target = cfg.disney ? Date.parse(cfg.disney) : NaN;
  const seen = /^(\d{4})-(\d{2})-(\d{2})/.exec(cfg.lastSeen || "");

  function tick() {
    const now = new Date();

    if (Number.isNaN(target)) {
      setCards("d", "MMM"); setCards("h", "MM"); setCards("m", "MM"); setCards("s", "MM");
      $("title").textContent = "Set the Disney date in config.js";
    } else {
      const left = Math.max(0, Math.ceil((target - now) / 1000));
      const d = Math.floor(left / 86400);
      setCards("d", days(d));
      setCards("h", two(Math.floor(left / 3600) % 24));
      setCards("m", two(Math.floor(left / 60) % 60));
      setCards("s", two(left % 60));
      $("dayword").textContent = d === 1 ? "Day" : "Days";
      $("heading").textContent = left ? cfg.heading || "" : "";
      $("title").textContent = left ? cfg.title : cfg.arrived;
    }

    if (!seen) {
      setCards("since", "MMM");
      $("sincelabel").textContent = "since: set lastSeen in config.js";
    } else {
      // Whole calendar days, compared in UTC so daylight saving can't shift the count.
      const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      const n = Math.max(0, Math.round((today - Date.UTC(+seen[1], seen[2] - 1, +seen[3])) / DAY));
      setCards("since", days(n));
      $("sinceword").textContent = n === 1 ? "Day" : "Days";
      $("sincelabel").textContent = cfg.sinceLabel;
    }
    setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  }

  // ---------- fireworks and stars ----------
  const burst = (x, y, size, color, delay, n) => `<svg class="burst" style="left:${x}%;top:${y}%" width="1" height="1">` +
    Array.from({ length: n }, (_, i) => {
      const r = (360 / n) * i + 8, len = size * (i % 2 ? 0.85 : 1);
      return `<path style="--r:${r}deg;--d:${delay}s" fill="${color}" d="M-1.5 ${-size * 0.28}L${-size * 0.09} ${-len}L${size * 0.09} ${-len * 0.96}L1.5 ${-size * 0.28}Z"/>`;
    }).join("") + "</svg>";
  const star = (x, y, s, delay) => `<svg class="star" style="left:${x}%;top:${y}%;--d:${delay}s" width="1" height="1"><path fill="#e9feff" d="M0 ${-s}L${s * 0.2} ${-s * 0.2}L${s * 0.7} 0L${s * 0.2} ${s * 0.2}L0 ${s}L${-s * 0.2} ${s * 0.2}L${-s * 0.7} 0L${-s * 0.2} ${-s * 0.2}Z"/></svg>`;
  $("sky").innerHTML =
    burst(15, 54, 36, "#d6fbfd", 0, 9) + burst(85, 52, 42, "#d6fbfd", 1.7, 10) + burst(70, 47, 24, "#a9dfe4", 3.1, 8) +
    star(8, 45, 9, 0) + star(32, 48, 7, 1.2) + star(93, 44, 8, 2) + star(6, 64, 7, 0.6) + star(94, 63, 8, 2.6);

  tick();
})();
