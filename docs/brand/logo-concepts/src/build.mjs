// Builds the logo concept SVGs (svg/) and the one-file comparison page (compare.html) from grid.json and glyphs.json.
// Run: node docs/brand/logo-concepts/src/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const repo = join(root, "../../..");
const GRID = JSON.parse(readFileSync(join(here, "grid.json"), "utf8"));
const GLY = JSON.parse(readFileSync(join(here, "glyphs.json"), "utf8"));

// the site's colours (web/css/style.css :root)
const C = { lacquer: "#1c1915", lacquer2: "#26221c", lacquer3: "#352f26", ink: "#12100b", pearl: "#f2ead8", pearlDim: "#bdb19a",
  food: "#ea9602", production: "#d15d4d", gold: "#f2dc4e", nacre: "#9fd3c7", sea: "#1b3a52", brass: "#b8924a" };
const SQ3 = Math.sqrt(3);
const f = (n) => +n.toFixed(2);

// pointy-top hexagon (the site's cells) centred at (x, y), radius r
const hexPts = (x, y, r) => [0, 1, 2, 3, 4, 5].map((k) => { const a = (Math.PI / 180) * (60 * k - 90); return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
const poly = (pts, attrs = "") => `<polygon points="${pts.map(([a, b]) => f(a) + "," + f(b)).join(" ")}"${attrs ? " " + attrs : ""}/>`;
const hex = (x, y, r, attrs) => poly(hexPts(x, y, r), attrs);
const svg = (w, h, body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(w)} ${f(h)}" width="${f(w)}" height="${f(h)}"${extra}>${body}</svg>`;

// ---- the concepts ----------------------------------------------------------------------------------------------------
// Each symbol is drawn in a 64 × 64 box (transparent) and gets a small version for 16/32 px where the big one loses
// detail. `tone` is "dark" (on lacquer) or "light" (on paper): colours that would vanish on one side swap.

// A. 칸칸 — two cells side by side, the name doubled. Stepped down-right like the next cell of the grid.
function symA(tone, small) {
  const r = small ? 15.2 : 14.6, g = small ? 2.6 : 2.2; // g: gap between the cells
  const D = SQ3 * r + g, dx = D / 2, dy = (D * SQ3) / 2; // the down-right neighbour, g apart
  // place the pair centred in the 64 box
  const w = SQ3 * r + dx, h = 2 * r + dy;
  const x0 = (64 - w) / 2 + (SQ3 / 2) * r, y0 = (64 - h) / 2 + r;
  return hex(x0, y0, r, `fill="${C.food}"`) + hex(x0 + dx, y0 + dy, r, `fill="${C.production}"`);
}

// B. 육각 반도 — the peninsula itself, folded from the real 1 km grid into big cells (grid.mjs).
const PROV_TONES = [C.food, "#f6c453", "#c4640f"];
function symB(tone, small, which) {
  const G = GRID[which || (small ? "sil" : "big")]; // small (16/32 px): the solid silhouette
  const xs = G.cells.map((c) => c.x), ys = G.cells.map((c) => c.y);
  const R = G.s; // coarse radius in fine units
  const minX = Math.min(...xs) - (SQ3 / 2) * R, maxX = Math.max(...xs) + (SQ3 / 2) * R, minY = Math.min(...ys) - R, maxY = Math.max(...ys) + R;
  const box = small ? 62 : 58, k = box / Math.max(maxX - minX, maxY - minY);
  const ox = (64 - (maxX - minX) * k) / 2 - minX * k, oy = (64 - (maxY - minY) * k) / 2 - minY * k;
  const merge = !!small, gap = merge ? 1 : 0.88;
  // neighbouring provinces get different tones (greedy colouring over coarse-cell adjacency)
  const tone4 = {};
  if (!small) {
    const provs = [...new Set(G.cells.map((c) => c.p))];
    const touch = new Map(provs.map((p) => [p, new Set()]));
    for (const a of G.cells) for (const b of G.cells) if (a.p !== b.p && Math.hypot(a.x - b.x, a.y - b.y) < SQ3 * R * 1.05) touch.get(a.p).add(b.p);
    for (const p of provs.sort((a, b) => touch.get(b).size - touch.get(a).size)) {
      const used = new Set([...touch.get(p)].map((q) => tone4[q]));
      tone4[p] = [0, 1, 2].find((t) => !used.has(t)) ?? 0;
    }
  }
  const fill = small ? C.food : null;
  return G.cells.map((c) => hex(ox + c.x * k, oy + c.y * k, R * k * gap, `fill="${fill || PROV_TONES[tone4[c.p]]}"${merge ? ` stroke="${C.food}" stroke-width="0.8" stroke-linejoin="round"` : ""}`)).join("");
}

// C. ㅋ — the first letter of 칸, set in cells of the grid, inside one big cell.
const KIEUK = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 0], [2, 1], [2, 2], [2, 3], [3, 3], [4, 3]]; // [row, col], pointy-top odd-r
const KIEUK_SMALL = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 0], [2, 1], [2, 2], [3, 2]];
function symC(tone, small) {
  const cells = small ? KIEUK_SMALL : KIEUK;
  const frameFill = C.food, cellFill = C.lacquer;
  const pos = cells.map(([r, c]) => [SQ3 * (c + 0.5 * (r & 1)), 1.5 * r]);
  const xs = pos.map((p) => p[0]), ys = pos.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const u = small ? 6.6 : 4.55; // cell radius in px
  const gap = small ? 1 : 0.9;
  const frame = hex(32, 32, 31.5, `fill="${frameFill}"`);
  return frame + pos.map(([x, y]) => hex(32 + (x - cx) * u, 32.6 + (y - cy) * u, u * gap, `fill="${cellFill}"${small ? ` stroke="${cellFill}" stroke-width="1.4" stroke-linejoin="round"` : ""}`)).join("");
}

