/* A Alonso London: design preview. Shared shell, bag, wishlist, search, size guide and motion. */
(() => {
const C = window.CATALOG || [];
const W = "https://static.wixstatic.com/media/856bef_";
const img = (id, w, h) => `${W}${id}/v1/fill/w_${w},h_${h},al_t,q_85,enc_auto/a.jpg`;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const gbp = n => "£" + Number(n).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const bySlug = s => C.find(p => p.s === s);
const EIP = 185;
const CATS = {
  dresses: ["Dresses", "Occasion and day dresses, pre-tailored for petite proportions."],
  jackets: ["Jackets & coats", "Tweed jackets, blazers and dress coats with gold detail."],
  tops: ["Shirts & blouses", "Satin shirts, silk-feel blouses and knitwear."],
  bottoms: ["Trousers & skirts", "Fitted trousers and skirts cut for a shorter leg."],
  sets: ["Sets & suits", "Coordinated workwear sets and jacket suits."],
  bridal: ["Bridal", "Custom-made bridal and mother of the bride designs."]
};
const catOf = p => p.c === "coats" ? "jackets" : p.c;
// Same rule as the live Meta checkout: Medium if in stock, else first size in stock.
const defaultSize = p => { const z = p.z.filter(x => x[1]); return (z.find(x => /\bM\b/.test(x[0])) || z[0] || p.z[0] || ["One size"])[0]; };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- icons: one consistent 1.4px line set ---------- */
const P = {
  menu: '<path d="M3 8h18M3 16h12"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.2-3.6 4-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/>',
  bag: '<path d="M5.5 8h13l-1 12.5h-11Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  arrow: '<path d="M4 12h16m-5.5-5.5L20 12l-5.5 5.5"/>',
  up: '<path d="M12 20V4m-5.5 5.5L12 4l5.5 5.5"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  ruler: '<rect x="2.5" y="8" width="19" height="8" rx="1"/><path d="M6.5 8v3M10 8v2M13.5 8v3M17 8v2"/>',
  scissors: '<circle cx="6" cy="6.5" r="2.6"/><circle cx="6" cy="17.5" r="2.6"/><path d="M8.2 8 20 17M8.2 16 20 7"/>',
  leaf: '<path d="M5 19c0-8 5-13 14.5-14C18.5 14.5 13.5 19 5 19Z"/><path d="M5 19c3-4 6-6.5 9.5-8.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  truck: '<path d="M2.5 7h11v9.5h-11zM13.5 10h4l3.5 3.2v3.3h-7.5"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>',
  returns: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H10"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6Z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
  video: '<rect x="2.5" y="6.5" width="13" height="11" rx="1.5"/><path d="m15.5 10.5 6-3.2v9.4l-6-3.2"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5Z"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 7 8.5 6.2L20.5 7"/>',
  chat: '<path d="M20.5 11.5c0 4-3.8 7-8.5 7-1.2 0-2.3-.2-3.3-.5L4 19.5l1.3-3.6A6.6 6.6 0 0 1 3.5 11.5c0-4 3.8-7 8.5-7s8.5 3 8.5 7Z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  check: '<path d="M5 12.5 10 17 19 7"/>',
  sparkle: '<path d="M12 2c.7 5.3 2.7 7.3 8 8-5.3.7-7.3 2.7-8 8-.7-5.3-2.7-7.3-8-8 5.3-.7 7.3-2.7 8-8Z"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  hanger: '<path d="M12 7.5a2 2 0 1 1 2-2c0 1-1 1.4-2 2.2V9L3 16.5h18L12 9"/>',
  gem: '<path d="M6.5 4h11L21 9l-9 11L3 9Z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>',
  needle: '<path d="M19.5 4.5 6 18l-2 1.5L5.5 17.5 19 4z"/><path d="M16.5 5.5l2 2"/><path d="M4 20c4-1 7-3 8-7"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
  grid3: '<rect x="3.5" y="3.5" width="4.5" height="17"/><rect x="9.75" y="3.5" width="4.5" height="17"/><rect x="16" y="3.5" width="4.5" height="17"/>',
  grid4: '<rect x="3" y="3.5" width="3.4" height="17"/><rect x="7.9" y="3.5" width="3.4" height="17"/><rect x="12.8" y="3.5" width="3.4" height="17"/><rect x="17.6" y="3.5" width="3.4" height="17"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6" fill="currentColor"/>',
  heartline: '<path d="M3 12h4l2-5 3 10 2.5-7 1.5 2H21"/>',
  tag: '<path d="M3.5 12.5V4.5h8l9 9-8 8Z"/><circle cx="8" cy="9" r="1.4"/>'
};
const I = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;

/* ---------- shell ---------- */
const page = document.body.dataset.page || "";
const mark = `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><path d="M20 2 38 20 20 38 2 20Z"/><path d="M20 7 33 20 20 33 7 20Z"/><path d="M15.5 26 20 13l4.5 13M17 22h6"/></svg>`;
const navItems = [
  ["shop.html?sort=new", "New in", "new"], ["shop.html?c=dresses", "Dresses", "dresses"], ["shop.html?c=jackets", "Jackets & coats", "jackets"],
  ["shop.html?c=tops", "Shirts & blouses", "tops"], ["shop.html?c=bottoms", "Trousers & skirts", "bottoms"], ["shop.html?c=sets", "Sets", "sets"],
  ["bridal.html", "Bridal", "bridal"], ["made-to-measure.html", "Made to measure", "eip"]
];
const qp = new URLSearchParams(location.search);
const active = page === "shop" ? (qp.get("c") || (qp.get("sort") === "new" ? "new" : "")) : page;
const notes = [
  [I("tag"), "Sign up and receive <b>10% off your first order</b>"],
  [I("truck"), "<b>Complimentary shipping</b> for first-time customers"],
  [I("returns"), "<b>Free returns</b> within 5 days"],
  [I("scissors"), "Tailored to you in <b>7–10 days</b> with EIP"]
];

document.body.insertAdjacentHTML("afterbegin", `
<div class="proposal">Design preview for <b>A Alonso London</b> · not a live shop</div>
<div class="note" aria-live="off">${notes.map((n, i) => `<div class="${i ? "" : "on"}">${n[0]}<span>${n[1]}</span></div>`).join("")}</div>
<header class="site" id="hdr">
  <div class="bar">
    <button class="ib menu" id="openMenu" aria-label="Open menu">${I("menu")}</button>
    <a class="logo" href="index.html" aria-label="A Alonso London home">${mark.replace('stroke="currentColor"', 'stroke="#a8834a"')}<div><b>A ALONSO</b><small>LONDON</small></div></a>
    <div class="icons">
      <button class="ib" id="openSearch" aria-label="Search">${I("search")}</button>
      <a class="ib acct" href="help.html" aria-label="Help and account">${I("user")}</a>
      <button class="ib fav-h" id="openSaved" aria-label="Saved pieces">${I("heart")}<i class="count zero" id="favCount">0</i></button>
      <button class="ib" id="openBag" aria-label="Bag">${I("bag")}<i class="count" id="count">0</i></button>
    </div>
  </div>
  <nav class="main" aria-label="Main">${navItems.map(([h, t, k]) => `<a href="${h}" class="${k === active ? "on" : ""} ${k === "eip" ? "hot" : ""}">${t}</a>`).join("")}</nav>
</header>`);

document.body.insertAdjacentHTML("beforeend", `
<footer class="site band" style="padding-bottom:28px"><div class="wrap">
  <div class="fgrid">
    <div>
      <a class="logo" href="index.html">${mark.replace('stroke="currentColor"', 'stroke="#d8bf8f"')}<div><b>A ALONSO</b><small>LONDON</small></div></a>
      <p style="max-width:26em;margin-top:20px">London-based ready-to-wear for petite women. Designed in London, made in small batches from natural European fabrics.</p>
      <div class="social">
        <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill-rule="evenodd"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4ZM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 2c-2.7 0-3 0-4.1.1C4.3 2.3 2.3 4.3 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.6 2.2 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.6-.2 5.6-2.2 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.2-3.6-2.2-5.6-5.8-5.8C15 2 14.7 2 12 2Z"/></svg></a>
        <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M14 8V6.3c0-.8.2-1.3 1.4-1.3H17V2h-2.6C11.3 2 10.3 3.6 10.3 6.2V8H8v3h2.3v11H14V11h2.6l.4-3Z"/></svg></a>
        <a href="#" aria-label="TikTok"><svg viewBox="0 0 24 24"><path d="M16.5 2h-3.2v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.1a6.1 6.1 0 1 0 5.2 6V8.6a7.6 7.6 0 0 0 4.5 1.4V6.8a4.5 4.5 0 0 1-4.5-4.8Z"/></svg></a>
      </div>
    </div>
    <div><h4>Shop</h4><a href="shop.html?sort=new">New in</a><a href="shop.html?c=dresses">Dresses</a><a href="shop.html?c=jackets">Jackets &amp; coats</a><a href="shop.html?c=sets">Workwear sets</a><a href="shop.html?sale=1">Sale</a><a href="bridal.html">Bridal</a></div>
    <div><h4>Help</h4><a href="help.html#size">Size guide</a><a href="help.html#delivery">Delivery &amp; returns</a><a href="help.html#faq">FAQs</a><a href="help.html#contact">Contact us</a></div>
    <div><h4>A Alonso</h4><a href="about.html">Our story</a><a href="about.html#values">Ethics &amp; sustainability</a><a href="made-to-measure.html">EIP made to measure</a><a href="bridal.html#consult">Book a consultation</a></div>
  </div>
  <div class="bigmark" aria-hidden="true">A ALONSO</div>
  <div class="legal"><span>© 2026 A Alonso London</span><span>Design preview · photos, products and prices from aalonsopetite.store</span></div>
</div></footer>

<div class="scrim" id="scrim"></div>
<aside class="drawer left" id="menu" aria-label="Menu" aria-hidden="true">
  <div class="dhead"><a class="logo" href="index.html" style="grid-column:auto"><div><b>A ALONSO</b><small>LONDON</small></div></a><button class="x" data-close aria-label="Close">${I("close")}</button></div>
  <div class="dbody"><div class="mnav">${navItems.map(([h, t], n) => `<a href="${h}" style="--n:${n}">${t}${I("chev")}</a>`).join("")}</div>
  <div class="msub" style="--n:8"><button id="mSaved">${I("heart")}Saved pieces <span id="mFav"></span></button><a href="shop.html?sale=1">${I("tag")}Sale</a><a href="help.html#size">${I("ruler")}Size guide</a><a href="help.html#delivery">${I("truck")}Delivery &amp; returns</a><a href="about.html">${I("sparkle")}Our story</a><a href="help.html#contact">${I("chat")}Contact us</a></div>
  <a class="mpromo" href="bridal.html" style="--n:9"><img loading="lazy" src="${img("0e6920488c2c4647be9ae2cac7e545cf~mv2.jpg", 760, 480)}" alt="Gold satin bridal gown"><span><small>The bridal shop</small>Custom made for your day</span></a></div>
</aside>
<aside class="drawer right" id="bag" aria-label="Your bag" aria-hidden="true">
  <div class="dhead"><h2>Your bag<small id="bagN"></small></h2><button class="x" data-close aria-label="Close">${I("close")}</button></div>
  <div class="dbody" id="bagBody"></div>
  <div class="dfoot" id="bagFoot"></div>
</aside>
<aside class="drawer right" id="saved" aria-label="Saved pieces" aria-hidden="true">
  <div class="dhead"><h2>Saved pieces<small id="favN"></small></h2><button class="x" data-close aria-label="Close">${I("close")}</button></div>
  <div class="dbody" id="savedBody"></div>
</aside>
<div class="search" id="search" role="dialog" aria-label="Search" aria-hidden="true">
  <div class="sbox">${I("search")}<input id="q" type="search" placeholder="Search dresses, tweed, silk…" aria-label="Search the collection" autocomplete="off"><button class="x" data-close aria-label="Close search">${I("close")}</button></div>
  <div class="sres" id="sres"></div>
</div>
<div class="modal" id="modal" role="dialog" aria-modal="true" aria-hidden="true"><button class="x" data-close aria-label="Close">${I("close")}</button><div id="modalBody"></div></div>
<div class="zoom" id="zoom" aria-hidden="true"></div>
<div class="toast" id="toast" role="status"></div>
<button class="totop" id="totop" aria-label="Back to top"><svg class="ring" viewBox="0 0 50 50"><circle cx="25" cy="25" r="24" stroke-dasharray="150.8" stroke-dashoffset="150.8"/></svg>${I("up")}</button>`);

/* ---------- overlays ---------- */
const $ = id => document.getElementById(id);
const scrim = $("scrim");
let openEl = null;
function open(el) {
  close(); openEl = el; el.classList.add("on"); el.setAttribute("aria-hidden", "false");
  scrim.classList.add("on"); document.body.classList.add("lock");
  if (el.id === "search") setTimeout(() => $("q").focus(), 350);
}
function close() {
  if (!openEl) return; openEl.classList.remove("on"); openEl.setAttribute("aria-hidden", "true");
  openEl = null; scrim.classList.remove("on"); document.body.classList.remove("lock");
}
scrim.onclick = close;
document.addEventListener("keydown", e => { if (e.key === "Escape") { close(); $("zoom").classList.remove("on"); } });
document.addEventListener("click", e => { if (e.target.closest("[data-close]")) close(); });
$("openMenu").onclick = () => open($("menu"));
$("openBag").onclick = () => { $("toast").classList.remove("on"); renderBag(); open($("bag")); };
$("openSaved").onclick = $("mSaved").onclick = () => { renderSaved(); open($("saved")); };
$("openSearch").onclick = () => { renderSearch(""); open($("search")); };
function modal(html) { $("modalBody").innerHTML = html; open($("modal")); }

/* ---------- wishlist ---------- */
const FKEY = "aa_saved";
let favs = (() => { try { return JSON.parse(localStorage.getItem(FKEY)) || []; } catch { return []; } })().filter(bySlug);
const isFav = s => favs.includes(s);
function favCount() {
  const el = $("favCount"); el.textContent = favs.length; el.classList.toggle("zero", !favs.length);
  $("mFav").textContent = favs.length ? `(${favs.length})` : "";
}
function toggleFav(s) {
  favs = isFav(s) ? favs.filter(x => x !== s) : [s, ...favs];
  localStorage.setItem(FKEY, JSON.stringify(favs)); favCount();
  document.querySelectorAll(`[data-fav="${CSS.escape(s)}"]`).forEach(b => {
    b.setAttribute("aria-pressed", isFav(s)); b.setAttribute("aria-label", isFav(s) ? "Remove from saved" : "Save for later");
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  });
  const p = bySlug(s);
  if (isFav(s)) toast(p, "Saved for later", "", "Saved", () => { renderSaved(); open($("saved")); });
  if (openEl && openEl.id === "saved") renderSaved();
}
function renderSaved() {
  $("favN").textContent = favs.length ? `${favs.length}` : "";
  $("savedBody").innerHTML = favs.length ? favs.map(bySlug).filter(Boolean).map((p, n) => `<div class="line" style="animation-delay:${n * .05}s">
    <a href="product.html?p=${encodeURIComponent(p.s)}"><img src="${img(p.i[0], 176, 234)}" alt="${esc(p.n)}"></a>
    <div><h4><a href="product.html?p=${encodeURIComponent(p.s)}">${esc(p.n)}</a></h4><div class="meta">${p.w ? `<span style="color:var(--wine)">${gbp(p.p)}</span> <s>${gbp(p.w)}</s>` : gbp(p.p)}</div>
    <div class="row"><button class="mini" data-quick="${esc(p.s)}">Add to bag · ${esc(short(defaultSize(p)))}</button><button class="rm" data-fav="${esc(p.s)}">Remove</button></div></div></div>`).join("")
    : `<div class="empty">${I("heart")}<h3>Nothing saved yet</h3><p>Tap the heart on any piece to keep it here.</p><p style="margin-top:24px"><a class="btn" href="shop.html?sort=new">Shop new in</a></p></div>`;
}

/* ---------- cards ---------- */
const short = s => s.replace(/^\d+\s*\|\s*/, "");
const ld = `onload="this.classList.add('ld')"`;
function card(p) {
  const cls = p.b === "Sale" ? "badge sale" : "badge", u = `product.html?p=${encodeURIComponent(p.s)}`;
  return `<article class="card">
  <div class="img"><a href="${u}" aria-label="${esc(p.n)}">${p.b ? `<span class="${cls}">${esc(p.b)}</span>` : ""}<img loading="lazy" ${ld} src="${img(p.i[0], 600, 800)}" alt="${esc(p.n)}">${p.i[1] ? `<img class="alt" loading="lazy" ${ld} src="${img(p.i[1], 600, 800)}" alt="">` : ""}</a>
  <button class="fav" data-fav="${esc(p.s)}" aria-pressed="${isFav(p.s)}" aria-label="${isFav(p.s) ? "Remove from saved" : "Save for later"}">${I("heart")}</button>
  <button class="quick" data-quick="${esc(p.s)}">${I("bag")}Quick add · ${esc(short(defaultSize(p)))}</button></div>
  <h3><a href="${u}">${esc(p.n)}</a></h3>
  ${p.sub ? `<div class="sub">${esc(p.sub)}</div>` : ""}
  <div class="price">${p.w ? `<span class="now">${gbp(p.p)}</span><s>${gbp(p.w)}</s>` : gbp(p.p)}</div>
</article>`;
}

/* ---------- bag ---------- */
const KEY = "aa_bag";
let bag = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } })();
const save = () => { localStorage.setItem(KEY, JSON.stringify(bag)); count(); };
function count() {
  const n = bag.reduce((a, l) => a + l.q, 0), el = $("count");
  el.textContent = n; el.classList.add("bump"); setTimeout(() => el.classList.remove("bump"), 350);
}
function toast(p, head, sub, ok, view) {
  const t = $("toast");
  t.innerHTML = `<img src="${img(p.i[0], 88, 116)}" alt=""><div><span class="ok">${I("check")}${esc(ok)}</span>${esc(head)}${sub ? `<br><small>${esc(sub)}</small>` : ""}</div><button id="tView">View</button>`;
  t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 3400);
  $("tView").onclick = () => { t.classList.remove("on"); view(); };
}
const lineTotal = l => { const p = bySlug(l.s); return p ? (p.p + (l.e ? EIP : 0)) * l.q : 0; };
function add(slug, size, eip = false) {
  const p = bySlug(slug); if (!p) return;
  const ex = bag.find(l => l.s === slug && l.z === size && !!l.e === !!eip);
  ex ? ex.q++ : bag.push({ s: slug, z: size, e: eip ? 1 : 0, q: 1 });
  save();
  toast(p, p.n, `Size ${size}${eip ? " · EIP" : ""}`, "Added to your bag", () => { renderBag(); open($("bag")); });
  if (openEl && openEl.id === "saved") { close(); renderBag(); open($("bag")); }
}
function renderBag() {
  bag = bag.filter(l => bySlug(l.s));
  const n = bag.reduce((a, l) => a + l.q, 0);
  $("bagN").textContent = n ? `${n} item${n > 1 ? "s" : ""}` : "";
  if (!bag.length) {
    $("bagBody").innerHTML = `<div class="empty">${I("bag")}<h3>Your bag is empty</h3><p>Pieces pre-tailored for petite women are waiting for you.</p><p style="margin-top:24px"><a class="btn" href="shop.html?sort=new">Shop new in ${I("arrow")}</a></p></div>`;
    $("bagFoot").innerHTML = ""; return;
  }
  $("bagBody").innerHTML = bag.map((l, i) => { const p = bySlug(l.s); return `<div class="line" style="animation-delay:${i * .05}s">
    <a href="product.html?p=${encodeURIComponent(p.s)}"><img src="${img(p.i[0], 176, 234)}" alt="${esc(p.n)}"></a>
    <div><h4>${esc(p.n)}</h4><div class="meta">Size ${esc(l.z)}${l.e ? ` · EIP tailoring +${gbp(EIP)}` : ""}</div>
    <div class="row"><div class="qty"><button data-q="${i}" data-d="-1" aria-label="Fewer">${I("minus")}</button><span>${l.q}</span><button data-q="${i}" data-d="1" aria-label="More">${I("plus")}</button></div><b>${gbp(lineTotal(l))}</b></div>
    <button class="rm" data-rm="${i}">Remove</button></div></div>`; }).join("");
  const sub = bag.reduce((a, l) => a + lineTotal(l), 0);
  $("bagFoot").innerHTML = `<div class="sum"><span>Subtotal</span><b>${gbp(sub)}</b></div>
    <p class="ship">${I("truck")}<span>Complimentary shipping for first-time and EIP customers. Free returns within 5 days.</span></p>
    <button class="btn wide" id="checkout">${I("shield")}Secure checkout</button>`;
  $("checkout").onclick = () => modal(`<p class="kicker">Design preview</p><h2>This is where your real checkout opens</h2><p class="lead">On the finished site this button goes straight to your secure Wix checkout, with the same sizes, coupons and prices as today. No order is placed from this preview.</p><p style="margin-top:28px"><button class="btn" data-close>Continue browsing</button></p>`);
}
$("bag").addEventListener("click", e => {
  const q = e.target.closest("[data-q]"), r = e.target.closest("[data-rm]");
  if (q) { const l = bag[q.dataset.q]; l.q += Number(q.dataset.d); if (l.q < 1) bag.splice(q.dataset.q, 1); save(); renderBag(); }
  if (r) { bag.splice(r.dataset.rm, 1); save(); renderBag(); }
});
document.addEventListener("click", e => {
  const q = e.target.closest("[data-quick]");
  if (q) { e.preventDefault(); const p = bySlug(q.dataset.quick); add(p.s, defaultSize(p)); }
  const f = e.target.closest("[data-fav]");
  if (f) { e.preventDefault(); toggleFav(f.dataset.fav); }
});

