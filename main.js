// Where the app is downloaded from. Empty: the page says it opens soon.
const DOWNLOAD = "https://github.com/vaakian/muro-site/releases/download/v0.3.1/Muro-0.3.1-macos-universal.dmg";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const phone = matchMedia("(max-width: 640px)");
const chinese = () => root.lang.startsWith("zh");

if (DOWNLOAD) {
  $$(".download").forEach((a) => { a.href = DOWNLOAD; a.hidden = false; });
  $(".soon").hidden = true;
  $(".needs").hidden = false;
}

/* The wall */

const { items: all, layouts, element } = window.MuroWall;
const BASE = 320; // an item's width before it is scaled
const room = $(".room"), stage = $(".stage"), wall = $(".wall"), hello = $(".hello"), arrange = $(".arrange");

const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, t) => a + (b - a) * t;
const outQuart = (t) => 1 - (1 - t) ** 4;
const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const blend = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), r: mix(a.r, b.r, t) });

let list = [], els = [], moved = [];
const scrollHint = $(".scroll");
let around = [], from = [], to = [];
let layout = "masonry", arrangedAt = -1e9, introAt = Infinity, progress = 0;
let frame = 0, top_ = 1;

function build() {
  $$("video", wall).forEach((video) => seen.unobserve(video));
  wall.replaceChildren();
  list = all.filter((it) => !phone.matches || it.phone);
  els = list.map((it) => {
    let media;
    if (it.moving) {
      media = document.createElement("video");
      Object.assign(media, { muted: true, loop: true, playsInline: true, preload: "none", poster: `media/${it.id}.webp`, src: `media/${it.id}.mp4` });
    } else {
      media = new Image();
      media.src = `media/${it.id}.webp`;
      media.alt = "";
    }
    media.draggable = false;
    const el = element(it, media);
    wall.append(el);
    return el;
  });
  moved = list.map(() => ({ x: 0, y: 0 }));
  $$("video", wall).forEach((v) => seen.observe(v));
}

// Where the arranged wall goes: between its title and its buttons.
function place(name) {
  const W = room.clientWidth, H = room.clientHeight;
  const head = $("h2", arrange).getBoundingClientRect(), foot = $(".layouts", arrange).getBoundingClientRect(), r = room.getBoundingClientRect();
  const y0 = head.bottom - r.top + Math.max(14, H * 0.03), y1 = foot.top - r.top - Math.max(14, H * 0.03);
  const side = Math.max(16, W * 0.04);
  return layouts[name](list, W - 2 * side, y1 - y0).map((b) => ({ ...b, y: b.y + (y0 + y1) / 2 - H / 2 }));
}

// A few prints frame the headline. The rest join them on scroll.
function heroLayout(W, H) {
  const narrow = W < 760 || W <= H;
  const prints = narrow ? {
    sail: [-.38, -.39, .42, -9], ridges: [.01, -.415, .33, 6],
    jellyfish: [.39, -.36, .29, 10], bougainvillea: [-.48, .37, .26, -8],
    camper: [-.13, .39, .37, 7], fish: [.32, .36, .45, -7],
  } : {
    sail: [-.309, -.329, .175, -9], bubbles: [-.503, -.25, .123, 7],
    yellow: [-.356, -.025, .148, 7], bougainvillea: [-.51, .21, .137, -7],
    ridges: [-.303, .32, .205, -6], fish: [.309, -.335, .192, 8],
    strawberries: [.494, -.24, .128, -9], jellyfish: [.367, -.004, .126, -7],
    cloud: [.51, .175, .146, 9], camper: [.302, .326, .176, 7],
  };
  const unit = narrow ? Math.min(W, H * .62) : Math.min(W, H * 1.8);
  return list.map((it, i) => {
    if (!prints[it.id]) return { x: (i % 2 ? 1 : -1) * W * .46, y: ((i % 5) - 2) * H * .18, w: 0, r: 0 };
    const [x, y, w, r] = prints[it.id];
    return { x: x * W, y: y * H + (narrow && y < 0 ? 34 : 0), w: w * unit, r };
  });
}

function measure() {
  const W = room.clientWidth, H = room.clientHeight;
  around = heroLayout(W, H);
  from = to = place(layout);
  wake();
}

const scrolled = () => {
  const p = clamp((scrollY - stage.offsetTop + parseFloat(getComputedStyle(room).top)) / (innerHeight * 0.85));
  return still.matches ? Math.round(p) : p;
};

// Where each item is in the layout it is going to.
function arranged(i, now) {
  if (still.matches) return to[i];
  const t = clamp((now - arrangedAt - i * 11) / 850);
  return blend(from[i], to[i], outQuart(t));
}