// D. 칸 표시 — a cell that has become a map pin: the bottom corner drawn out into a point, the cell you stand in inside.
function symD(tone, small) {
  const r = small ? 21 : 19.5, cx = 32, cy = small ? 23 : 23.5, tip = small ? 62.5 : 61;
  const p = hexPts(cx, cy, r);
  // replace the bottom corner (index 3) with the pin's tip; the two lower sides become the pin's flanks
  const outline = [p[0], p[1], p[2], [cx, tip], p[4], p[5]];
  // the hole stays lacquer on light paper too, so the pin reads the same on both sides; the red cell goes when small
  const ri = r * (small ? 0.5 : 0.46);
  return poly(outline, `fill="${C.food}"`) + hex(cx, cy, ri, `fill="${C.lacquer}"`) + (small ? "" : hex(cx, cy, ri * 0.55, `fill="${C.production}"`));
}

const CONCEPTS = [
  { id: "a", name: "A. 칸칸 두 칸", sym: symA, word: "batang", wordSplit: true,
    font: "Gowun Batang Bold (고운바탕) — SIL Open Font License 1.1, 상업적 이용·로고 사용 가능. 사이트 제목 글꼴과 같다.",
    idea: "서비스 이름의 '칸칸'을 그대로 그림으로 옮겼다. 지도의 육각 칸 두 개가 이웃 칸 자리로 이어져, 한 칸씩 넘어가며 본다는 뜻이 읽힌다.",
    weak: "칸 둘만으로는 '지도'와 '대한민국'이 그림에서 읽히지 않아 글자에 기대야 한다. 육각형 짝은 흔한 모양이라 기억에 남는 힘이 약하다." },
  { id: "b", name: "B. 육각 반도", sym: symB, word: "pretendard",
    font: "Pretendard ExtraBold — SIL Open Font License 1.1, 상업적 이용·로고 사용 가능. 사이트 본문 글꼴과 같다.",
    idea: "실제 1km 칸 4만 개를 큰 칸으로 묶어 한반도 남쪽(제주 포함)을 그렸다. 시도 경계를 따라 세 가지 주황으로 나눠, 칸으로 된 대한민국 지도라는 게 바로 읽힌다.",
    weak: "16·32px 에서는 칸 무늬가 뭉개져 칸 없는 반도 윤곽(작은 칸을 이어 붙인 판)으로 바꿨다. 그래서 작은 크기에선 '칸'이 안 보이고 흔한 지도 실루엣이 된다. 큰 칸으로 묶으면 울릉도·독도가 빠진다." },
  { id: "c", name: "C. ㅋ 칸 글자", sym: symC, word: "blackhan",
    font: "Black Han Sans (검은고딕) — SIL Open Font License 1.1, 상업적 이용·로고 사용 가능.",
    idea: "'칸'의 첫소리 ㅋ을 지도 칸으로 찍어 큰 칸 하나에 담았다. 칸 = 글자 = 지도라는 말장난이 읽히고, 한글이라 한국 서비스라는 게 드러난다.",
    weak: "칸으로 찍은 ㅋ은 줄이 지그재그라 32px 아래에서는 칸이 뭉쳐 굵은 ㅋ으로만 보인다. 'ㅋ'이 웃음(ㅋㅋ)으로 읽힐 수 있다." },
  { id: "d", name: "D. 칸 표시(핀)", sym: symD, word: "pretendard", wordSplit: true,
    font: "Pretendard ExtraBold — SIL Open Font License 1.1, 상업적 이용·로고 사용 가능.",
    idea: "지금 아이콘(주황 육각 + 붉은 점)을 이어받아, 육각 칸의 아래 꼭짓점을 늘여 지도 핀으로 만들었다. '우리 동네 한 칸을 찍는다'가 읽힌다.",
    weak: "지도 앱 핀이라는 흔한 기호에 기대서 지도 서비스 일반으로 보일 수 있다. 공공데이터·통계라는 성격은 그림에 없다." },
];