/* ---------- search ---------- */
const pop = ["Silk", "Tweed", "Melissa", "Satin shirt", "Bridal", "Blazer"];
function renderSearch(v) {
  const t = v.trim().toLowerCase();
  if (!t) {
    $("sres").innerHTML = `<p class="kicker">Popular searches</p><div class="chips">${pop.map(x => `<button class="chip" data-pop="${esc(x)}">${I("search")}${esc(x)}</button>`).join("")}</div>
    <h3 style="font-size:32px;margin:40px 0 22px">Just arrived</h3><div class="grid">${C.filter(p => p.b === "Just arrived").slice(0, 4).map(card).join("")}</div>`;
    return;
  }
  const words = t.split(/\s+/);
  const hits = C.filter(p => { const h = (p.n + " " + p.sub + " " + CATS[catOf(p)][0] + " " + p.col + " " + p.d).toLowerCase(); return words.every(w => h.includes(w)); });
  $("sres").innerHTML = hits.length
    ? `<p class="kicker">${hits.length} piece${hits.length > 1 ? "s" : ""} found</p><div class="grid">${hits.slice(0, 12).map(card).join("")}</div>${hits.length > 12 ? `<p style="margin-top:32px;text-align:center"><a class="btn ghost" href="shop.html?q=${encodeURIComponent(v)}">See all ${hits.length} ${I("arrow")}</a></p>` : ""}`
    : `<div class="empty">${I("search")}<h3>Nothing found for “${esc(v)}”</h3><p>Try “dress”, “silk” or “tweed”.</p></div>`;
}
$("q").addEventListener("input", e => renderSearch(e.target.value));
$("q").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.value.trim()) location.href = "shop.html?q=" + encodeURIComponent(e.target.value.trim()); });
$("sres").addEventListener("click", e => { const c = e.target.closest("[data-pop]"); if (c) { $("q").value = c.dataset.pop; renderSearch(c.dataset.pop); } });

