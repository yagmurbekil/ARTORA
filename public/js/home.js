const T = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";
const img = (path, file) => `${T}${path}/${file}/960px-${file}`;
const IMG = {
  sun: img("9/9d", "Vincent_van_Gogh_-_Sunflowers_-_VGM_F458.jpg"),
  scream: img("c/c5", "Edvard_Munch%2C_1893%2C_The_Scream%2C_oil%2C_tempera_and_pastel_on_cardboard%2C_91_x_73_cm%2C_National_Gallery_of_Norway.jpg"),
  kiss: img("f/f3", "Gustav_Klimt_016.jpg"),
  starry: img("e/ea", "Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg"),
  comp7: img("b/b4", "Vassily_Kandinsky%2C_1913_-_Composition_7.jpg"),
  mond: img("a/a4", "Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg"),
  wave: img("a/a5", "Tsunami_by_hokusai_19th_century.jpg"),
  lilies: img("a/aa", "Claude_Monet_-_Water_Lilies_-_1906%2C_Ryerson.jpg"),
  dream: img("c/c6", "Henri_Rousseau_-_Il_sogno.jpg"),
  jatte: img("b/b7", "Georges_Seurat_-_A_Sunday_on_La_Grande_Jatte_--_1884_-_Google_Art_Project.jpg"),
  schiele: img("b/b8", "Egon_Schiele_-_Self-Portrait_with_Physalis_-_Google_Art_Project.jpg"),
  grb: "https://upload.wikimedia.org/wikipedia/commons/d/de/Kandinsky_-_Gelb-Rot-Blau%2C_1925.jpg"
};
const pad = n => String(n).padStart(2, "0");
function framed(src, alt, cls = "") {
  const f = document.createElement("figure");
  f.className = "frame " + cls;
  const im = new Image(); im.src = src; im.alt = alt; im.loading = "lazy";
  f.appendChild(im);
  return f;
}

const easelWorks = [
  { t: "Ayçiçekleri", a: "Vincent van Gogh", y: 1889, c: "Yağlı boya", p: "₺1.250", src: IMG.sun, r: .763 },
  { t: "Çığlık", a: "Edvard Munch", y: 1893, c: "Pastel, tempera", p: "₺1.900", src: IMG.scream, r: .806 },
  { t: "Öpücük", a: "Gustav Klimt", y: 1908, c: "Yağlı boya, varak", p: "₺2.400", src: IMG.kiss, r: 1 },
  { t: "Yıldızlı Gece", a: "Vincent van Gogh", y: 1889, c: "Yağlı boya", p: "₺2.100", src: IMG.starry, r: 1.263 },
  { t: "Kompozisyon VII", a: "Wassily Kandinsky", y: 1913, c: "Yağlı boya", p: "₺1.750", src: IMG.comp7, r: 1.522 },
  { t: "Kırmızı, Mavi ve Sarı", a: "Piet Mondrian", y: 1930, c: "Yağlı boya", p: "₺980", src: IMG.mond, r: .986 }
];
const stage = document.getElementById("stage");
const LEDGE = 66 + 530 * (460 / 520);
const FW = 16;
let current = 0;
const ticks = document.getElementById("ticks");
const frames = easelWorks.map((w, i) => {
  const el = document.createElement("button");
  el.className = "work frame";
  el.setAttribute("aria-label", `${w.t} eserini şövaleye al`);
  const W = (w.r >= 1 ? 360 : Math.round(340 * w.r)) + FW * 2;
  const H = (w.r >= 1 ? Math.round(360 / w.r) : 340) + FW * 2;
  el.style.cssText = `width:${W}px;height:${H}px;margin-left:${-W / 2}px;top:${LEDGE - H}px`;
  el.dataset.h = H;
  const im = new Image(); im.src = w.src; im.alt = ""; el.appendChild(im);
  el.addEventListener("click", () => go(i));
  stage.appendChild(el);
  const t = document.createElement("button");
  t.type = "button"; t.setAttribute("aria-label", `${i + 1}. eser`); t.onclick = () => go(i);
  ticks.appendChild(t);
  return el;
});
function go(i) { current = (i + easelWorks.length) % easelWorks.length; layout(); }
function layout() {
  const n = easelWorks.length;
  const step = Math.min(260, stage.clientWidth / 3.8);
  frames.forEach((el, i) => {
    let o = i - current;
    if (o > n / 2) o -= n;
    if (o < -n / 2) o += n;
    const a = Math.abs(o);
    el.style.transform = o === 0 ? "none" : `translateX(${o * step}px) translateY(${a * 24}px) translateZ(${-a * 340}px) rotateY(${o > 0 ? -38 : 38}deg)`;
    el.style.zIndex = o === 0 ? 30 : 15 - a;
    el.style.opacity = a > 2 ? 0 : a === 2 ? .55 : 1;
    el.style.filter = o === 0 ? "none" : `brightness(${a === 1 ? .7 : .45})`;
    el.style.pointerEvents = a > 2 ? "none" : "auto";
    el.tabIndex = a > 1 ? -1 : 0;
  });
  const w = easelWorks[current];
  document.getElementById("clamp").style.top = (LEDGE - frames[current].dataset.h - 22) + "px";
  document.getElementById("l-no").textContent = `${pad(current + 1)} / ${pad(n)}`;
  document.getElementById("l-cat").textContent = w.c;
  document.getElementById("l-title").textContent = w.t;
  document.getElementById("l-meta").textContent = `${w.a}, ${w.y}`;
  document.getElementById("l-price").textContent = w.p;
  [...ticks.children].forEach((t, i) => t.classList.toggle("on", i === current));
}
document.getElementById("prev").onclick = () => go(current - 1);
document.getElementById("next").onclick = () => go(current + 1);
document.addEventListener("keydown", e => {
  if (e.target.closest("input")) return;
  if (e.key === "ArrowLeft") go(current - 1);
  if (e.key === "ArrowRight") go(current + 1);
});
window.addEventListener("resize", layout);
layout();

