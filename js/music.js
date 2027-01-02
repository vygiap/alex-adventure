// Original background music, played note by note, so there are no sound files to load.
// Each bar has 8 half-beats. 0 is a rest. Numbers are piano keys (60 is middle C).
const C = [60, 64, 67], G = [55, 59, 62], Am = [57, 60, 64], F = [53, 57, 60], D = [62, 66, 69], A = [57, 61, 64], Bm = [59, 62, 66], G2 = [55, 59, 62], Dm = [62, 65, 69], E = [56, 59, 64], Em = [55, 59, 64];
const SONGS = {
  camp: { bpm: 92, drums: 0, lead: 'triangle', chords: [C, G, Am, F, C, G, F, G, Am, F, C, G, Am, F, G, C], tune: [
    [76, 0, 79, 0, 76, 0, 72, 0], [74, 0, 0, 71, 0, 74, 0, 0], [72, 0, 76, 0, 81, 0, 79, 0], [77, 0, 0, 76, 0, 72, 0, 0],
    [79, 0, 76, 0, 72, 0, 76, 0], [74, 0, 79, 0, 0, 0, 77, 0], [81, 0, 77, 0, 72, 0, 77, 0], [74, 0, 0, 0, 67, 0, 71, 0],
    [72, 0, 0, 0, 69, 0, 0, 0], [72, 0, 0, 0, 77, 0, 0, 0], [76, 0, 0, 74, 72, 0, 0, 0], [71, 0, 0, 0, 74, 0, 0, 0],
    [72, 0, 76, 0, 0, 0, 81, 0], [77, 0, 0, 0, 72, 0, 0, 0], [74, 0, 71, 0, 67, 0, 71, 0], [72, 0, 0, 0, 0, 0, 0, 0]] },
  course: { bpm: 128, drums: 1, lead: 'square', chords: [D, A, Bm, G2, D, A, G2, A, Bm, G2, D, A, Bm, G2, A, D], tune: [
    [78, 0, 78, 81, 0, 78, 74, 0], [76, 0, 76, 81, 0, 76, 73, 0], [74, 0, 74, 78, 0, 74, 71, 0], [79, 0, 78, 76, 74, 0, 71, 0],
    [78, 0, 81, 0, 86, 0, 81, 0], [85, 0, 81, 0, 76, 0, 81, 0], [83, 0, 79, 0, 74, 76, 79, 0], [81, 0, 76, 0, 81, 0, 0, 0],
    [78, 0, 0, 74, 0, 0, 78, 0], [79, 0, 0, 74, 0, 0, 79, 0], [81, 0, 0, 78, 0, 0, 74, 0], [76, 0, 0, 73, 0, 0, 76, 0],
    [78, 0, 74, 0, 71, 0, 74, 0], [71, 74, 79, 0, 78, 76, 74, 0], [76, 0, 73, 0, 76, 0, 81, 0], [74, 0, 78, 0, 74, 0, 0, 0]] },
  night: { bpm: 74, drums: 0, lead: 'sine', chords: [Am, Am, F, C, Dm, Am, E, E], tune: [
    [76, 0, 0, 0, 0, 0, 81, 0], [79, 0, 76, 0, 0, 0, 0, 0], [77, 0, 0, 0, 72, 0, 0, 0], [76, 0, 0, 0, 0, 0, 0, 0],
    [74, 0, 0, 0, 77, 0, 81, 0], [76, 0, 0, 0, 0, 0, 72, 0], [71, 0, 0, 0, 76, 0, 0, 0], [80, 0, 0, 0, 0, 0, 0, 0]] },
  nightrun: { bpm: 116, drums: 1, lead: 'triangle', chords: [Am, F, C, G, Am, F, Dm, E, Am, Em, F, C, Dm, Am, E, Am], tune: [
    [69, 0, 72, 0, 76, 0, 72, 0], [77, 0, 76, 0, 72, 0, 69, 0], [76, 0, 79, 0, 76, 0, 72, 0], [74, 0, 0, 71, 0, 0, 67, 0],
    [69, 0, 72, 0, 76, 0, 81, 0], [81, 0, 77, 0, 72, 0, 77, 0], [74, 0, 77, 0, 81, 0, 77, 0], [76, 0, 0, 71, 0, 0, 68, 0],
    [81, 0, 0, 0, 76, 0, 0, 0], [79, 0, 0, 0, 76, 0, 0, 0], [77, 0, 0, 0, 72, 0, 0, 0], [76, 0, 0, 0, 79, 0, 0, 0],
    [77, 0, 74, 0, 69, 0, 74, 0], [76, 0, 72, 0, 69, 0, 72, 0], [71, 0, 74, 0, 76, 0, 80, 0], [81, 0, 0, 0, 0, 0, 0, 0]] },
  caves: { bpm: 104, drums: 1, lead: 'sine', chords: [Em, C, G, D, Em, C, Am, Bm], tune: [
    [71, 0, 0, 76, 0, 0, 79, 0], [78, 0, 76, 0, 0, 0, 72, 0], [74, 0, 0, 79, 0, 0, 83, 0], [81, 0, 78, 0, 0, 0, 74, 0],
    [76, 0, 79, 0, 83, 0, 79, 0], [84, 0, 83, 0, 79, 0, 76, 0], [72, 0, 76, 0, 81, 0, 76, 0], [78, 0, 74, 0, 71, 0, 0, 0]] },
  fire: { bpm: 126, drums: 1, lead: 'square', chords: [Am, Am, F, G, Am, C, F, Em], tune: [
    [69, 0, 69, 72, 0, 69, 76, 0], [74, 0, 72, 0, 69, 0, 67, 0], [65, 0, 69, 0, 72, 0, 69, 0], [67, 0, 71, 0, 74, 0, 71, 0],
    [76, 0, 76, 72, 0, 69, 72, 0], [79, 0, 76, 0, 72, 0, 67, 0], [77, 0, 76, 0, 72, 0, 69, 0], [71, 0, 67, 0, 64, 0, 0, 0]] },
  marsh: { bpm: 100, drums: 1, lead: 'triangle', chords: [Dm, Dm, Am, Am, F, C, E, Am], tune: [
    [74, 0, 0, 77, 0, 0, 81, 0], [79, 0, 77, 0, 74, 0, 0, 0], [76, 0, 0, 72, 0, 0, 69, 0], [72, 0, 76, 0, 0, 0, 0, 0],
    [77, 0, 0, 72, 0, 0, 69, 0], [76, 0, 79, 0, 76, 0, 72, 0], [71, 0, 0, 74, 0, 0, 68, 0], [69, 0, 0, 0, 0, 0, 0, 0]] },
  snow: { bpm: 118, drums: 1, lead: 'triangle', chords: [G, D, Em, C, G, D, C, D], tune: [
    [79, 0, 83, 0, 86, 0, 83, 0], [81, 0, 78, 0, 74, 0, 78, 0], [79, 0, 0, 76, 0, 79, 83, 0], [84, 0, 83, 0, 79, 0, 76, 0],
    [79, 83, 86, 0, 91, 0, 86, 0], [90, 0, 86, 0, 81, 0, 78, 0], [76, 0, 79, 0, 84, 0, 79, 0], [81, 0, 78, 0, 74, 0, 0, 0]] },
  sky: { bpm: 112, drums: 1, lead: 'triangle', chords: [F, C, G, Am, F, C, Dm, G], tune: [
    [77, 0, 81, 0, 84, 0, 0, 81], [79, 0, 0, 76, 0, 0, 84, 0], [83, 0, 79, 0, 74, 0, 79, 0], [81, 0, 0, 0, 76, 0, 72, 0],
    [77, 0, 81, 0, 84, 0, 89, 0], [88, 0, 84, 0, 79, 0, 0, 0], [81, 0, 77, 0, 74, 0, 77, 0], [79, 0, 0, 74, 0, 0, 0, 0]] },
  sea: { bpm: 106, drums: 1, lead: 'sine', chords: [C, Em, F, G, Am, F, Dm, G], tune: [
    [76, 0, 0, 79, 0, 0, 84, 0], [83, 0, 79, 0, 76, 0, 0, 0], [77, 0, 0, 81, 0, 0, 84, 0], [86, 0, 83, 0, 79, 0, 0, 0],
    [84, 0, 81, 0, 76, 0, 81, 0], [77, 0, 81, 0, 84, 0, 0, 0], [74, 0, 77, 0, 81, 0, 77, 0], [79, 0, 0, 74, 0, 71, 0, 0]] },
  desert: { bpm: 110, drums: 1, lead: 'triangle', chords: [E, F, E, Dm, Am, G, F, E], tune: [
    [76, 0, 77, 0, 80, 0, 77, 0], [81, 0, 0, 80, 77, 0, 0, 0], [76, 0, 0, 80, 0, 83, 80, 0], [81, 0, 77, 0, 74, 0, 0, 0],
    [84, 0, 83, 81, 0, 0, 76, 0], [79, 0, 83, 0, 79, 0, 74, 0], [77, 0, 76, 0, 77, 0, 81, 0], [80, 0, 77, 0, 76, 0, 0, 0]] },
  castle: { bpm: 84, drums: 0, lead: 'triangle', chords: [Dm, Dm, Am, Am, F, Dm, E, Am], tune: [
    [74, 0, 0, 0, 69, 0, 0, 0], [77, 0, 76, 0, 74, 0, 0, 0], [72, 0, 0, 0, 76, 0, 0, 0], [69, 0, 0, 0, 0, 0, 0, 0],
    [77, 0, 0, 0, 81, 0, 0, 0], [79, 0, 77, 0, 74, 0, 0, 0], [76, 0, 0, 0, 68, 0, 71, 0], [69, 0, 0, 0, 0, 0, 0, 0]] },
  train: { bpm: 136, drums: 1, lead: 'triangle', chords: [G, G, C, G, Em, C, D, D], tune: [
    [67, 0, 71, 74, 0, 71, 74, 0], [79, 0, 78, 79, 0, 74, 71, 0], [72, 0, 76, 79, 0, 76, 79, 0], [78, 0, 74, 0, 71, 0, 74, 0],
    [76, 0, 79, 83, 0, 79, 76, 0], [79, 0, 76, 72, 0, 76, 79, 0], [81, 0, 78, 74, 0, 78, 81, 0], [78, 0, 76, 74, 0, 0, 0, 0]] },
  worm: { bpm: 134, drums: 1, lead: 'square', chords: [E, E, F, F, E, Dm, F, E], tune: [
    [64, 0, 64, 65, 0, 64, 68, 0], [71, 0, 69, 0, 68, 0, 65, 0], [65, 0, 65, 69, 0, 65, 72, 0], [71, 0, 69, 0, 65, 0, 0, 0],
    [76, 0, 0, 77, 0, 76, 71, 0], [74, 0, 69, 0, 65, 0, 69, 0], [72, 0, 77, 0, 76, 0, 72, 0], [71, 0, 68, 0, 64, 0, 0, 0]] },
  octo: { bpm: 138, drums: 1, lead: 'square', chords: [Dm, Dm, Am, E, Dm, F, E, Am], tune: [
    [62, 0, 65, 0, 69, 0, 65, 0], [68, 0, 69, 0, 65, 0, 62, 0], [64, 0, 69, 0, 72, 0, 69, 0], [71, 0, 68, 0, 64, 0, 68, 0],
    [74, 0, 0, 77, 0, 74, 69, 0], [72, 0, 77, 0, 81, 0, 77, 0], [76, 0, 75, 0, 76, 0, 80, 0], [81, 0, 76, 0, 69, 0, 0, 0]] },
  giant: { bpm: 132, drums: 1, lead: 'square', chords: [Am, Am, F, G, Am, Dm, E, Am], tune: [
    [57, 0, 57, 0, 60, 0, 64, 0], [63, 0, 64, 0, 60, 0, 57, 0], [65, 0, 65, 0, 69, 0, 72, 0], [71, 0, 67, 0, 62, 0, 67, 0],
    [69, 69, 0, 69, 72, 0, 76, 0], [74, 0, 77, 0, 74, 0, 69, 0], [76, 0, 75, 0, 76, 0, 68, 0], [69, 0, 0, 64, 57, 0, 0, 0]] },
  boss: { bpm: 140, drums: 1, lead: 'square', chords: [Em, Em, C, D, Em, Em, Am, Bm], tune: [
    [64, 0, 64, 67, 0, 64, 71, 0], [70, 0, 69, 0, 67, 0, 64, 0], [72, 0, 72, 67, 0, 64, 67, 0], [74, 0, 72, 0, 69, 0, 66, 0],
    [76, 0, 76, 71, 0, 67, 71, 0], [79, 0, 78, 0, 76, 0, 71, 0], [72, 0, 76, 0, 72, 0, 69, 0], [71, 0, 74, 0, 78, 0, 0, 0]] }
};
const hz = n => 440 * 2 ** ((n - 69) / 12);