/* ---------- size guide (Ana's own petite chart) ---------- */
const CHART = [["XS", "6", 83, 67, 89], ["S", "8", 86, 70, 92], ["M", "10", 90, 74, 96], ["L", "12", 94, 78, 100]];
function sizeTable(unit = "cm") {
  const f = v => unit === "cm" ? v + " cm" : (v / 2.54).toFixed(1) + " in";
  return `<div class="tw"><table class="sizes-t"><thead><tr><th>Size</th><th>UK</th><th>Bust</th><th>Waist</th><th>Hip</th></tr></thead><tbody>${CHART.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${f(r[2])}</td><td>${f(r[3])}</td><td>${f(r[4])}</td></tr>`).join("")}</tbody></table></div>`;
}
function sizeGuide() {
  modal(`<p class="kicker">Petite size guide</p><h2>Find your perfect fit</h2><p class="small">Every A Alonso piece is pre-tailored for petite proportions. Measure your bust, natural waist and hips, then pick the closest size.</p>
  <div class="unit" role="group" aria-label="Units" style="margin-top:16px"><button aria-pressed="true" data-unit="cm">cm</button><button aria-pressed="false" data-unit="in">inches</button></div><div id="chart">${sizeTable()}</div>
  <div class="fitnote">${I("scissors")}<div>Between sizes? Add the EIP package (+£185) and our seamstresses tailor the bust, silhouette, hips and length to you.</div></div>`);
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-size-guide]")) { e.preventDefault(); sizeGuide(); }
  const u = e.target.closest("[data-unit]");
  if (u) { u.parentNode.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === u)); u.closest("div").parentNode.querySelector("#chart,.chart").innerHTML = sizeTable(u.dataset.unit); }
  const pv = e.target.closest("[data-preview]");
  if (pv) { e.preventDefault(); modal(`<p class="kicker">Design preview</p><h2>${esc(pv.dataset.preview)}</h2><p class="lead">In the finished site this opens your existing Wix booking or chat, so customers can book straight away.</p><p style="margin-top:28px"><button class="btn" data-close>Close</button></p>`); }
});
document.addEventListener("submit", e => {
  if (e.target.matches("[data-news]")) { e.preventDefault(); e.target.outerHTML = `<p class="lead" style="margin:0 auto;display:flex;gap:10px;justify-content:center;align-items:center">${I("check")}Thank you! In the live site your 10% welcome code is emailed straight away.</p>`; }
});

/* ---------- small enhancements ---------- */
function enhance(root = document) {
  root.querySelectorAll("[data-i]").forEach(el => { if (el.classList.contains("ic")) { el.outerHTML = I(el.dataset.i); return; } el.insertAdjacentHTML("afterbegin", I(el.dataset.i)); el.removeAttribute("data-i"); });
  root.querySelectorAll("[data-ie]").forEach(el => { el.insertAdjacentHTML("beforeend", I(el.dataset.ie)); el.removeAttribute("data-ie"); });
  root.querySelectorAll("a.link:not(.no-arrow), a.btn[data-arrow]").forEach(a => { if (!a.querySelector(".i")) a.insertAdjacentHTML("beforeend", I("arrow")); });
}
enhance();

// smooth accordions
document.addEventListener("click", e => {
  const s = e.target.closest("summary"); if (!s || reduce) return;
  const d = s.parentNode, inner = d.querySelector(".in"); if (!inner) return;
  e.preventDefault();
  if (d.open) {
    const a = inner.animate([{ height: inner.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 380, easing: "cubic-bezier(.22,.61,.24,1)" });
    d.classList.add("closing"); a.onfinish = () => { d.open = false; d.classList.remove("closing"); };
  } else {
    d.open = true; const h = inner.offsetHeight;
    inner.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.16,1,.3,1)" });
  }
});

// rotating announcement bar
const nd = [...document.querySelectorAll(".note div")];
if (nd.length > 1 && !reduce) {
  let ni = 0;
  setInterval(() => {
    const cur = nd[ni]; ni = (ni + 1) % nd.length; const nx = nd[ni];
    cur.classList.remove("on"); cur.classList.add("out");
    nx.classList.remove("out"); nx.classList.add("on");
    setTimeout(() => cur.classList.remove("out"), 900);
  }, 4200);
}

// header state, back to top, header height for sticky bars
const hdr = $("hdr"), top = $("totop"), ring = top.querySelector("circle");
const setH = () => document.documentElement.style.setProperty("--hh", hdr.offsetHeight + "px");
setH(); addEventListener("resize", setH);
let tick = false;
addEventListener("scroll", () => {
  if (tick) return; tick = true;
  requestAnimationFrame(() => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    hdr.classList.toggle("scrolled", y > 30);
    top.classList.toggle("on", y > 900);
    ring.style.strokeDashoffset = 150.8 * (1 - Math.min(1, y / Math.max(1, max)));
    tick = false;
  });
}, { passive: true });
top.onclick = () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });

// scroll reveals: content glides in as it enters the screen
const RV = ".head2, .card, .step, .val, .stats>div, .promise>div, .quote>.wrap>*, .split .copy>*, .two>div>:not(.steps):not(.incl):not(.cols3), .two>.ctas, .incl>div, .pricebox, .prose>p, main .narrow>details, main .narrow>.kicker, main .narrow>h2, .news>*, .ig a, .marquee, .grid~p, .shophead~.band .found";
const RVI = ".cat, .split .pics>a, .split .pics figure>a";
if (!reduce && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => {
    let n = 0;
    es.filter(x => x.isIntersecting).forEach(x => {
      x.target.style.setProperty("--d", Math.min(n++, 7) * 0.08 + "s");
      x.target.classList.add("in"); io.unobserve(x.target);
    });
  }, { rootMargin: "0px 0px -40px 0px", threshold: 0.01 });
  const scan = () => {
    document.querySelectorAll(RV).forEach(el => { if (!el.classList.contains("rv") && !el.closest(".drawer,.modal,.buy,.hero")) { el.classList.add("rv"); io.observe(el); } });
    document.querySelectorAll(RVI).forEach(el => { if (!el.classList.contains("rvi")) { el.classList.add("rvi"); io.observe(el); } });
  };
  scan();
  let q = 0; new MutationObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(() => { scan(); enhance(document.querySelector("main") || document); }); }).observe(document.body, { childList: true, subtree: true });
} else {
  new MutationObserver(() => enhance(document.querySelector("main") || document)).observe(document.body, { childList: true, subtree: true });
}

// count-up figures
const cu = document.querySelectorAll("[data-count]");
if (cu.length) {
  const run = el => { const end = +el.dataset.count, t0 = performance.now(), d = 1400; const f = t => { const k = Math.min(1, (t - t0) / d); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; reduce ? el.textContent = end : requestAnimationFrame(f); };
  const co = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { run(x.target); co.unobserve(x.target); } }), { threshold: .5 });
  cu.forEach(el => co.observe(el));
}

count(); favCount();
window.AA = { C, img, esc, gbp, bySlug, card, add, defaultSize, CATS, catOf, EIP, sizeTable, sizeGuide, modal, I, isFav, toggleFav, reduce };
})();
