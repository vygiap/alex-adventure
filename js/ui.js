// Panels, story pages, word help, speech and sounds.
import { state } from './save.js';
import { WORDS } from './story.js';
import { Music } from './music.js';
import { add, count, listen, watch } from './log.js';

export const $ = id => document.getElementById(id);
export function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in e ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.filter(k => k != null)); return e;
}
const fill = t => t.replaceAll('{hero}', state.hero?.name || 'Scout');

// --- sound ---------------------------------------------------------------
export const music = new Music();
let ac, sfx;
// iPads only allow sound after a touch, so this runs on the first one.
export function wakeSound() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); sfx = ac.createDynamicsCompressor(); sfx.connect(ac.destination); music.on = state.music; music.start(ac, sfx); } if (ac.state !== 'running') ac.resume(); } catch {} }
export function setMusic(on) { state.music = music.on = on; music.fade(); }
document.addEventListener('visibilitychange', () => { if (!ac) return; document.hidden ? ac.suspend() : ac.resume(); });
const tone = (f, at, len, type = 'triangle', vol = .12, to = f) => {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(sfx); o.start(t); o.stop(t + len);
};
const FX = {
  tap: () => tone(420, 0, .07), jump: () => tone(300, 0, .16, 'triangle', .13, 620), place: () => tone(190, 0, .1, 'square', .05), spark: () => { tone(988, 0, .09, 'square', .05); tone(1319, .08, .2, 'square', .05); },
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * .1, .28)), check: () => [659, 880].forEach((f, i) => tone(f, i * .09, .22)), no: () => { tone(220, 0, .18, 'sine', .16); tone(175, .12, .24, 'sine', .16); },
  bump: () => tone(160, 0, .22, 'square', .1, 60), splash: () => { tone(700, 0, .3, 'sine', .16, 120); tone(420, .08, .3, 'sine', .12, 90); }, zip: () => tone(300, 0, 1.6, 'sawtooth', .035, 1100),
  moo: () => { tone(175, 0, .35, 'sawtooth', .05, 150); tone(150, .3, .6, 'sawtooth', .05, 105); }, quack: () => [0, .2].forEach(t => tone(420, t, .13, 'sawtooth', .05, 300)), cluck: () => [0, .12, .24].forEach((t, i) => tone(i === 2 ? 760 : 520, t, .08, 'square', .04, i === 2 ? 900 : 430)),
  bounce: () => tone(180, 0, .3, 'triangle', .16, 760), flap: () => { tone(90, 0, .16, 'triangle', .2, 60); tone(90, .2, .16, 'triangle', .2, 60); },
  cry: () => { tone(900, 0, .22, 'sawtooth', .05, 1500); tone(1400, .2, .3, 'sawtooth', .05, 600); }, sizzle: () => { tone(300, 0, .4, 'sawtooth', .08, 60); tone(1800, 0, .5, 'triangle', .03, 300); }, rumble: () => { for (let i = 0; i < 6; i++) tone(60 - i * 3, i * .28, .5, 'triangle', .28, 34); },
  zap: () => { tone(880, 0, .16, 'triangle', .12, 1900); tone(1320, .05, .16, 'square', .03, 2400); }, crack: () => { tone(420, 0, .08, 'square', .07, 120); tone(1500, .02, .2, 'triangle', .07, 700); }, boom: () => { tone(110, 0, .5, 'sine', .3, 36); tone(75, .03, .5, 'sawtooth', .07, 30); },
  wind: () => { tone(320, 0, 1, 'sawtooth', .02, 760); tone(180, .9, 1.6, 'sawtooth', .04, 90); tone(900, .9, 1.5, 'triangle', .03, 400); }, giggle: () => [0, .14, .28, .42].forEach((t, i) => tone(300 - i * 20, t, .11, 'triangle', .14, 420 - i * 20)), bleat: () => [0, .12, .24].forEach(t => tone(430, t, .11, 'sawtooth', .04, 370)),
  current: () => { tone(140, 0, 1, 'sine', .08, 260); tone(260, .9, 1.6, 'sine', .12, 90); tone(520, 1, 1.2, 'triangle', .03, 180); },
  gale: () => { tone(240, 0, 1.4, 'sawtooth', .035, 620); tone(520, .5, 1.6, 'triangle', .04, 260); }, hush: () => { tone(500, 0, .5, 'sine', .07, 160); tone(900, 0, .35, 'triangle', .02, 300); }, quake: () => [0, .16, .32, .48, .64].forEach((t, i) => tone(70 - i * 4, t, .2, 'triangle', .26, 44)), pour: () => { tone(1500, 0, 1.2, 'triangle', .025, 700); tone(260, 0, 1.2, 'sawtooth', .015, 180); },
  bell: () => { for (const t of [0, .55, 1.1]) for (const [f, v] of [[440, .13], [880, .07], [1318, .05], [1760, .03]]) tone(f, t, .9, 'sine', v); }, chime1: () => { tone(659, 0, .9, 'sine', .14); tone(1318, 0, .7, 'sine', .05); }, chime2: () => { tone(587, 0, .9, 'sine', .14); tone(1175, 0, .7, 'sine', .05); }, chime3: () => [523, 440, 392, 330].forEach((f, i) => { tone(f, i * .45, 1.1, 'sine', .14); tone(f * 2, i * .45, .8, 'sine', .04); }),
  stomp: () => { tone(110, 0, .09, 'square', .05, 60); tone(900, .02, .06, 'triangle', .025, 700); }, chimes: () => [523, 659, 784, 523, 392].forEach((f, i) => tone(f, i * .28, .7, 'triangle', .12)), glint: () => [1400, 1800, 2300].forEach((f, i) => tone(f, i * .07, .25, 'sine', .06)), clank: () => [0, .55, 1.1].forEach((t, i) => { tone(190, t, .16, 'square', .05 + i * .015, 90); tone(1240, t, .22, 'triangle', .05, 900); tone(70, t, .22, 'sine', .2, 45); }), slam: () => { tone(95, 0, .7, 'sine', .34, 32); tone(230, 0, .16, 'square', .08, 60); }, unlock: () => { tone(900, 0, .07, 'square', .05); tone(620, .12, .09, 'square', .06); tone(140, .3, .8, 'sawtooth', .04, 90); }, water: () => [0, .14, .28, .42].forEach((t, i) => tone(500 + i * 70, t, .16, 'sine', .1, 320 + i * 60)),
  steam: () => { for (const t of [0, .7]) for (const f of [440, 554, 659]) tone(f, t, t ? .9 : .45, 'triangle', .07, f * .97); },
  thump: () => { tone(120, 0, .12, 'sine', .2, 60); tone(120, .18, .12, 'sine', .2, 60); }, screech: () => { tone(1500, 0, .1, 'square', .03, 900); tone(1700, .12, .14, 'square', .03, 800); }, grunt: () => { tone(110, 0, .14, 'sawtooth', .06, 80); tone(125, .18, .2, 'sawtooth', .06, 75); }, heart: () => [440, 349, 262].forEach((f, i) => tone(f, .25 + i * .14, .22, 'triangle', .13)),
  dark: () => [392, 330, 262, 196].forEach((f, i) => tone(f, i * .3, .6, 'sine', .16)), whistle: () => [0, .5, 1].forEach(t => tone(1500, t, .32, 'sine', .08)), badge: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .13, .5))
};
export function play(name) { if (!state.sound || !ac) return; try { FX[name](); } catch {} }
let saying; // Only the newest speech may turn the music up again when it stops.
export function speak(text, word) {
  if (!word) listen(); try {
    speechSynthesis.cancel(); music.fade(.2); const u = new SpeechSynthesisUtterance(text.replace(/(\d+)\/(\d+)/g, '$1 over $2')); u.lang = 'en-AU'; u.rate = .88;
    const v = speechSynthesis.getVoices(); u.voice = v.find(x => x.lang === 'en-AU') || v.find(x => x.lang.startsWith('en')) || null;
    saying = u; u.onend = u.onerror = () => saying === u && music.fade($('panel').hidden ? 1 : .55); speechSynthesis.speak(u);
  } catch {}
}
export const hush = () => { try { speechSynthesis.cancel(); } catch {} };