// current logo (web/index.html favicon, web/icons/*.png)
const CURRENT_FAV = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><polygon points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5" fill="#1c1915" stroke="#ea9602" stroke-width="4"/><circle cx="32" cy="32" r="11" fill="#d15d4d"/></svg>`;

// ---- wordmarks and lockups -------------------------------------------------------------------------------------------
function wordmark(key, tone, h, split) {
  // returns { body, w } scaled so the ink is h tall, ink top at y = 0
  const text = tone === "light" ? C.lacquer : C.pearl;
  const g = GLY[key], [x0, y0, x1, y1] = g.ink, k = h / (y1 - y0);
  if (split) {
    const a = GLY[key + "_kankan"], b = GLY[key + "_korea"];
    const kank = tone === "light" ? "#c27800" : C.food;
    const off = a.advance + (GLY[key].advance - a.advance - b.advance); // tracking between the two parts
    return { w: (x1 - x0) * k, body: `<g transform="translate(${f(-x0 * k)} ${f(-y0 * k)}) scale(${f(k * 1000) / 1000})"><path d="${a.d}" fill="${kank}"/><path transform="translate(${off} 0)" d="${b.d}" fill="${text}"/></g>` };
  }
  return { w: (x1 - x0) * k, body: `<g transform="translate(${f(-x0 * k)} ${f(-y0 * k)}) scale(${f(k * 1000) / 1000})"><path d="${g.d}" fill="${text}"/></g>` };
}
function lockup(c, tone, opts = {}) {
  const S = opts.S || 64, th = opts.th || 30, gap = opts.gap || 16, pad = opts.pad ?? 0;
  const wm = wordmark(c.word, tone, th, c.wordSplit);
  const W = pad * 2 + S + gap + wm.w, H = pad * 2 + S;
  const body = `<g transform="translate(${pad} ${pad}) scale(${S / 64})">${c.sym(tone, false)}</g><g transform="translate(${f(pad + S + gap)} ${f(pad + (S - th) / 2)})">${wm.body}</g>`;
  return { W, H, body };
}
// app icon: full-bleed lacquer square, symbol inside the maskable safe zone (centre 80 % circle)
function appIcon(c, small) {
  const scale = c.id === "c" ? 0.62 : 0.66;
  const t = 256 - 256 * scale;
  return svg(512, 512, `<rect width="512" height="512" fill="${C.lacquer}"/><g transform="translate(${t} ${t}) scale(${(512 * scale) / 64})">${c.sym("dark", small)}</g>`);
}