function draw(now) {
  const target = scrolled();
  progress = still.matches || Math.abs(target - progress) < 0.0005 ? target : mix(progress, target, 0.16);
  const n = list.length, intro = still.matches ? 1e9 : now - introAt;
  els.forEach((el, i) => {
    const k = i / (n - 1);
    const b0 = blend({ ...around[i], x: around[i].x * 1.28, r: around[i].r * 2 }, around[i], outQuart(clamp((intro - k * 150) / 900)));
    const b = blend(b0, arranged(i, now), inOut(clamp(progress * 1.45 - ((i * 7) % n) / n * 0.45)));
    const s = b.w / BASE;
    el.style.transform = `translate3d(${b.x + moved[i].x}px, ${b.y + moved[i].y}px, 0) translate(-50%, -50%) rotate(${b.r}deg) scale(${s})`;
    el.style.opacity = clamp((intro - k * 150) / 350) * (around[i].w ? 1 : clamp(progress * 3));
  });
  const words = still.matches ? 1 : clamp(intro / 400);
  hello.style.opacity = words * clamp(1 - progress * 3.2);
  hello.style.transform = `translateY(${(1 - outQuart(words)) * 14 - progress * 60}px)`;
  scrollHint.style.opacity = hello.style.opacity;
  scrollHint.inert = progress > 0.3;
  hello.inert = progress > 0.3;
  arrange.style.opacity = clamp((progress - 0.72) / 0.28);
  arrange.inert = progress < 0.75;

  const busy = progress !== target || (intro > -1e9 && intro < 2000) || now - arrangedAt < 1300;
  frame = busy ? requestAnimationFrame(draw) : 0;
}
const wake = () => { frame ||= requestAnimationFrame(draw); };

function choose(name) {
  const now = performance.now();
  from = list.map((_, i) => {
    const b = arranged(i, now);
    return { ...b, x: b.x + moved[i].x, y: b.y + moved[i].y };
  });
  moved.forEach((m) => { m.x = m.y = 0; });
  layout = name;
  to = place(name);
  arrangedAt = now;
  $$(".layouts button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.layout === name)));
  wake();
}
$(".layouts").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) choose(b.dataset.layout);
});

// With a mouse, pictures can be dragged, as on the real wall.
wall.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".item");
  if (!el || e.pointerType !== "mouse" || e.button) return;
  e.preventDefault();
  const m = moved[els.indexOf(el)], x = e.clientX - m.x, y = e.clientY - m.y;
  el.setPointerCapture(e.pointerId);
  el.style.zIndex = ++top_;
  el.classList.add("held");
  const move = (e) => { m.x = e.clientX - x; m.y = e.clientY - y; wake(); };
  el.addEventListener("pointermove", move);
  el.addEventListener("lostpointercapture", () => { el.removeEventListener("pointermove", move); el.classList.remove("held"); }, { once: true });
});

// Videos play only while they can be seen.
const seen = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
  if (isIntersecting && !still.matches) v.play().catch(() => {});
  else v.pause();
}));

/* The film */

const film = $(".film video"), play = $(".play"), sound = $(".sound");
let held = still.matches; // paused by the visitor, or by their settings

function label() {
  const zh = chinese();
  play.textContent = film.paused ? (zh ? "播放" : "Play") : (zh ? "暂停" : "Pause");
  sound.textContent = film.muted ? (zh ? "打开声音" : "Turn sound on") : (zh ? "关闭声音" : "Turn sound off");
}
function load() {
  const name = `media/film-${chinese() ? "zh" : "en"}`;
  film.poster = `${name}.webp`;
  film.src = `${name}${matchMedia("(max-width: 640px), (max-height: 520px)").matches ? "-720" : ""}.mp4`;
  film.setAttribute("aria-label", chinese() ? "Muro 介绍影片" : "A film about Muro");
}
const toggle = () => { held = !film.paused; film.paused ? film.play().catch(() => {}) : film.pause(); };
play.addEventListener("click", toggle);
film.addEventListener("click", toggle);
sound.addEventListener("click", () => {
  film.muted = !film.muted;
  if (!film.muted) { film.currentTime = 0; held = false; film.play().catch(() => {}); }
});
["play", "pause", "volumechange"].forEach((n) => film.addEventListener(n, label));
const watching = new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !held) film.play().catch(() => {});
  else if (!e.isIntersecting) film.pause();
}, { threshold: 0.35 });

$$('.watch, nav a[href="#film"]').forEach((link) => link.addEventListener("click", (e) => {
  e.preventDefault();
  held = false;
  film.currentTime = 0;
  film.scrollIntoView({ block: "center", behavior: still.matches ? "auto" : "smooth" });
  film.play().catch(() => {});
}));

/* The language */

function speak() {
  const zh = chinese();
  document.title = zh ? "Muro，一面会动的墙" : "Muro, a living wall for your photos and videos";
  $(".layouts").setAttribute("aria-label", zh ? "排版" : "Layouts");
  label();
}
$(".language").addEventListener("click", () => {
  root.lang = chinese() ? "en" : "zh-Hans";
  try { localStorage.setItem("lang", root.lang); } catch {}
  const at = film.currentTime, playing = !film.paused;
  load();
  film.currentTime = at;
  if (playing) film.play().catch(() => {});
  speak();
  measure();
});

/* Begin */

build();
measure();
load();
speak();
watching.observe(film);
addEventListener("scroll", wake, { passive: true });
phone.addEventListener("change", () => { build(); measure(); });
let width = 0;
new ResizeObserver(() => {
  // A phone's address bar coming and going is no reason to move the wall.
  if (room.clientWidth !== width || matchMedia("(hover: hover)").matches) { width = room.clientWidth; measure(); }
}).observe(room);

const start = () => {
  progress = scrolled();
  introAt = progress > 0.05 ? -1e8 : performance.now();
  wake();
};
start();
document.fonts.ready.then(measure);