const ribbonEl = document.getElementById("ribbon");
ribbonEl.innerHTML = ribbonEl.innerHTML.repeat(4);

const daily = { t: "Rüya", a: "Henri Rousseau", y: 1910, p: "₺1.800", src: IMG.dream };
document.getElementById("daily-img").src = daily.src;
const cv = document.getElementById("scratch-canvas"), box = document.getElementById("scratch"), info = document.getElementById("reveal-info");
const ctx = cv.getContext("2d");
function cover() {
  const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1;
  cv.width = r.width * d; cv.height = r.height * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  const g = ctx.createLinearGradient(0, 0, r.width, r.height);
  [["#f6e3a1", 0], ["#b98a32", .2], ["#f2d98e", .38], ["#8f6620", .56], ["#d8b35d", .74], ["#7d5719", .9], ["#e9cd84", 1]].forEach(([c, s]) => g.addColorStop(s, c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
  for (let i = 0; i < 2200; i++) { ctx.fillStyle = `rgba(${Math.random() > .5 ? "255,240,200" : "70,45,10"},${Math.random() * .25})`; ctx.fillRect(Math.random() * r.width, Math.random() * r.height, 1.4, 1.4); }
  ctx.fillStyle = "rgba(70,12,24,.85)"; ctx.textAlign = "center";
  ctx.font = "600 34px 'Cormorant Garamond', serif"; ctx.fillText("Günün Eseri", r.width / 2, r.height / 2 - 6);
  ctx.font = "700 11px Manrope, sans-serif"; ctx.fillText("K A Z I   V E   K E Ş F E T", r.width / 2, r.height / 2 + 22);
  box.classList.remove("done");
  info.innerHTML = '<span class="hidden-hint">Örtünün altında ne var?</span>';
}
let scratching = false, strokes = 0;
function scratchAt(e) {
  const r = cv.getBoundingClientRect();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 24, 0, Math.PI * 2); ctx.fill();
  if (++strokes % 12 === 0) check();
}
function check() {
  const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
  let clear = 0, total = 0;
  for (let i = 3; i < data.length; i += 4 * 40) { total++; if (data[i] === 0) clear++; }
  if (clear / total > .45 && !box.classList.contains("done")) reveal();
}
function reveal() {
  box.classList.add("done");
  info.innerHTML = "";
  const h = document.createElement("h3"); h.textContent = `${daily.t} — ${daily.p}`;
  const p = document.createElement("p"); p.textContent = `${daily.a}, ${daily.y}`;
  const again = document.createElement("button"); again.className = "again"; again.type = "button"; again.textContent = "Yeniden ört";
  again.onclick = cover;
  info.append(h, p, again);
}
cv.addEventListener("pointerdown", e => { scratching = true; cv.setPointerCapture(e.pointerId); scratchAt(e); });
cv.addEventListener("pointermove", e => { if (scratching) scratchAt(e); });
cv.addEventListener("pointerup", () => { scratching = false; check(); });
document.fonts.ready.then(cover);

const floatWorks = [
  { t: "Büyük Dalga", a: "Hokusai", src: IMG.wave, cls: "w", sk: -10, dy: "0px" },
  { t: "Öpücük", a: "Klimt", src: IMG.kiss, cls: "t", sk: 10, dy: "20px" },
  { t: "Yıldızlı Gece", a: "Van Gogh", src: IMG.starry, cls: "", sk: 10, dy: "30px" },
  { t: "Nilüferler", a: "Monet", src: IMG.lilies, cls: "", sk: -10, dy: "10px" },
  { t: "Grande Jatte'da Pazar", a: "Seurat", src: IMG.jatte, cls: "w", sk: 10, dy: "40px" },
  { t: "Kompozisyon VII", a: "Kandinsky", src: IMG.comp7, cls: "", sk: -10, dy: "20px" },
  { t: "Çığlık", a: "Munch", src: IMG.scream, cls: "", sk: -10, dy: "0px" },
  { t: "Fizalisli Otoportre", a: "Schiele", src: IMG.schiele, cls: "w", sk: 10, dy: "30px" }
];
const fl = document.getElementById("float");
floatWorks.forEach(w => {
  const f = document.createElement("figure");
  f.className = "panel " + w.cls;
  f.style.cssText = `--sk:${w.sk}deg;--dy:${w.dy}`;
  const im = new Image(); im.src = w.src; im.alt = `${w.t}, ${w.a}`; im.loading = "lazy";
  const c = document.createElement("figcaption"); c.innerHTML = "<b></b><span></span>";
  c.querySelector("b").textContent = w.t; c.querySelector("span").textContent = w.a;
  f.append(im, c); fl.appendChild(f);
});

const paints = [
  { id: "red",    name: "Kadmiyum kırmızısı", word: "kırmızı", phon: "[ kır·mı·zı ] sıf.", hint: "Kırmızı ve turuncu tonlar", def: "Tutkunun, öfkenin ve sıcaklığın rengi; tuvalde bakışı ilk yakalayan pigment.", c: "#c4301c", ang: -90 },
  { id: "yellow", name: "Kadmiyum sarısı",    word: "sarı",    phon: "[ sa·rı ] sıf.",       hint: "Sarı ve altın ışık",        def: "Güneşin ve varak altının rengi; resme ışık ve sevinç katar.", c: "#f2b705", ang: -36 },
  { id: "green",  name: "Viridian",           word: "yeşil",   phon: "[ ye·şil ] sıf.",      hint: "Bahçe, doğa, yeşil",        def: "Bahçelerin, suyun ve yaprağın rengi; dinginlik ve büyüme duygusu verir.", c: "#0f6e57", ang: 18 },
  { id: "blue",   name: "Prusya mavisi",      word: "mavi",    phon: "[ ma·vi ] sıf.",       hint: "Gece, deniz, derin mavi",   def: "Gecenin ve denizin derinliği; resme mesafe ve sessizlik getirir.", c: "#1f3550", ang: 72 },
  { id: "white",  name: "Titanyum beyazı",    word: "beyaz",   phon: "[ be·yaz ] sıf.",      hint: "Açık, sade kompozisyonlar", def: "Boşluğun ve ışığın rengi; sade kompozisyonların nefes alanı.", c: "#f1ede8", ang: 126 },
  { id: "black",  name: "Fildişi siyahı",     word: "siyah",   phon: "[ si·yah ] sıf.",      hint: "Karanlık ve dramatik",      def: "Gölgenin ve dramın rengi; ışığı en güçlü gösteren karşıtlık.", c: "#1b1617", ang: 226 }
];
const hangWorks = [
  { t: "Yıldızlı Gece", a: "Van Gogh", src: IMG.starry, tags: ["blue", "black"], cls: "w2 h2" },
  { t: "Ayçiçekleri", a: "Van Gogh", src: IMG.sun, tags: ["yellow"], cls: "h2" },
  { t: "Fizalisli Otoportre", a: "Schiele", src: IMG.schiele, tags: ["white", "red"], cls: "oval h2" },
  { t: "Büyük Dalga", a: "Hokusai", src: IMG.wave, tags: ["blue", "white"], cls: "" },
  { t: "Çığlık", a: "Munch", src: IMG.scream, tags: ["red", "black"], cls: "h3" },
  { t: "Nilüferler", a: "Monet", src: IMG.lilies, tags: ["green", "blue"], cls: "oval h2" },
  { t: "Grande Jatte'da Pazar", a: "Seurat", src: IMG.jatte, tags: ["green"], cls: "w2 h2" },
  { t: "Öpücük", a: "Klimt", src: IMG.kiss, tags: ["yellow"], cls: "h2" },
  { t: "Rüya", a: "Rousseau", src: IMG.dream, tags: ["green", "black"], cls: "w2 h2" },
  { t: "Kırmızı, Mavi ve Sarı", a: "Mondrian", src: IMG.mond, tags: ["white", "red"], cls: "h2" },
  { t: "Kompozisyon VII", a: "Kandinsky", src: IMG.comp7, tags: ["red", "blue"], cls: "w2 h2" },
  { t: "Sarı-Kırmızı-Mavi", a: "Kandinsky", src: IMG.grb, tags: ["yellow", "red"], cls: "h2" }
];
const palette = document.getElementById("palette"), legend = document.getElementById("legend"), hang = document.getElementById("hang");
let rot = 0, selected = null, moved = false;
paints.forEach((p, i) => {
  p.count = hangWorks.filter(w => w.tags.includes(p.id)).length;
  const rad = p.ang * Math.PI / 180, R = 36;
  const b = document.createElement("button");
  b.className = "paint";
  b.style.cssText = `left:${50 + R * Math.cos(rad)}%;top:${50 + R * Math.sin(rad)}%;--c:${p.c}`;
  b.setAttribute("aria-label", `${i + 1}. ${p.name}: ${p.hint}, ${p.count} eser`);
  b.title = `${p.name} — ${p.hint}`;
  b.innerHTML = `<span class="chip">${i + 1}</span>`;
  b.addEventListener("click", () => { if (!moved) choose(p); });
  palette.appendChild(b); p.el = b;
  const li = document.createElement("li");
  li.innerHTML = `<button type="button"><span class="n">${["I","II","III","IV","V","VI"][i]}</span><span class="sw"></span><span class="t"><b></b><small></small></span><span class="count num"></span></button>`;
  li.querySelector(".sw").style.setProperty("--c", p.c);
  li.querySelector("b").textContent = p.name;
  li.querySelector("small").textContent = p.hint;
  li.querySelector(".count").textContent = p.count + " eser";
  li.querySelector("button").onclick = () => choose(p);
  legend.appendChild(li); p.li = li;
});
hangWorks.forEach(w => {
  const f = framed(w.src, `${w.t}, ${w.a}`, w.cls);
  f.dataset.tags = w.tags.join(" ");
  const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = `${w.t} · ${w.a}`;
  f.appendChild(tag);
  hang.appendChild(f);
});
function pack() {
  hang.querySelectorAll(".slot").forEach(x => x.remove());
  const cols = matchMedia("(max-width: 760px)").matches ? 2 : 4;
  const grid = [];
  const free = (r, c, w, h) => { if (c + w > cols) return false; for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (grid[y]?.[x]) return false; return true; };
  const take = (r, c, w, h) => { for (let y = r; y < r + h; y++) { grid[y] = grid[y] || []; for (let x = c; x < c + w; x++) grid[y][x] = 1; } };
  const place = (el, w, h) => {
    for (let r = 0; ; r++) for (let c = 0; c < cols; c++) if (free(r, c, w, h)) {
      take(r, c, w, h); el.style.gridRow = `${r + 1} / span ${h}`; el.style.gridColumn = `${c + 1} / span ${w}`; return;
    }
  };
  place(document.getElementById("definition"), 2, 2);
  const items = [...hang.querySelectorAll(".frame")].sort((a, b) => (a.style.order || 0) - (b.style.order || 0));
  items.forEach(f => {
    const w = cols > 2 && f.classList.contains("w2") ? 2 : 1;
    const h = f.classList.contains("h3") ? 3 : f.classList.contains("h2") ? 2 : 1;
    place(f, w, h);
  });
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < cols; c++) {
    if (grid[r]?.[c]) continue;
    const w = c + 1 < cols && !grid[r]?.[c + 1] ? 2 : 1;
    take(r, c, w, 1);
    const a = document.createElement("a"); a.href = "/account/artworks/add"; a.className = "slot";
    a.style.gridRow = `${r + 1}`; a.style.gridColumn = `${c + 1} / span ${w}`;
    a.innerHTML = '<em>Bu duvarda yerin var</em><span class="label">Eserini as →</span>';
    hang.appendChild(a);
  }
}
pack();
let packT; addEventListener("resize", () => { clearTimeout(packT); packT = setTimeout(pack, 200); });
const norm = a => ((a % 360) + 540) % 360 - 180;
function setRot(r) { rot = r; palette.style.setProperty("--rot", r + "deg"); }
function choose(p) { setRot(rot + norm(-90 - p.ang - rot)); apply(p); }
function nearest() { return paints.reduce((best, p) => Math.abs(norm(p.ang + rot + 90)) < Math.abs(norm(best.ang + rot + 90)) ? p : best); }
function step(dir) { const i = selected ? paints.indexOf(selected) : (dir > 0 ? -1 : 0); choose(paints[(i + dir + paints.length) % paints.length]); }
document.getElementById("rot-l").onclick = () => step(-1);
document.getElementById("rot-r").onclick = () => step(1);
let dragging = false, a0 = 0, r0 = 0;
const angleOf = e => { const b = palette.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
palette.addEventListener("pointerdown", e => { dragging = true; moved = false; a0 = angleOf(e); r0 = rot; });
window.addEventListener("pointermove", e => {
  if (!dragging) return;
  const d = norm(angleOf(e) - a0);
  if (!moved && Math.abs(d) > 4) { moved = true; palette.classList.add("dragging"); }
  if (moved) { setRot(r0 + d); document.getElementById("pointer-name").textContent = nearest().name; }
});
window.addEventListener("pointerup", () => {
  if (!dragging) return;
  dragging = false; palette.classList.remove("dragging");
  if (moved) choose(nearest());
  setTimeout(() => moved = false, 0);
});
function apply(p) {
  selected = p;
  paints.forEach(x => { x.el.classList.toggle("on", x === p); x.li.classList.toggle("on", x === p); });
  document.getElementById("pointer-name").textContent = p ? p.name : "Tüm renkler";
  let shown = 0;
  hang.querySelectorAll(".frame").forEach(f => {
    const ok = !p || f.dataset.tags.split(" ").includes(p.id);
    f.classList.toggle("dim", !ok); f.classList.toggle("lit", !!p && ok);
    f.style.order = ok ? 0 : 1;
    if (ok) { shown++; f.style.animation = "none"; f.offsetHeight; f.style.animation = ""; }
  });
  pack();
  document.getElementById("def-word").textContent = p ? p.word : "renk";
  document.getElementById("def-phon").textContent = p ? p.phon : "[ ren·k ] ad.";
  document.getElementById("def-text").textContent = p ? p.def : "Işığın göze ulaşan hâli; bir eseri ilk bakışta tanımlayan duygu. Bir boya seç, bu duvar o renge göre yeniden asılsın.";
  document.getElementById("def-count").textContent = p ? `${shown} eser öne çıktı` : `${shown} eser duvarda`;
  document.getElementById("show-all").hidden = !p;
}
document.getElementById("show-all").onclick = () => apply(null);

document.getElementById("portrait")?.setAttribute("href", IMG.schiele);