// ---- write the SVG set -----------------------------------------------------------------------------------------------
mkdirSync(join(root, "svg"), { recursive: true });
const files = {};
const put = (name, s) => { files[name] = s; writeFileSync(join(root, "svg", name), s + "\n"); };
for (const c of CONCEPTS) {
  put(`${c.id}-symbol.svg`, svg(64, 64, c.sym("dark", false)));
  put(`${c.id}-symbol-small.svg`, svg(64, 64, c.sym("dark", true)));
  put(`${c.id}-symbol-32.svg`, svg(64, 64, c.sym("dark", "mid")));
  put(`${c.id}-app-icon.svg`, appIcon(c, false));
  for (const tone of ["dark", "light"]) {
    const L = lockup(c, tone);
    put(`${c.id}-lockup-${tone}.svg`, svg(L.W, L.H, L.body));
  }
}

// ---- the comparison page ---------------------------------------------------------------------------------------------
const b64 = (s) => "data:image/svg+xml;base64," + Buffer.from(s).toString("base64");
const png = (p) => "data:image/png;base64," + readFileSync(p).toString("base64");
const OG = png(join(repo, "web/og-image.png"));
const BAR = png(join(here, "topbar.png")); // the real top bar, cropped from docs/media/intro (crop.mjs)
const GOV = png(join(repo, "web/assets/logos/nation/korea.png"));
const CUR192 = png(join(repo, "web/icons/icon-192.png"));

const rows = [
  { id: "now", name: "지금 로고", fav16: b64(CURRENT_FAV), fav32: b64(CURRENT_FAV), icon: CUR192, sym: b64(CURRENT_FAV),
    idea: "앱 아이콘·파비콘: 주황 테두리 검은 육각형 안에 붉은 원. 상단 막대는 logos.css 가 불리면 정부 상징(korea.png)으로 바뀐다.",
    weak: "육각형 안 원 하나라 '칸칸'·지도·대한민국이 읽히지 않고 표적이나 단추처럼 보인다. 상단 막대·아이콘·공유 그림이 서로 다른 상징을 쓴다.", font: "—" },
  ...CONCEPTS.map((c) => ({ id: c.id, name: c.name, fav16: b64(files[`${c.id}-symbol-small.svg`]), fav32: b64(files[`${c.id}-symbol-32.svg`]),
    icon: b64(files[`${c.id}-app-icon.svg`]), sym: b64(files[`${c.id}-symbol.svg`]), idea: c.idea, weak: c.weak, font: c.font,
    lockDark: b64(files[`${c.id}-lockup-dark.svg`]), lockLight: b64(files[`${c.id}-lockup-light.svg`]), c })),
];

// the top bar: the real bar with the brand area painted over and the concept's symbol + wordmark set in
function barBrand(r) {
  if (r.id === "now") { const wm = wordmark("batang", "dark", 15); return `<img class="bar-gov" src="${GOV}" alt=""><img class="bar-word" src="${b64(svg(wm.w, 15, wm.body))}" style="height:15px" alt="">`; }
  const sym = b64(svg(64, 64, r.c.sym("dark", "mid")));
  const wm = wordmark(r.c.word, "dark", 15, r.c.wordSplit);
  return `<img class="bar-sym" src="${sym}" alt=""><img class="bar-word" src="${b64(svg(wm.w, 15, wm.body))}" style="height:15px" alt="">`;
}
function ogCard(r) {
  if (r.id === "now") return `<div class="og-wrap og-bg"></div>`;
  const L = lockup(r.c, "dark", { S: 64, th: 34, gap: 18 });
  return `<div class="og-wrap og-bg"><div class="og-card"><img class="og-lock" src="${b64(svg(L.W, L.H, L.body))}" alt=""><p class="og-tag">공공데이터로 한 칸 한 칸 들여다보는 대한민국 지도</p><p class="og-sub">1 km 육각 칸 4만 개 · 시·군·구 230곳 · 인구, 일자리, 집값, 출산율</p></div></div>`;
}

