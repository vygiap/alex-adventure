// Turns the play log into a short summary for a grown-up, and into a report that can be shared with whoever is improving the game.
import * as log from './log.js';
import { state } from './save.js';
import { SKILLS } from './story.js';
import { standings } from './puzzles.js';

const DAYS = 14, LONG = 60000; // How far back the summary looks, and how many letters of detail a report may have.
const two = n => String(n).padStart(2, '0'), when = t => { const d = new Date(t * 1000); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`; };
const span = p => p.at(-1).t - p[0].t;
export const mins = s => s < 60 ? 'under 1 minute' : `${Math.round(s / 60)} minute${Math.round(s / 60) === 1 ? '' : 's'}`;
const place = e => e.ch ? `${e.ch}${e.hard ? ' (hard)' : ''}: ${e.at || ''}` : 'camp';
const tally = (l, key) => { const m = new Map(); for (const e of l) m.set(key(e), (m.get(key(e)) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
const middle = l => l.length ? [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)] : 0;
export const skill = k => SKILLS[k]?.[1] || k;

export function summary(now = Date.now() / 1000) {
  const recent = log.all().filter(e => e.t > now - DAYS * 86400), plays = log.plays().filter(p => p.at(-1).t > now - DAYS * 86400 && p.some(e => !['open', 'away', 'back'].includes(e.e)));
  // Only the first try at a question shows what is known. A later one has had a hint.
  const answers = recent.filter(e => e.e === 'answer' && !e.go), by = {}; for (const e of answers) { const s = by[e.skill] ??= { right: 0, of: 0, secs: [], heard: 0 }; s.of++; if (e.ok) s.right++; if (e.secs) s.secs.push(e.secs); if (e.heard) s.heard++; }
  const skills = Object.entries(by).map(([id, s]) => ({ id, name: skill(id), right: s.right, of: s.of, share: s.right / s.of, secs: middle(s.secs), heard: s.heard })).sort((a, b) => a.share - b.share);
  // A few answers say little, so a skill is only judged after five of them.
  const known = skills.filter(s => s.of >= 5), timed = answers.filter(e => e.secs);
  return {
    plays: plays.length, time: plays.reduce((n, p) => n + span(p), 0), skills, well: known.filter(s => s.share >= .8).reverse(), hard: known.filter(s => s.share < .65),
    lost: tally(recent.filter(e => e.e === 'life'), place), causes: tally(recent.filter(e => e.e === 'life'), e => e.why), missed: tally(recent.filter(e => e.e === 'answer' && !e.ok && e.ask), e => `${skill(e.skill)}: ${e.ask}${e.right !== undefined ? ` (${e.right})` : ''}`),
    quick: timed.filter(e => !e.ok && e.secs < 3).length, answers: answers.length, words: tally(recent.filter(e => e.e === 'word'), e => e.w),
    // Reading faster than 250 words a minute is more likely to be skipping.
    pages: recent.filter(e => e.e === 'read').length, skipped: recent.filter(e => e.e === 'read' && !e.heard && e.words / Math.max(.5, e.secs) > 250 / 60).length, heard: recent.filter(e => e.e === 'read' && e.heard).length,
    slow: tally(recent.filter(e => e.e === 'part' && e.fps && e.fps < 28), place), fps: middle(recent.filter(e => e.e === 'part' && e.fps).map(e => e.fps)), soft: recent.filter(e => e.e === 'part' && e.sharp).length
  };
}

// How each skill moves from week to week. The newest week is compared with all the weeks before it, once both have five answers.
export function progress() {
  const all = log.byWeek(), sum = l => l.reduce((a, s) => a.map((n, i) => n + s[i]), [0, 0, 0, 0, 0, 0]), moves = [];
  const weeks = all.map(([week, by]) => { const area = a => sum(Object.entries(by).filter(([k]) => SKILLS[k]?.[0] === a).map(([, s]) => s)); return { week, by, maths: area('Maths'), read: area('Reading') }; });
  for (const id of Object.keys(SKILLS)) { const l = all.filter(([, by]) => by[id]).map(([, by]) => by[id]), now = l.pop(), was = sum(l); if (now?.[1] >= 5 && was[1] >= 5 && all.at(-1)[1][id] === now) moves.push({ name: skill(id), from: was[0] / was[1], to: now[0] / now[1] }); }
  return { weeks, better: moves.filter(m => m.to - m.from >= .15), worse: moves.filter(m => m.from - m.to >= .15) };
}
export const pc = n => `${Math.round(n * 100)}%`;

const LINE = {
  answer: e => `${e.ok ? 'RIGHT' : 'WRONG'} ${e.skill}${e.lv ? ` level ${e.lv}` : ''}${e.go ? ', after a mistake' : ''}${e.back ? ', came back' : ''}: ${[e.clue, e.ask].filter(Boolean).join(' ')}${e.right !== undefined ? ` | answer ${e.right}` : ''}${e.said !== undefined && !e.ok ? ` | chose ${e.said}` : ''}${e.why ? ` | ${e.why}` : ''}${e.secs !== undefined ? ` | ${e.secs}s` : ''}${e.heard ? ' | used Read to me' : ''}`,
  read: e => `read ${e.what}: ${e.words} words in ${e.secs}s${e.heard ? ', used Read to me' : ''}`,
  word: e => `tapped the word "${e.w}"`,
  start: e => `started ${e.ch}${e.hard ? ' (hard)' : ''} at ${e.id}, ${e.lives} lives${e.on ? ', carrying on' : ''}`,
  part: e => `${e.how} "${e.at}" [${e.id}]: ${e.secs}s moving, ${e.lost || 0} lives lost${e.fps ? `, ${e.fps} frames a second` : ''}${e.sharp ? `, picture at ${e.sharp}%` : ''}`,
  life: e => `LOST A LIFE at "${e.at}": ${e.why}, ${e.left} left`,
  stage: e => `beat stage ${e.n} of ${e.who || 'the Stone Giant'} with ${e.lives} lives left`,
  bubble: e => `the magic bubble caught them at "${e.at}"`,
  over: () => 'OUT OF LIVES', home: e => `reached camp, ${e.ch}${e.hard ? ' (hard)' : ''}`, route: e => `finished route ${e.id} with ${e.stars} stars`, help: e => `Moss carried them past "${e.at}"`,
  island: e => `SURVIVAL ISLAND, ${e.say}`,
  raid: e => `DEFEND THE CAMP, ${e.say}`,
  hint: e => `asked for hint ${e.n} at "${e.at}"`, use: e => `used ${e.item} on ${e.on}: ${e.ok ? 'it worked' : 'wrong idea'}`, chest: e => `opened the hidden chest in Chapter ${e.n}`, hide: e => e.ok ? 'hid from Sir Clank' : 'was found by Sir Clank, and had to go back to the Great Hall', room: e => `went to the ${e.to}`,
  camp: () => 'went to camp from the map', skip: e => `a grown-up skipped to Chapter ${e.to}`, restart: () => 'started the whole game again', open: e => `opened the game, files from ${e.v}`, away: e => `left the game at ${place(e)}`, back: () => 'came back to the game'
};
const line = (e, from) => `+${two(Math.floor((e.t - from) / 60))}:${two((e.t - from) % 60)} ${(LINE[e.e] || (() => JSON.stringify(e)))(e)}`;

// The first half of the report: everything except the plays themselves.
export function head() {
  const s = summary(), st = state, list = (title, l, f = ([k, n]) => `- ${k}: ${n}`) => l.length ? ['', title, ...l.slice(0, 12).map(f)] : [];
  const out = ['THE EMBER TRAIL: PLAY REPORT', `Made ${when(Date.now() / 1000)}`, '',
    `Chapters finished: ${['done', 'caves', 'fire', 'marsh', 'snow', 'sky', 'sea', 'desert', 'castle', 'train'].flatMap((k, i) => st[k] && !st.skipped.includes(i + 1) ? [i + 1] : []).join(', ') || 'none'}${st.skipped.length ? `. Skipped: ${st.skipped.join(', ')}` : ''}`,
    `Question levels, 1 to 4: maths ${st.learn.levels.maths || 2}, reading ${st.learn.levels.read || 2}`,
    '', `LAST ${DAYS} DAYS`, `Plays: ${s.plays}, ${mins(s.time)} in total`, `Wrong in under 3 seconds, which may be guessing: ${s.quick} of ${s.answers} first answers`, `Pages, signs and speech bubbles: ${s.pages}. Probably skipped: ${s.skipped}. Used Read to me: ${s.heard}`,
    ...(s.fps ? [`Speed: usually ${s.fps} frames a second. 60 is best, and a steady 30 often means that the iPad was in Low Power Mode. Parts with a less sharp picture, to keep up the speed: ${s.soft}`] : []),
    ...list('First answers for each skill, weakest first', s.skills, k => `- ${k.name}: ${k.right} of ${k.of} right${k.secs ? `, usually ${k.secs}s` : ''}${k.heard ? `, Read to me ${k.heard} times` : ''}`),
    ...list('Questions missed most', s.missed), ...list('Where lives were lost', s.lost), ...list('What cost the lives', s.causes), ...list('Words tapped for help', s.words), ...list('Parts that ran slowly', s.slow)];
  const pr = progress(), W = s => `${s[0]} of ${s[1]} right${s[3] ? `, harder ones ${s[2]} of ${s[3]}` : ''}${s[5] ? `, about ${Math.round(s[4] / s[5])}s each` : ''}`;
  if (pr.weeks.length) out.push('', 'WEEK BY WEEK (first answers, weeks start on Monday)', ...pr.weeks.slice(-26).flatMap(w => [`Week of ${w.week}: maths ${W(w.maths)}; reading ${W(w.read)}`, ...Object.entries(w.by).map(([k, s]) => `- ${skill(k)}: ${W(s)}`)]));
  const lv = standings(); out.push(...list('Getting better', pr.better, m => `- ${m.name}: from ${pc(m.from)} to ${pc(m.to)}`), ...list('Slipping', pr.worse, m => `- ${m.name}: from ${pc(m.from)} to ${pc(m.to)}`), ...list('More of the harder questions now, because it goes well', lv.strong, k => `- ${skill(k)}`), ...list('Easier and more often now, to practise', lv.hard, k => `- ${skill(k)}`));
  const old = Object.entries(st.log); if (old.length) out.push('', 'ALL ANSWERS SINCE THE GAME BEGAN (every try, also from before this log)', ...old.map(([k, v]) => `- ${skill(k)}: ${v.right} right, ${v.wrong} wrong`));
  return out.join('\n');
}
export const playText = p => [`PLAY ${when(p[0].t)}, ${mins(span(p))}`, ...p.map(e => line(e, p[0].t))].join('\n');
// The whole report, as plain text. The newest plays come first, and the oldest are left out when it gets too long.
export function report() {
  const out = [head()]; let size = 0, left = 0; const plays = log.plays().reverse().map(playText);
  for (const p of plays) { if (left || size && size + p.length > LONG) { left++; continue; } size += p.length; out.push('', p); }
  if (left) out.push('', `${left} older play${left === 1 ? ' is' : 's are'} not shown.`);
  return out.join('\n') + '\n';
}
