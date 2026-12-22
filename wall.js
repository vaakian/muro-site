// The wall's pictures and layouts, shared by the page and the film.
// The layouts follow Sources/MuroKit/Arrange.swift, fitted to the room given.
(() => {
  // id, width / height of the picture, moving, frame, hue (none: a gray), on phones
  const items = [
    ["fish", 16 / 9, 1, "rounded", 202, 1],
    ["yellow", 1.5, 0, "polaroid", 47, 1],
    ["bougainvillea", 9 / 16, 1, "rounded", 300, 1],
    ["staircase", 1, 0, "circle", null, 1],
    ["sail", 16 / 9, 1, "rounded", 13, 1],
    ["ridges", 16 / 9, 0, "rounded", 218, 1],
    ["strawberries", 1, 0, "rounded", 347, 1],
    ["calla", 2 / 3, 0, "polaroid", null, 0],
    ["turtle", 16 / 9, 1, "rounded", 74, 1],
    ["tower", 2 / 3, 0, "rounded", 206, 0],
    ["deer", 1.5, 0, "rounded", 35, 1],
    ["bubbles", 9 / 16, 1, "rounded", 194, 0],
    ["jetty", 1.5, 0, "rounded", 286, 1],
    ["jellyfish", 0.8, 0, "rounded", 215, 1],
    ["cove", 16 / 9, 1, "rounded", 91, 0],
    ["aurora", 0.75, 0, "rounded", 140, 1],
    ["camper", 16 / 9, 0, "polaroid", 198, 1],
    ["rotunda", 2 / 3, 0, "rounded", null, 1],
    ["sunflowers", 16 / 9, 1, "rounded", 70, 0],
    ["cloud", 4 / 3, 0, "rounded", 306, 1],
    ["pool", 9 / 16, 1, "rounded", 222, 0],
    ["dewdrop", 0.8, 0, "rounded", 135, 1],
    ["bricks", 0.8, 0, "rounded", 4, 0],
    ["facade", 1.5, 0, "rounded", null, 0],
  ].map(([id, picture, moving, frame, hue, phone]) => ({
    id, picture, moving, frame, hue, phone,
    // Width / height with the frame: a polaroid's margins and its strip.
    aspect: frame === "polaroid" ? 1 / (0.9 / picture + 0.22) : picture,
  }));

  // Around the words, in parts of the room from its middle: x, y, width, turn.
  const around = {
    wide: {
      bubbles: [-0.468, -0.27, 0.088, -3], sail: [-0.345, -0.385, 0.15, 2], jellyfish: [-0.212, -0.325, 0.092, -4],
      ridges: [-0.085, -0.41, 0.15, 1.5], staircase: [0.042, -0.36, 0.082, 0], fish: [0.17, -0.4, 0.158, -2],
      calla: [0.29, -0.3, 0.084, 4], turtle: [0.41, -0.4, 0.15, -1.5], strawberries: [0.482, -0.18, 0.1, 3],
      yellow: [-0.352, -0.085, 0.138, -4], aurora: [-0.472, 0.075, 0.09, 3], tower: [0.366, -0.03, 0.082, -3],
      cloud: [0.468, 0.075, 0.118, -2], deer: [-0.355, 0.17, 0.132, 2], jetty: [0.378, 0.225, 0.125, 3],
      bougainvillea: [-0.468, 0.37, 0.088, -2], cove: [-0.345, 0.405, 0.15, -2], dewdrop: [-0.216, 0.35, 0.09, 4],
      camper: [-0.09, 0.4, 0.14, -2.5], rotunda: [0.036, 0.36, 0.076, 2], sunflowers: [0.162, 0.41, 0.15, -1.5],
      pool: [0.283, 0.37, 0.08, 3], bricks: [0.378, 0.455, 0.08, -3], facade: [0.478, 0.34, 0.13, 2],
    },
    tall: {
      sail: [-0.36, -0.44, 0.36, -3], strawberries: [-0.02, -0.41, 0.24, 3], turtle: [0.34, -0.445, 0.38, 2],
      jellyfish: [-0.42, -0.29, 0.22, 4], fish: [-0.09, -0.285, 0.4, -2], staircase: [0.23, -0.335, 0.19, 0],
      aurora: [0.43, -0.29, 0.22, -4], yellow: [-0.33, 0.275, 0.35, -4], rotunda: [0.0, 0.29, 0.2, 3],
      jetty: [0.33, 0.265, 0.38, 2], bougainvillea: [-0.42, 0.415, 0.22, 3], ridges: [0.4, 0.375, 0.34, -3],
      dewdrop: [-0.17, 0.41, 0.2, -3], camper: [0.13, 0.42, 0.36, 2], deer: [-0.34, 0.505, 0.34, 1],
      cloud: [0.4, 0.485, 0.3, 3],
      // Only tablets have these.
      bubbles: [-0.455, -0.13, 0.17, -3], tower: [0.45, -0.135, 0.17, 3], bricks: [-0.46, 0.09, 0.18, 3], pool: [0.465, 0.09, 0.16, -3],
      sunflowers: [-0.17, -0.505, 0.34, 2], facade: [0.16, -0.5, 0.24, -2], cove: [0.03, 0.51, 0.34, -2], calla: [0.17, 0.315, 0.15, -3],
    },
  };

  // SplitMix-like numbers that a seed repeats.
  const random = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Boxes are { x, y, w, r }: the middle, the width and the turn in degrees.
  const height = (it, b) => b.w / it.aspect;

  // Scales and centers boxes to fill a room of W × H.
  function fit(list, bs, W, H) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach((it, i) => {
      const b = bs[i], h = height(it, b), a = Math.abs(b.r * Math.PI / 180);
      const w2 = (b.w * Math.cos(a) + h * Math.sin(a)) / 2, h2 = (b.w * Math.sin(a) + h * Math.cos(a)) / 2;
      x0 = Math.min(x0, b.x - w2); x1 = Math.max(x1, b.x + w2);
      y0 = Math.min(y0, b.y - h2); y1 = Math.max(y1, b.y + h2);
    });
    const s = Math.min(W / (x1 - x0), H / (y1 - y0));
    const fitted = bs.map((b) => ({ x: (b.x - (x0 + x1) / 2) * s, y: (b.y - (y0 + y1) / 2) * s, w: b.w * s, r: b.r }));
    // How much of the room the pictures cover.
    const covered = fitted.reduce((sum, b, i) => sum + b.w * height(list[i], b), 0);
    return { bs: fitted, filled: covered / (W * H) };
  }

  // The best filled of several tries.
  const best = (tries) => tries.reduce((a, b) => (b.filled > a.filled ? b : a)).bs;

  const layouts = {
    // Columns of one width, tried in several orders for feet that line up.
    masonry(list, W, H) {
      const r = random(5), tries = [];
      for (let k = 0; k < 420; k++) {
        const cols = 3 + (k % 7), g = 0.08, tall = Array(cols).fill(0), bs = [];
        const order = list.map((_, i) => i);
        if (k > 6) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        for (const i of order) {
          const c = tall.indexOf(Math.min(...tall)), h = 1 / list[i].aspect;
          bs[i] = { x: c * (1 + g), y: tall[c] + h / 2, w: 1, r: 0 };
          tall[c] += h + g;
        }
        tries.push(fit(list, bs, W, H));
      }
      return best(tries);
    },
    // Rows of one width, ordered by hue, grays last.
    color(list, W, H) {
      const order = list.map((_, i) => i).sort((a, b) => (list[a].hue ?? 999) - (list[b].hue ?? 999));
      const total = list.reduce((s, it) => s + it.aspect, 0);
      return best([2, 3, 4, 5, 6, 7].map((rows) => {
        const g = 0.08, bs = [];
        let y = 0, k = 0, used = 0;
        for (let r = 0; r < rows; r++) {
          const row = [];
          let sum = 0;
          const until = (total * (r + 1)) / rows;
          while (k < order.length && (r === rows - 1 || used + list[order[k]].aspect / 2 <= until)) {
            row.push(order[k]); sum += list[order[k]].aspect; used += list[order[k]].aspect; k++;
          }
          if (!row.length) continue;
          const width = total / rows, h = (width - g * (row.length - 1)) / sum;
          let x = 0;
          for (const i of row) {
            const w = list[i].aspect * h;
            bs[i] = { x: x + w / 2, y: y + h / 2, w, r: 0 };
            x += w + g;
          }
          y += h + g;
        }
        return fit(list, bs, W, H);
      }));
    },
    grid(list, W, H) {
      return best([3, 4, 5, 6, 7, 8, 9].map((cols) => fit(list, list.map((it, i) => ({
        x: (i % cols) * 1.1, y: Math.floor(i / cols) * 1.1, w: Math.min(1, it.aspect), r: 0,
      })), W, H)));
    },
    circle(list, W, H) {
      const n = list.length, R = (n * 1.12) / (2 * Math.PI);
      return fit(list, list.map((it, i) => {
        const a = (2 * Math.PI * i) / n - Math.PI / 2;
        return { x: R * Math.cos(a), y: R * Math.sin(a), w: Math.min(1, it.aspect * 1.25), r: 0 };
      }), W, H).bs;
    },
    fan(list, W, H) {
      return fit(list, list.map((it, i) => {
        const a = (i / (list.length - 1) - 0.5) * 100, rad = (a * Math.PI) / 180;
        return { x: 2.6 * Math.sin(rad), y: -2.6 * Math.cos(rad), w: Math.min(1, it.aspect * 1.1), r: a };
      }), W, H).bs;
    },
    pile(list, W, H) {
      const r = random(11);
      return fit(list, list.map((it) => ({ x: (r() - 0.5) * 0.35, y: (r() - 0.5) * 0.3, w: Math.min(1, it.aspect), r: r() * 24 - 12 })), W * 0.8, H * 0.8).bs;
    },
    scatter(list, W, H) {
      const r = random(29), placed = [], w0 = Math.sqrt((W * H) / list.length) * 0.92;
      return fit(list, list.map((it) => {
        const w = w0 * Math.sqrt(it.aspect), h = w / it.aspect;
        let pick, least = Infinity;
        for (let k = 0; k < 60; k++) {
          const c = { x: (r() - 0.5) * (W - w), y: (r() - 0.5) * (H - h), w, h };
          const over = placed.reduce((s, p) => s + Math.max(0, (c.w + p.w) / 2 - Math.abs(c.x - p.x)) * Math.max(0, (c.h + p.h) / 2 - Math.abs(c.y - p.y)), 0);
          if (over < least) { least = over; pick = c; }
          if (!over) break;
        }
        placed.push(pick);
        return { x: pick.x, y: pick.y, w: pick.w, r: r() * 10 - 5 };
      }), W, H).bs;
    },
    // Around the words in the middle.
    around(list, W, H) {
      const tall = W < H, at = around[tall ? "tall" : "wide"];
      const unit = tall ? Math.min(W, H * 0.5) : Math.min(W, H * 1.75);
      return list.map((it) => {
        const [x, y, w, r] = at[it.id];
        return { x: x * W, y: y * H, w: w * unit, r };
      });
    },
  };

  // The element of an item, filled with its picture.
  function element(it, media) {
    const el = document.createElement("div");
    el.className = `item ${it.frame}`;
    el.dataset.id = it.id;
    el.style.setProperty("--picture", it.picture);
    el.append(media);
    return el;
  }

  window.MuroWall = { items, layouts, height, element };
})();