export class Music {
  constructor() { this.name = null; this.i = 0; this.at = 0; this.level = 1; }
  // ac: the audio context, made after the first tap because iPads insist on it.
  start(ac, out = ac.destination) {
    if (this.ac) return; this.ac = ac; this.out = ac.createGain(); this.out.gain.value = 0; this.out.connect(out);
    const n = ac.createBuffer(1, ac.sampleRate * .08, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; this.noise = n;
    this.fade(); this.live = !(window.OfflineAudioContext && ac instanceof OfflineAudioContext); if (this.live) setInterval(() => this.fill(ac.currentTime + .35), 110);
  }
  play(name) { if (this.name === name) return; this.name = name; this.i = 0; if (this.ac) { this.at = this.ac.currentTime + .25; this.dip(); } }
  dip() { const g = this.bus; if (g) { g.gain.setTargetAtTime(0, this.ac.currentTime, .12); setTimeout(() => g.disconnect(), 1500); } this.bus = this.ac.createGain(); this.bus.connect(this.out); }
  // Softer while reading, silent when switched off.
  fade(level = this.level) { this.level = level; if (this.ac) this.out.gain.setTargetAtTime(this.on === false ? 0 : .8 * level, this.ac.currentTime, .25); }
  fill(until) {
    const s = SONGS[this.name]; if (!s || this.on === false || (this.live && this.ac.state !== 'running')) { this.at = 0; return; }
    if (!this.bus) this.dip(); if (this.at < this.ac.currentTime) this.at = this.ac.currentTime + .05;
    const half = 30 / s.bpm;
    while (this.at < until) {
      const bars = s.chords.length, bar = Math.floor(this.i / 8) % bars, k = this.i % 8, ch = s.chords[bar], round = Math.floor(this.i / 8 / bars) % 3, t = this.at;
      const m = s.tune[bar][k]; if (m && round < 2) this.note(m - (round === 1 ? 12 : 0), t, half * 2.4, s.lead, s.lead === 'square' ? .07 : .2);
      if (s.drums) { if (k % 4 === 0) this.note(ch[0] - 24 + (k === 4 ? 7 : 0), t, half * 1.6, 'triangle', .34); if (k % 2) ch.forEach(n => this.note(n, t, half * .8, 'triangle', .055)); this.hit(t, k % 4 === 2 ? .2 : .06, k % 4 === 2 ? 1800 : 7000); }
      else { if (k === 0) this.note(ch[0] - 24, t, half * 7, 'triangle', .26); this.note(ch[[0, 1, 2, 1, 0, 1, 2, 1][k]] + (k > 3 ? 12 : 0) - 0, t, half * 2.2, 'triangle', s.lead === 'sine' ? .05 : .085); }
      this.at += half; this.i++;
    }
  }
  note(n, t, len, type, vol) { const a = this.ac, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = hz(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(this.bus); o.start(t); o.stop(t + len + .02); }
  hit(t, vol, f) { const a = this.ac, s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.noise; q.type = 'highpass'; q.frequency.value = f; g.gain.value = vol; s.connect(q).connect(g).connect(this.bus); s.start(t); }
}
export const SONG_NAMES = Object.keys(SONGS);
