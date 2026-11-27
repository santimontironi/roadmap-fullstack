// Música de fondo generativa de inspiración medieval: un bordón grave y un laúd sintetizado
// que improvisa en Re dórico sobre una progresión de acordes. Nunca se repite exactamente.

const SCHEDULE_AHEAD = 0.3; // segundos que se programan por adelantado
const TICK_MS = 100;
const BEATS_PER_CHORD = 16;

// Progresión i – VII – III – IV en Re dórico (Rem, Do, Fa, Sol), como números MIDI de cada acorde.
const PROGRESSION = [
  [62, 65, 69],
  [60, 64, 67],
  [65, 69, 72],
  [67, 71, 74],
];
const SCALE = [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81]; // Re dórico, dos octavas

const MOODS = {
  day: { beat: 0.42, density: 0.72, octave: 0, brightness: 3200 },
  night: { beat: 0.62, density: 0.42, octave: -12, brightness: 1800 },
};

const midiToHz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

export function createMusic(ctx, output) {
  let timer = null;
  let drone = null;
  let nextBeatTime = 0;
  let beat = 0;
  let melodyIndex = 4;
  let mood = MOODS.day;

  // Cuerda pulsada: ataque inmediato, brillo que se apaga y caída larga.
  const pluck = (midi, time, gain, length = 1.8) => {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(mood.brightness, time);
    filter.frequency.exponentialRampToValueAtTime(500, time + length * 0.6);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(gain, time + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, time + length);
    filter.connect(env).connect(output);

    for (const [type, ratio, level] of [["triangle", 1, 1], ["sine", 2, 0.35], ["sawtooth", 1, 0.08]]) {
      const osc = ctx.createOscillator();
      const partial = ctx.createGain();
      osc.type = type;
      osc.frequency.value = midiToHz(midi) * ratio;
      partial.gain.value = level;
      osc.connect(partial).connect(filter);
      osc.start(time);
      osc.stop(time + length + 0.05);
    }
  };

  const startDrone = () => {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 380;
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.value = 0.05;
    lfoDepth.gain.value = 140;
    lfo.connect(lfoDepth).connect(filter.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + 4);
    filter.connect(gain).connect(output);

    const oscillators = [38, 45, 50].map((midi, i) => {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = midiToHz(midi);
      osc.detune.value = (i - 1) * 6; // leve desafinación para un sonido más cálido
      osc.connect(filter);
      osc.start();
      return osc;
    });
    lfo.start();
    return { gain, nodes: [...oscillators, lfo] };
  };

  // Elige la próxima nota: paso a paso por la escala, con preferencia por las notas del acorde.
  const nextMelodyNote = (chord) => {
    melodyIndex = Math.min(SCALE.length - 1, Math.max(0, melodyIndex + Math.round((Math.random() - 0.5) * 4)));
    const candidate = SCALE[melodyIndex];
    if (Math.random() < 0.55) {
      const chordTone = chord.reduce((best, note) => {
        const shifted = note + 12 * Math.round((candidate - note) / 12);
        return Math.abs(shifted - candidate) < Math.abs(best - candidate) ? shifted : best;
      }, chord[0]);
      return chordTone;
    }
    return candidate;
  };

  const scheduleBeat = (time) => {
    const chord = PROGRESSION[Math.floor(beat / BEATS_PER_CHORD) % PROGRESSION.length];
    const beatInChord = beat % BEATS_PER_CHORD;

    // Arpegio grave al comenzar cada acorde.
    if (beatInChord === 0) {
      chord.forEach((note, i) => pluck(note - 24 + mood.octave, time + i * mood.beat * 0.5, 0.11, 3.2));
    }
    // Melodía en los demás tiempos, con silencios para que respire.
    if (beatInChord > 1 && Math.random() < mood.density) {
      pluck(nextMelodyNote(chord) + mood.octave, time, 0.08 + Math.random() * 0.03);
    }
    beat++;
  };

  const tick = () => {
    while (nextBeatTime < ctx.currentTime + SCHEDULE_AHEAD) {
      scheduleBeat(nextBeatTime);
      nextBeatTime += mood.beat;
    }
  };

  return {
    start() {
      if (timer) return;
      drone = startDrone();
      nextBeatTime = ctx.currentTime + 0.5;
      timer = setInterval(tick, TICK_MS);
    },
    stop(fadeSeconds = 0.6) {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
      const { gain, nodes } = drone;
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setTargetAtTime(0.0001, ctx.currentTime, fadeSeconds / 3);
      for (const node of nodes) node.stop(ctx.currentTime + fadeSeconds * 2);
      drone = null;
    },
    setNight(night) {
      mood = night ? MOODS.night : MOODS.day;
    },
  };
}
