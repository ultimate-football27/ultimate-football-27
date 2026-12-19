'use strict';
/* ULTIMATE FOOTBALL 27 – Spiellogik (ohne DOM / THREE) */
var FB = (function () {
  const FIELD = { hx: 52.5, hz: 34, goalHW: 3.66, goalH: 2.44, goalDepth: 2.2, boxX: 16.5, boxHZ: 20.16, sixX: 5.5, sixHZ: 9.16, spot: 11, circleR: 9.15 };
  const G = 13, BALL_R = 0.27, RUN = 6.4, SPR = 8.2, TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const atkX = t => (t === 0 ? FIELD.hx : -FIELD.hx);
  const toLX = (t, x) => (t === 0 ? x + FIELD.hx : FIELD.hx - x);
  const fromLX = (t, l) => (t === 0 ? l - FIELD.hx : FIELD.hx - l);
  const fromLZ = (t, z) => (t === 0 ? z : -z);

  const TEAMS = [
    { id: 'rhf', name: 'Rheinfeuer', abbr: 'RHF', ovr: 82, att: 84, mid: 80, def: 81, form: '4-3-3',
      kit: { shirt: '#d62839', shirt2: '#ffffff', pattern: 'stripes', shorts: '#ffffff', socks: '#d62839' },
      alt: { shirt: '#f4f4f6', shirt2: '#d62839', pattern: 'solid', shorts: '#d62839', socks: '#f4f4f6' } },
    { id: 'nol', name: 'Nordlicht', abbr: 'NOL', ovr: 83, att: 82, mid: 85, def: 80, form: '4-2-3-1',
      kit: { shirt: '#1d8fe1', shirt2: '#0b2a55', pattern: 'hoops', shorts: '#0b2a55', socks: '#1d8fe1' },
      alt: { shirt: '#0b2a55', shirt2: '#1d8fe1', pattern: 'solid', shorts: '#0b2a55', socks: '#0b2a55' } },
    { id: 'gkm', name: 'Goldkamm', abbr: 'GKM', ovr: 78, att: 79, mid: 77, def: 77, form: '4-4-2',
      kit: { shirt: '#f6c90e', shirt2: '#15151a', pattern: 'solid', shorts: '#15151a', socks: '#f6c90e' },
      alt: { shirt: '#15151a', shirt2: '#f6c90e', pattern: 'stripes', shorts: '#15151a', socks: '#15151a' } },
    { id: 'wam', name: 'Waldmark', abbr: 'WAM', ovr: 76, att: 75, mid: 77, def: 76, form: '4-4-2',
      kit: { shirt: '#1f9d55', shirt2: '#ffffff', pattern: 'hoops', shorts: '#ffffff', socks: '#1f9d55' },
      alt: { shirt: '#e9efe9', shirt2: '#1f9d55', pattern: 'solid', shorts: '#1f9d55', socks: '#e9efe9' } },
    { id: 'stk', name: 'Stahlkreuz', abbr: 'STK', ovr: 80, att: 78, mid: 80, def: 83, form: '3-5-2',
      kit: { shirt: '#ececf1', shirt2: '#17171c', pattern: 'stripes', shorts: '#17171c', socks: '#ececf1' },
      alt: { shirt: '#2b2f3a', shirt2: '#8a93a8', pattern: 'solid', shorts: '#2b2f3a', socks: '#2b2f3a' } },
    { id: 'viu', name: 'Violetta United', abbr: 'VIU', ovr: 79, att: 80, mid: 78, def: 77, form: '4-3-3',
      kit: { shirt: '#7a3cc9', shirt2: '#ff8a1f', pattern: 'solid', shorts: '#7a3cc9', socks: '#ff8a1f' },
      alt: { shirt: '#ff8a1f', shirt2: '#7a3cc9', pattern: 'solid', shorts: '#7a3cc9', socks: '#ff8a1f' } },
    { id: 'stv', name: 'Sturmvögel', abbr: 'STV', ovr: 77, att: 78, mid: 76, def: 75, form: '4-2-3-1',
      kit: { shirt: '#7fd0ff', shirt2: '#ffffff', pattern: 'stripes', shorts: '#ffffff', socks: '#7fd0ff' },
      alt: { shirt: '#173a5e', shirt2: '#7fd0ff', pattern: 'solid', shorts: '#173a5e', socks: '#173a5e' } },
    { id: 'aur', name: 'Aurora FC', abbr: 'AUR', ovr: 84, att: 86, mid: 83, def: 82, form: '4-4-2',
      kit: { shirt: '#ff6a13', shirt2: '#1b1b22', pattern: 'solid', shorts: '#1b1b22', socks: '#ff6a13' },
