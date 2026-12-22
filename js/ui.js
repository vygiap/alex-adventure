// Panels, story pages, word help, speech and sounds.
import { state } from './save.js';
import { WORDS } from './story.js';

export const $ = id => document.getElementById(id);
export function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in e ? e[k] = v : e.setAttribute(k, v);
  e.append(...kids.filter(k => k != null)); return e;
}
const fill = t => t.replaceAll('{hero}', state.hero?.name || 'Scout');

// --- sound ---------------------------------------------------------------
let ac;
const tone = (f, at, len, type = 'triangle', vol = .12) => {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol, ac.currentTime + at); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + at + len);
  o.connect(g).connect(ac.destination); o.start(ac.currentTime + at); o.stop(ac.currentTime + at + len);
};
export function play(name) {
  if (!state.sound) return;
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    if (name === 'tap') tone(420, 0, .07);
    if (name === 'place') tone(190, 0, .1, 'square', .05);
    if (name === 'good') [523, 659, 784].forEach((f, i) => tone(f, i * .1, .28));
    if (name === 'no') { tone(220, 0, .18, 'sine', .14); tone(175, .12, .24, 'sine', .14); }
    if (name === 'dark') [392, 330, 262, 196].forEach((f, i) => tone(f, i * .3, .6, 'sine', .14));
    if (name === 'whistle') [0, .5, 1].forEach(t => tone(1500, t, .32, 'sine', .07));
    if (name === 'badge') [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .13, .5));
  } catch {}
}
export function speak(text) {
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-AU'; u.rate = .88;
    const v = speechSynthesis.getVoices(); u.voice = v.find(x => x.lang === 'en-AU') || v.find(x => x.lang.startsWith('en')) || null;
    speechSynthesis.speak(u);
  } catch {}
}
export const hush = () => { try { speechSynthesis.cancel(); } catch {} };

// --- small messages --------------------------------------------------------
let toastTimer, wordTimer;
export function toast(t, ms = 4500) { $('toast').textContent = fill(t); $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').hidden = true, ms); }
function showWord(span) {
  const w = span.textContent.toLowerCase().replace(/[^a-z'-]/g, ''), b = $('word'), r = span.getBoundingClientRect();
  b.replaceChildren(el('b', { textContent: w }), WORDS[w] || ''); b.hidden = false;
  b.style.left = Math.max(12, Math.min(innerWidth - b.offsetWidth - 12, r.left)) + 'px';
  b.style.top = (r.top - b.offsetHeight - 10 < 8 ? r.bottom + 8 : r.top - b.offsetHeight - 10) + 'px';
  speak(w); clearTimeout(wordTimer); wordTimer = setTimeout(() => b.hidden = true, 3800);
}
export const hideWord = () => { $('word').hidden = true; };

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
    else for (const w of fill(para).split(' ')) {
      const s = el('span', { className: 'w', textContent: w });
      if (WORDS[w.toLowerCase().replace(/[^a-z'-]/g, '')]) s.classList.add('def');
      s.onclick = () => showWord(s); p.append(s, ' ');
    }
    box.append(p);
  }
  return box;
}

// --- the panel ----------------------------------------------------------------
let world; export const useWorld = w => { world = w; };
export function open(...kids) {
  const p = $('panel'); hideWord(); p.replaceChildren(...kids); p.hidden = false; p.scrollTop = 0; $('toast').hidden = true;
  // Slide the 3D view out from behind the panel.
  requestAnimationFrame(() => { const r = p.getBoundingClientRect(); world.inset = innerWidth > innerHeight ? [r.width, 0] : [0, r.height]; });
  return p;
}
export function close() { $('panel').hidden = true; world.inset = [0, 0]; hideWord(); hush(); }

export function page(id, PAGES, last = 'Next') {
  return new Promise(done => {
    const pg = PAGES[id]; if (!state.read.includes(id)) state.read.push(id);
    open(el('h2', { textContent: pg.title }), storyText(pg), el('div', { className: 'row' },
      el('button', { textContent: 'Read to me', onclick: () => speak(fill(pg.text.join(' '))) }),
      el('button', { className: 'main', textContent: last, onclick: () => { play('tap'); hush(); hideWord(); done(); } })));
  });
}

// A line of feedback that sits inside a puzzle.
export const sayBox = () => { const d = el('div', { className: 'say', hidden: true }); d.setAttribute('role', 'status');
  d.say = (t, good) => { d.hidden = false; d.className = 'say' + (good ? ' good' : ''); d.replaceChildren(el('b', { textContent: 'Moss: ' }), t); d.scrollIntoView({ block: 'nearest' }); play(good ? 'good' : 'no'); };
  return d; };

// Hints get stronger with each tap: a nudge, a picture, then a worked example.
export function hintButton(hints, onUse) {
  const box = el('div', {}), b = el('button', { textContent: 'Hint' }); let n = 0;
  b.onclick = () => { if (n >= hints.length) return; box.append(el('div', { className: 'hint', innerHTML: hints[n++] })); onUse(); play('tap');
    b.textContent = n < hints.length ? 'Another hint' : 'No more hints'; b.disabled = n >= hints.length; box.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  return [b, box];
}
