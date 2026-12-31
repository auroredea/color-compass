const DATA = __DATA__;
const LABEL = { ohuhu: 'Ohuhu', decotime: 'Decotime', crafty: 'Crafty Co' };
const GAMMES = Object.keys(LABEL);
// écart OKLab sous lequel deux feutres comptent comme la même couleur
const SEUIL = 0.035;
// teinte OKLCH -> angle sur la roue des peintres (rouge 0, jaune 120, bleu 240)
const OK = [-10, 25, 40, 58, 78, 102, 125, 148, 195, 250, 280, 305, 350, 385];
const PT = [-30, 0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360];
const SECT = ['rouge', 'rouge orangé', 'orange', 'jaune orangé', 'jaune', 'vert jaune', 'vert', 'turquoise', 'bleu', 'bleu violet', 'violet', 'magenta'];
const RINGS = [0.86, 0.75, 0.64, 0.52, -1];
const R0 = 64, DR = 42, CX = 300;
const mod = (a) => ((a % 360) + 360) % 360;
const sd = (a, b) => mod(a - b + 180) - 180;
function paint(h) {
  if (h > 350) h -= 360;
  let i = 0;
  while (i < OK.length - 2 && h > OK[i + 1]) i++;
  return mod(PT[i] + (h - OK[i]) / (OK[i + 1] - OK[i]) * (PT[i + 1] - PT[i]));
}
function read(g, [code, hex, nom]) {
  const [r, v, b] = [1, 3, 5].map((i) => { const c = parseInt(hex.substr(i, 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * v + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * v + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * v + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B), p = (/^[A-Z]+/.exec(code) || [''])[0];
  const gris = p === 'WG' ? 'chaud' : p === 'CG' ? 'froid' : null;
  const neutre = !!gris || code === '120' || code === 'BK' || ['GG', 'YGY', 'BGY'].includes(p) || (p === 'BG' && g !== 'ohuhu') || C < (L > 0.85 ? 0.012 : 0.028);
  return { id: g + ':' + code, g, code, hex, nom, L, A, B, C, a: paint(mod(Math.atan2(B, A) * 180 / Math.PI)), gris, neutre };
}
// noms de couleur standard HTML/CSS ; les gris purs ne servent qu'aux neutres
const HTML = 'AliceBlue F0F8FF AntiqueWhite FAEBD7 Aquamarine 7FFFD4 Azure F0FFFF Beige F5F5DC Bisque FFE4C4 Black 000000 BlanchedAlmond FFEBCD Blue 0000FF BlueViolet 8A2BE2 Brown A52A2A BurlyWood DEB887 CadetBlue 5F9EA0 Chartreuse 7FFF00 Chocolate D2691E Coral FF7F50 CornflowerBlue 6495ED Cornsilk FFF8DC Crimson DC143C Cyan 00FFFF DarkBlue 00008B DarkCyan 008B8B DarkGoldenrod B8860B DarkGray A9A9A9 DarkGreen 006400 DarkKhaki BDB76B DarkMagenta 8B008B DarkOliveGreen 556B2F DarkOrange FF8C00 DarkOrchid 9932CC DarkRed 8B0000 DarkSalmon E9967A DarkSeaGreen 8FBC8F DarkSlateBlue 483D8B DarkSlateGray 2F4F4F DarkTurquoise 00CED1 DarkViolet 9400D3 DeepPink FF1493 DeepSkyBlue 00BFFF DimGray 696969 DodgerBlue 1E90FF Firebrick B22222 FloralWhite FFFAF0 ForestGreen 228B22 Gainsboro DCDCDC GhostWhite F8F8FF Gold FFD700 Goldenrod DAA520 Gray 808080 Green 008000 GreenYellow ADFF2F Honeydew F0FFF0 HotPink FF69B4 IndianRed CD5C5C Indigo 4B0082 Ivory FFFFF0 Khaki F0E68C Lavender E6E6FA LavenderBlush FFF0F5 LawnGreen 7CFC00 LemonChiffon FFFACD LightBlue ADD8E6 LightCoral F08080 LightCyan E0FFFF LightGoldenrodYellow FAFAD2 LightGray D3D3D3 LightGreen 90EE90 LightPink FFB6C1 LightSalmon FFA07A LightSeaGreen 20B2AA LightSkyBlue 87CEFA LightSlateGray 778899 LightSteelBlue B0C4DE LightYellow FFFFE0 Lime 00FF00 LimeGreen 32CD32 Linen FAF0E6 Magenta FF00FF Maroon 800000 MediumAquamarine 66CDAA MediumBlue 0000CD MediumOrchid BA55D3 MediumPurple 9370DB MediumSeaGreen 3CB371 MediumSlateBlue 7B68EE MediumSpringGreen 00FA9A MediumTurquoise 48D1CC MediumVioletRed C71585 MidnightBlue 191970 MintCream F5FFFA MistyRose FFE4E1 Moccasin FFE4B5 NavajoWhite FFDEAD Navy 000080 OldLace FDF5E6 Olive 808000 OliveDrab 6B8E23 Orange FFA500 OrangeRed FF4500 Orchid DA70D6 PaleGoldenrod EEE8AA PaleGreen 98FB98 PaleTurquoise AFEEEE PaleVioletRed DB7093 PapayaWhip FFEFD5 PeachPuff FFDAB9 Peru CD853F Pink FFC0CB Plum DDA0DD PowderBlue B0E0E6 Purple 800080 RebeccaPurple 663399 Red FF0000 RosyBrown BC8F8F RoyalBlue 4169E1 SaddleBrown 8B4513 Salmon FA8072 SandyBrown F4A460 SeaGreen 2E8B57 Seashell FFF5EE Sienna A0522D Silver C0C0C0 SkyBlue 87CEEB SlateBlue 6A5ACD SlateGray 708090 Snow FFFAFA SpringGreen 00FF7F SteelBlue 4682B4 Tan D2B48C Teal 008080 Thistle D8BFD8 Tomato FF6347 Turquoise 40E0D0 Violet EE82EE Wheat F5DEB3 White FFFFFF WhiteSmoke F5F5F5 Yellow FFFF00 YellowGreen 9ACD32'.split(' ')
  .reduce((l, x, i, t) => i % 2 ? l : l.concat({ ...read('', ['', '#' + t[i + 1], '']), nom: x.replace(/([a-z])([A-Z])/g, '$1 $2') }), []);
const nomHtml = (o) => best(HTML.filter((x) => o.gris || x.C > 0.012), (x) => Math.hypot(x.L - o.L, x.A - o.A, x.B - o.B)).nom;
// réunit les feutres quasi identiques : au plus un par gamme dans chaque couleur
function fuse(list) {
  const dist = (x, y) => Math.hypot(x.L - y.L, x.A - y.A, x.B - y.B), pairs = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    if (list[i].g === list[j].g) continue;
    const d = dist(list[i], list[j]);
    if (d < SEUIL) pairs.push([d, list[i], list[j]]);
  }
  pairs.sort((x, y) => x[0] - y[0]);
  const grp = new Map(list.map((o) => [o, [o]]));
  for (const [, x, y] of pairs) {
    const p = grp.get(x), q = grp.get(y);
    if (p === q || p.some((u) => q.some((w) => u.g === w.g || dist(u, w) >= SEUIL))) continue;
    const all = p.concat(q);
    all.forEach((o) => grp.set(o, all));
  }
  return [...new Set(grp.values())].map((refs) => {
    refs.sort((x, y) => GAMMES.indexOf(x.g) - GAMMES.indexOf(y.g));
    const o = { ...refs[0], refs };
    o.nom = nomHtml(o);
    o.sec = Math.round(o.a / 30) % 12;
    o.ring = RINGS.findIndex((t) => o.L > t);
    return o;
  });
}
const TOUS = GAMMES.flatMap((g) => DATA[g].map((r) => read(g, r))).filter((o) => o.hex !== '#FFFFFF');
const HUES = fuse(TOUS.filter((o) => !o.neutre)), GRIS = ['chaud', 'froid'].flatMap((t) => fuse(TOUS.filter((o) => o.gris === t)));
function best(list, score) {
  let win = null, w = Infinity;
  for (const o of list) { const s = score(o); if (s < w) { w = s; win = o; } }
  return win;
}
const near = (list, a, L, C) => best(list, (o) => (sd(o.a, a) / 12) ** 2 + ((o.L - L) / 0.12) ** 2 + 1.5 * ((o.C - C) / 0.07) ** 2);
// règle métier : une analogue est la teinte voisine à la même clarté (même anneau, sauf si l'anneau d'à côté a une clarté plus proche)
function voisine(o, dir) {
  const sec = (o.sec + dir + 12) % 12;
  const choix = (list) => best(list, (x) => ((x.L - o.L) / 0.025) ** 2 + (sd(x.a, o.a + dir * 30) / 15) ** 2 + ((x.C - o.C) / 0.08) ** 2);
  const v = choix(CASES[sec + '-' + o.ring] || []);
  if (v && Math.abs(v.L - o.L) <= 0.04) return v;
  const w = choix(HUES.filter((x) => x.sec === sec));
  return w && Math.abs(w.L - o.L) <= 0.05 ? w : null;
}
// lumière = +1, ombre = -1 : même teinte, clarté décalée
const tone = (o, dir) => near(HUES.filter((x) => (x.L - o.L) * dir > 0.05 && Math.abs(sd(x.a, o.a)) < 20), o.a, o.L + dir * 0.14, o.C * 0.85);
// feutre le plus proche d'une couleur dans une gamme où elle n'existe pas ; au-delà, on n'en propose pas
const LOIN = 0.1;
function approchant(o, g) {
  const d = (x) => Math.hypot(x.L - o.L, x.A - o.A, x.B - o.B), x = best(TOUS.filter((r) => r.g === g && !r.neutre), d);
  return d(x) < LOIN ? x : null;
}
const pt = (r, deg) => { const t = (deg - 120) * Math.PI / 180; return [CX + r * Math.sin(t), CX - r * Math.cos(t)]; };
function cellPts(sec, ring) {
  const out = [], side = (r, i) => { const pad = 180 / Math.PI / r; return pt(r, sec * 30 - 15 + pad + i / 8 * (30 - 2 * pad)); };
  for (let i = 0; i <= 8; i++) out.push(side(R0 + (ring + 1) * DR - 1, i));
  for (let i = 8; i >= 0; i--) out.push(side(R0 + ring * DR + 1, i));
  return out;
}
const f = (n) => n.toFixed(1);
const line = (ps) => 'M' + ps.map((p) => f(p[0]) + ' ' + f(p[1])).join('L');
const poly = (o) => line(cellPts(o.sec, o.ring)) + 'Z';
const disc = ([x, y], r) => 'M' + f(x - r) + ' ' + f(y) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z';
const TICKS = Array.from({ length: 72 }, (_, i) => line([pt(279, i * 5), pt(i % 6 ? 284 : 291, i * 5)])).join('');
const CASES = {};
for (const o of HUES) (CASES[o.sec + '-' + o.ring] ||= []).push(o);
let HOLES = '';
for (let s = 0; s < 12; s++) for (let r = 0; r < 5; r++) if (!CASES[s + '-' + r]) HOLES += poly({ sec: s, ring: r });
const HARM = {
  opposee: [['Opposée', 180]],
  analogues: [['Analogue, un cran avant', -30], ['Analogue, un cran après', 30]],
  triade: [['Triade, deuxième couleur', 120], ['Triade, troisième couleur', 240]]
};
class Component extends DCLogic {
  state = { id: null, h: null, q: '', avant: false, apres: false };
  bande = (el) => { this.el = el; };
  // estompe le bord seulement s'il reste des nuances de ce côté
  mesurer = () => {
    const el = this.el;
    if (!el) return;
    const avant = el.scrollLeft > 4, apres = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    if (avant !== this.state.avant || apres !== this.state.apres) this.setState({ avant, apres });
  };
  centrer() {
    const el = this.el, on = el && el.querySelector('[aria-pressed="true"]');
    if (on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }
  componentDidMount() { window.addEventListener('resize', this.mesurer); this.centrer(); this.mesurer(); }
  componentDidUpdate(_, avant) { if (avant && avant.id !== this.state.id) this.centrer(); this.mesurer(); }
  componentWillUnmount() { window.removeEventListener('resize', this.mesurer); }
  renderVals() {
    const h = this.state.h ?? this.props.harmonie ?? 'opposee';
    const id = this.state.id ?? this.props.depart ?? 'ohuhu:B111';
    const find = (k) => HUES.find((o) => o.refs.some((r) => r.id === k));
    const base = find(id) || find('ohuhu:B111');
    const pick = (o) => () => this.setState({ id: o.id, q: '' });
    const refs = (o) => o.refs.map((r) => ({ gamme: LABEL[r.g], code: r.code, nom: r.nom || '' }));
    const chip = (o) => ({ hex: o.hex, nom: o.nom, refs: refs(o), pick: pick(o), aria: o.nom + ', ' + refs(o).map((r) => (r.gamme + ' ' + r.code + ' ' + r.nom).trim()).join(', ') });
    const slot = (role, o) => o ? { ...chip(o), role, has: true, none: false } : { role, has: false, none: true };

    const marks = [base], tones = [tone(base, 1), tone(base, -1)];
    const nuances = [slot('Lumière', tones[0]), slot('Ombre', tones[1])];
    const rows = HARM[h].map(([titre, d]) => {
      const o = h === 'analogues' ? voisine(base, Math.sign(d)) : near(HUES, base.a + d, base.L, base.C);
      const lum = o && tone(o, 1), omb = o && tone(o, -1);
      if (o) marks.push(o);
      tones.push(lum, omb);
      return { titre, note: SECT[Math.round(mod(base.a + d) / 30) % 12], cells: [slot('Lumière', lum), slot('Base', o), slot('Ombre', omb)] };
    });
    const ton = base.a < 150 || base.a > 315 ? 'chaud' : 'froid', pool = GRIS.filter((o) => o.gris === ton);
    const gris = [['Lumière', 0.82], ['Base', 0.65], ['Ombre', 0.48]].map(([role, L]) => slot(role, best(pool, (o) => Math.abs(o.L - L))));

    const cells = Object.values(CASES).map((list) => {
      const o = marks.find((x) => list.includes(x)) || best(list, (x) => -x.C);
      const p = cellPts(o.sec, o.ring), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
      const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, ht = Math.max(...ys) - y;
      return { ...chip(o), x: f(x / 6) + '%', y: f(y / 6) + '%', w: (w / 6).toFixed(2) + '%', ht: (ht / 6).toFixed(2) + '%',
        clip: 'polygon(' + p.map((q) => f((q[0] - x) / w * 100) + '% ' + f((q[1] - y) / ht * 100) + '%').join(',') + ')' };
    });
    const voisins = CASES[base.sec + '-' + base.ring].slice().sort((a, b) => b.L - a.L);
    const q = this.state.q.trim().toLowerCase();
    const hits = q ? HUES.filter((o) => o.nom.toLowerCase().includes(q) || o.nom.toLowerCase().replace(/ /g, '').includes(q) || o.refs.some((r) => r.code.toLowerCase().startsWith(q) || (r.nom || '').toLowerCase().includes(q))).slice(0, 8) : [];
    return {
      q: this.state.q, onQ: (e) => this.setState({ q: e.target.value }), searching: q.length > 0, noHit: q.length > 0 && !hits.length,
      hits: hits.map((o) => ({ ...chip(o), codes: refs(o).map((r) => (r.gamme + ' ' + r.code + ' ' + r.nom).trim()).join(' · ') })),
      harmonies: [['opposee', 'Opposée'], ['analogues', 'Analogues'], ['triade', 'Triade']].map(([k, nom]) => ({ nom, on: k === h, bg: k === h ? '#FFFFFF' : 'transparent', fg: k === h ? '#15181B' : '#41474C', relief: k === h ? '0 1px 3px rgba(21,24,27,.28)' : 'none', pick: () => this.setState({ h: k }) })),
      base: chip(base),
      dispo: GAMMES.map((g) => {
        const r = base.refs.find((x) => x.g === g), p = r ? null : approchant(base, g);
        return { gamme: LABEL[g], mot: p ? 'approchant' : '', code: r ? r.code : p ? p.code : 'absente', nom: (r || p || {}).nom || '', style: r ? 'normal' : 'italic', fg: r ? '#15181B' : '#50575D', size: r || p ? '24px' : '16px' };
      }),
      bande: this.bande, onBande: this.mesurer, avant: this.state.avant, apres: this.state.apres,
      nuances, rows, gris, grisNote: 'gris ' + ton + 's, pour ombrer sans salir',
      voisins: voisins.map((o) => ({ ...chip(o), on: o === base, ring: o === base ? 'inset 0 0 0 3px #15181B, inset 0 0 0 6px #FFFFFF' : 'inset 0 0 0 1px rgba(21,24,27,.18)' })),
      hasVoisins: voisins.length > 1, voisinsTitre: voisins.length + ' nuances dans cette zone de la roue',
      cells, holes: HOLES, ticks: TICKS, outline: marks.map(poly).join(''), baseOutline: poly(base),
      dots: tones.filter(Boolean).map((o) => disc(pt(R0 + (o.ring + 0.5) * DR, o.sec * 30), 6)).join(''),
      needles: marks.map((o) => line([pt(26, o.a), pt(o === base ? 46 : 57, o.a)])).join(''),
      head: line([pt(61, base.a), pt(43, base.a - 13), pt(43, base.a + 13)]) + 'Z'
    };
  }
}