const css = `
*{box-sizing:border-box} body{margin:0;background:#e9e4d8;color:#1c1915;font:14px/1.5 -apple-system,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif}
header.top{padding:28px 32px 8px} h1{margin:0 0 4px;font-size:22px} .lead{margin:0;color:#5b5243;max-width:900px}
.concept{margin:20px 32px;padding:20px 24px;background:#fbf8f1;border:1px solid #d8d0bd;border-radius:10px}
.concept h2{margin:0 0 2px;font-size:18px} .concept p{margin:2px 0;max-width:1100px} .weak{color:#9a3b2c} .font{color:#6b6150;font-size:12.5px}
.grid{display:grid;grid-template-columns:repeat(6,auto);gap:18px 26px;align-items:end;margin-top:14px;justify-content:start}
.cell{display:flex;flex-direction:column;align-items:center;gap:6px} .cap{font-size:11.5px;color:#7a705e}
.px{image-rendering:pixelated} .zoom{width:64px;height:64px;image-rendering:pixelated;border:1px solid #d8d0bd;background:#fff}
.zoom.dk{background:#1c1915}
.mask-circle{border-radius:50%} .mask-round{border-radius:22.5%}
.bgdark{background:#1c1915;padding:10px;border-radius:6px} .bglight{background:#fff;padding:10px;border-radius:6px;border:1px solid #e1dacb}
.lock{height:44px;display:block}
.lockrow{display:flex;gap:14px;margin-top:14px;flex-wrap:wrap}
.bar{display:flex;width:1000px;height:52px;overflow:hidden;border-radius:4px;margin-top:14px;background:#1c1915}
.bar .brand{flex:none;height:52px;display:flex;align-items:center;gap:8px;padding:0 14px 5px 16px;background:linear-gradient(#1c1915,#1c1915) 0 0/100% 46px no-repeat,url(${BAR}) -150px 0/auto 52px repeat-x}
.bar .rest{flex:1;height:52px;background:url(${BAR}) -150px 0/auto 52px no-repeat}
.bar-sym{width:22px;height:22px} .bar-gov{width:22px;height:22px} .bar-now-name{color:#f2ead8;font:700 17px "Gowun Batang","AppleMyungjo","Batang",serif;letter-spacing:.02em}
.tabs{width:520px;background:#dee1e6;border-radius:8px 8px 0 0;padding:8px 8px 0;margin-top:14px}
.tab{display:flex;align-items:center;gap:8px;width:240px;height:34px;background:#fff;border-radius:8px 8px 0 0;padding:0 12px;font:12px system-ui,sans-serif;color:#202124}
.tab span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .tab img{width:16px;height:16px;flex:none}
.tabs.dk{background:#202124} .tabs.dk .tab{background:#35363a;color:#e8eaed}
.og-wrap{position:relative;width:600px;height:315px;overflow:hidden;border-radius:6px}
.og-bg{background:url(${OG}) 0 0/600px 315px}
img.og-full{width:600px;height:315px;border-radius:6px;display:block}
.og-card{position:absolute;left:120px;top:100px;width:360px;height:115px;background:#1c1915;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
.og-lock{height:34px} .og-tag{margin:0;color:#9fd3c7;font-size:11.5px} .og-sub{margin:0;color:#f2ead8;font-size:9px}
.row2{display:flex;gap:26px;flex-wrap:wrap;align-items:flex-start}
.sec{font-size:12px;color:#7a705e;margin:16px 0 0;font-weight:600}
`;
const shim = `<script>
// draw each favicon into a real 16×16 / 32×32 bitmap, then show it 4× / 2× without smoothing: what the browser tab really gets
document.querySelectorAll("canvas[data-src]").forEach((cv) => {
  const n = +cv.dataset.n, im = new Image();
  im.onload = () => { const t = document.createElement("canvas"); t.width = t.height = n; const g = t.getContext("2d");
    if (cv.dataset.bg) { g.fillStyle = cv.dataset.bg; g.fillRect(0, 0, n, n); } g.drawImage(im, 0, 0, n, n);
    const x = cv.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(t, 0, 0, cv.width, cv.height); };
  im.src = cv.dataset.src;
});
</script>`;