// --- small messages --------------------------------------------------------
let toastTimer, wordTimer;
// mood: 'good' shows a green tick, 'bad' a red cross.
export function toast(t, ms = 4500, mood = '') { $('toast').textContent = fill(t); $('toast').className = mood; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, ms); }
const plain = w => w.toLowerCase().replace(/[^a-z'-]/g, '');
function showWord(span) {
  // A number or a price has no letters, so it is read out as it stands.
  const w = plain(span.textContent) || span.textContent.replace(/^["(]+|[".,!?)]+$/g, ''), b = $('word'), r = span.getBoundingClientRect();
  b.replaceChildren(el('b', { textContent: w }), means(w)); b.hidden = false;
  b.style.left = Math.max(12, Math.min(innerWidth - b.offsetWidth - 12, r.left)) + 'px';
  b.style.top = (r.top - b.offsetHeight - 10 < 8 ? r.bottom + 8 : r.top - b.offsetHeight - 10) + 'px';
  speak(w, true); add('word', { w }); clearTimeout(wordTimer); wordTimer = setTimeout(() => b.hidden = true, 3800);
}
export const hideWord = () => { $('word').hidden = true; };

// The meaning of a word. Brakes and wagons are explained like brake and wagon.
const means = w => WORDS[w] || (w.endsWith('s') && WORDS[w.slice(0, -1)]) || '';
// Words that can be tapped, one by one. Dots under a word mean that it is explained too.
export const words = text => fill(text).split(' ').flatMap(w => { const s = el('span', { className: 'w' + (means(plain(w)) ? ' def' : ''), textContent: w }); s.onclick = () => showWord(s); return [s, ' ']; });

// --- story text --------------------------------------------------------------
// Every word can be tapped to hear it. With onSentence, whole sentences are tapped instead.
export function storyText(page, onSentence) {
  const box = el('div', { className: 'story' });
  for (const para of page.text) {
    const p = el('p');
    if (onSentence) for (const s of fill(para).match(/[^.!?]+[.!?]+["”]?(?:\s+(?=[a-z])[^.!?]+[.!?]+)?\s*/g)) {
      const b = el('span', { className: 's', textContent: s.trim() }); b.setAttribute('role', 'button'); b.tabIndex = 0;
      b.onclick = () => onSentence(b); b.onkeydown = e => { if (e.key === 'Enter') onSentence(b); }; p.append(b, ' ');
    }
    else p.append(...words(para));
    box.append(p);
  }
  return box;
}

// --- the panel ----------------------------------------------------------------
export let world; export const useWorld = w => { world = w; };
export function open(...kids) {
  const p = $('panel'); hideWord(); hush(); p.replaceChildren(...kids.filter(k => k != null)); p.hidden = false; p.scrollTop = 0;
  // A thumb still tapping Jump must not press the panel's buttons by mistake.
  p.inert = true; clearTimeout(p.wake); p.wake = setTimeout(() => p.inert = false, 450); $('toast').hidden = true; p.classList.remove('talk', 'quiz', 'make', 'points'); document.body.classList.add('reading'); music.fade(.55);
  // Slide the 3D view out from behind the panel.
  requestAnimationFrame(() => { if (p.classList.contains('talk') || p.classList.contains('quiz') || p.hidden) return; const r = p.getBoundingClientRect(); world.inset = innerWidth > innerHeight ? [r.width, 0] : [0, r.height]; });
  return p;
}
export function close() { $('panel').hidden = true; document.body.classList.remove('reading'); music.fade(1); world.inset = [0, 0]; hideWord(); hush(); }

// Keeps how long something was read for in the play log.
const reading = (what, text) => { const seen = watch(); return () => add('read', { what, words: count(text), ...seen() }); };
export function page(id, PAGES, last = 'Next') {
  return new Promise(done => {
    const pg = PAGES[id], end = reading(`page "${pg.title}"`, pg.text.join(' ')); if (!state.read.includes(id)) state.read.push(id);
    open(el('h2', { textContent: pg.title }), storyText(pg), el('div', { className: 'row' },
      el('button', { textContent: 'Read to me', onclick: () => speak(fill(pg.text.join(' '))) }),
      el('button', { className: 'main', textContent: last, onclick: () => { play('tap'); hush(); hideWord(); end(); done(); } })));
  });
}

// The notes of a clue puzzle, as slips of paper. from: the first one to show.
export function slips(title, k, from, upto, what, end) {
  return new Promise(done => { const list = k.notes.slice(from, upto), over = reading(title, list.join(' ')); open(el('h2', { textContent: title }), el('div', { className: 'slips' }, ...list.map(n => storyText({ text: [n] }))), what ? el('p', { className: 'ask', textContent: what }) : null, el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(list.join(' ')) }),
    el('button', { className: 'main', textContent: end, onclick: () => { play('tap'); close(); over(); done(); } }))); });
}
// A trail sign: short, and it can be read again at any time.
export function sign(s) {
  return new Promise(done => { const end = reading(`sign "${s.title}"`, s.text.join(' ')); open(el('h2', { textContent: s.title }), storyText(s), el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(fill(s.text.join(' '))) }),
    el('button', { className: 'main', textContent: 'Got it', onclick: () => { play('tap'); close(); end(); done(); } }))); });
}
// Speech bubbles, one short thought at a time.
const FACE = { Moss: '#8a6a52', 'Ranger Hazel': '#5c7a45', Wren: '#7a68b8', Dot: '#6b4a34', Tumble: '#6fa8c9', Giant: '#8a939e', Rumble: '#d98a5a', 'Sir Clank': '#9fb0c0', Digby: '#7b6570' };
export async function talk(lines) {
  const end = reading(`what ${[...new Set(lines.map(l => l[0]))].join(' and ')} said`, lines.map(l => l[1]).join(' '));
  for (const [who, text] of lines) await new Promise(done => {
    const face = el('i', { className: 'face' }); face.style.background = FACE[who];
    const p = open(el('div', { className: 'who' }, face, el('b', { textContent: who })), storyText({ text: [text] }), el('div', { className: 'row' }, el('button', { textContent: 'Read to me', onclick: () => speak(fill(text)) }),
      el('button', { className: 'main', textContent: 'Next', onclick: () => { play('tap'); hush(); done(); } })));
    p.classList.add('talk'); world.inset = [0, 0];
  });
  end(); close();
}