const block = (r) => `
<section class="concept" id="c-${r.id}">
  <h2>${r.name}</h2>
  <p>${r.idea}</p>
  <p class="weak">약점: ${r.weak}</p>
  <p class="font">글꼴: ${r.font}</p>
  <div class="grid">
    <div class="cell"><img src="${r.fav16}" width="16" height="16" alt=""><span class="cap">16px 실제</span></div>
    <div class="cell"><canvas class="zoom" width="64" height="64" data-n="16" data-src="${r.fav16}" data-bg="#ffffff"></canvas><span class="cap">16px ×4 밝은 탭</span></div>
    <div class="cell"><canvas class="zoom dk" width="64" height="64" data-n="16" data-src="${r.fav16}" data-bg="#35363a"></canvas><span class="cap">16px ×4 어두운 탭</span></div>
    <div class="cell"><img src="${r.fav32}" width="32" height="32" alt=""><span class="cap">32px 실제</span></div>
    <div class="cell"><canvas class="zoom" width="64" height="64" data-n="32" data-src="${r.fav32}" data-bg="#ffffff"></canvas><span class="cap">32px ×2</span></div>
    <div class="cell"><img src="${r.icon}" width="192" height="192" alt=""><span class="cap">192px 앱 아이콘</span></div>
    <div class="cell"><img class="mask-circle" src="${r.icon}" width="96" height="96" alt=""><span class="cap">원형 마스크</span></div>
    <div class="cell"><img class="mask-round" src="${r.icon}" width="96" height="96" alt=""><span class="cap">둥근 사각 마스크</span></div>
    <div class="cell"><span class="bgdark"><img src="${r.sym}" width="64" height="64" alt=""></span><span class="cap">어두운 바탕</span></div>
    <div class="cell"><span class="bglight"><img src="${r.sym}" width="64" height="64" alt=""></span><span class="cap">밝은 바탕</span></div>
  </div>
  ${r.lockDark ? `<div class="lockrow"><span class="bgdark"><img class="lock" src="${r.lockDark}" alt=""></span><span class="bglight"><img class="lock" src="${r.lockLight}" alt=""></span></div>` : ""}
  <p class="sec">상단 막대</p>
  <div class="bar"><div class="brand">${barBrand(r)}</div><div class="rest"></div></div>
  <div class="row2">
    <div><p class="sec">브라우저 탭 (16px 파비콘)</p>
      <div class="tabs"><div class="tab"><img src="${r.fav16}" alt=""><span>칸칸대한민국 — 공공데이터로 한 칸씩 보는 대한민국 지도</span></div></div>
      <div class="tabs dk"><div class="tab"><img src="${r.fav16}" alt=""><span>칸칸대한민국 — 공공데이터로 한 칸씩 보는 대한민국 지도</span></div></div></div>
    <div><p class="sec">공유 그림 (1200×630 을 반으로 줄여 보임)</p>${ogCard(r)}</div>
  </div>
</section>`;

const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>칸칸대한민국 로고 시안 비교</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>
<header class="top"><h1>칸칸대한민국 로고 시안 비교</h1>
<p class="lead">지금 로고와 시안 4개를 같은 자리에 놓았다. 16px·32px 은 실제 크기와, 그 크기 비트맵을 확대한 것(브라우저 탭이 실제로 받는 그림)을 함께 보인다. 상단 막대는 운영 화면 캡처(docs/media/intro)의 막대에 상징과 글자만 바꿔 넣었다. 글자는 모두 윤곽선이라 글꼴 없이도 같게 보인다.</p><p class="lead"><b>추천: B. 육각 반도.</b> 상징 그림만으로 &#39;칸&#39;과 &#39;대한민국 지도&#39;가 함께 읽히는 것은 B 뿐이고, 사이트가 그리는 실제 1km 칸에서 바로 만들었다. 작은 크기에선 반도 윤곽으로 바뀌는 것이 약점이라, 모든 크기에서 같은 그림 하나를 원하면 A(칸칸 두 칸)가 다음 선택이다.</p></header>
${rows.map(block).join("\n")}
${shim}
</body></html>`;
writeFileSync(join(root, "compare.html"), html);
console.log("wrote", Object.keys(files).length, "svg files and compare.html", (html.length / 1024).toFixed(0), "KB");
