// Música de fondo: un tema épico medieval en Re menor con tambores de guerra, bajo galopante,
// cuerdas en ostinato, golpes de metales y una melodía de violín. Forma A A' B A' que se repite.
// De noche baja el tempo y quedan solo los tambores graves, las cuerdas y una melodía más suave.

const SCHEDULE_AHEAD = 0.3; // segundos que se programan por adelantado
const TICK_MS = 100;
const STEPS_PER_BAR = 8; // corcheas en un compás de 4/4

// `level` compensa que de noche suenan menos instrumentos, para que el volumen sea el mismo que de día.
const MOODS = {
  day: { bpm: 128, leadGain: 0.075, brightness: 1, drums: true, brass: true, level: 1 },
  night: { bpm: 100, leadGain: 0.05, brightness: 0.55, drums: false, brass: false, level: 1.8 }, // ponytail: valor a oído, subir/bajar si no queda parejo
};

// Acordes: fundamental del bajo y notas de cuerdas/metales (MIDI).
const CHORDS = {
  Dm: { bass: 38, tones: [62, 65, 69] },
  Bb: { bass: 34, tones: [62, 65, 70] },
  C: { bass: 36, tones: [60, 64, 67] },
  A: { bass: 33, tones: [61, 64, 69] },
  F: { bass: 41, tones: [60, 65, 69] },
  Gm: { bass: 43, tones: [62, 67, 70] },
};

// Melodía por compás: "nota:duración en corcheas" ("-" es silencio, la duración por defecto es 1).
const SECTION_A = [
  ["Dm", "D5:2 A4 D5 E5 F5:2 E5"],
  ["Bb", "D5:2 C5 Bb4 C5:2 D5:2"],
  ["C", "E5:2 C5 E5 G5:2 F5 E5"],
  ["A", "A4:2 C#5:2 E5:4"],
];
const SECTION_A_ANSWER = [
  ["Dm", "D5:2 A4 D5 E5 F5:2 G5"],
  ["Bb", "A5:2 G5 F5 G5:2 F5 E5"],
  ["A", "E5:2 F5 E5 D5 C#5 E5:2"],
  ["Dm", "D5:6 -:2"],
];
const SECTION_B = [
  ["F", "A5:3 G5 F5:2 A5:2"],
  ["C", "G5:3 F5 E5:2 C5:2"],
  ["Gm", "D5:2 G5:2 Bb5:2 A5 G5"],
  ["A", "A5:6 -:2"],
  ["F", "A5:3 G5 F5:2 C5 F5"],
  ["C", "G5:3 E5 C5:2 E5:2"],
  ["Bb", "F5:2 D5:2 Bb4:2 D5:2"],
  ["A", "E5:4 C#5:2 A4:2"],
];

const NOTE_OFFSETS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function noteToMidi(name) {
  const [, letter, accidental, octave] = name.match(/^([A-G])(#|b)?(\d)$/);
  const shift = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return NOTE_OFFSETS[letter] + shift + (Number(octave) + 1) * 12;
}

function parseBar([chord, melody]) {
  let step = 0;
  const notes = [];
  for (const token of melody.split(" ")) {
    const [name, length = "1"] = token.split(":");
    const steps = Number(length);
    if (name !== "-") notes.push({ step, midi: noteToMidi(name), steps });
    step += steps;
  }
  return { chord: CHORDS[chord], notes };
}

const SONG = [...SECTION_A, ...SECTION_A_ANSWER, ...SECTION_A, ...SECTION_A_ANSWER, ...SECTION_B, ...SECTION_A, ...SECTION_A_ANSWER].map(parseBar);
const PHRASE_BARS = 8;

const midiToHz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

export function createMusic(ctx, output, noise) {
  let timer = null;
  let nextStepTime = 0;
  let step = 0;
  let mood = MOODS.day;

  // Un compresor suave une la mezcla y evita saturar cuando suenan todos los instrumentos.
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -18;
  glue.ratio.value = 3;
  glue.attack.value = 0.01;
  glue.release.value = 0.2;
  const moodLevel = ctx.createGain();
  glue.connect(moodLevel).connect(output);

  const stepSeconds = () => 60 / mood.bpm / 2;

  /** Nota con filtro paso bajo y envolvente; `voices` son [forma de onda, desafinación en cents, nivel]. */
  const note = (midi, time, duration, { voices, gain, attack = 0.01, release = 0.15, cutoff, cutoffEnd = cutoff, vibrato = 0 }) => {
    const end = time + duration;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff * mood.brightness, time);
    filter.frequency.exponentialRampToValueAtTime(cutoffEnd * mood.brightness, end);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(gain, time + attack);
    env.gain.exponentialRampToValueAtTime(gain * 0.6, end);
    env.gain.exponentialRampToValueAtTime(0.0001, end + release);
    filter.connect(env).connect(glue);

    let vibratoDepth = null;
    if (vibrato) {
      const lfo = ctx.createOscillator();
      vibratoDepth = ctx.createGain();
      lfo.frequency.value = 5.5;
      vibratoDepth.gain.setValueAtTime(0, time);
      vibratoDepth.gain.linearRampToValueAtTime(vibrato, time + Math.min(duration, 0.4));
      lfo.connect(vibratoDepth);
      lfo.start(time);
      lfo.stop(end + release);
    }
    for (const [type, detune, level] of voices) {
      const osc = ctx.createOscillator();
      const partial = ctx.createGain();
      osc.type = type;
      osc.frequency.value = midiToHz(midi);
      osc.detune.value = detune;
      vibratoDepth?.connect(osc.detune);
      partial.gain.value = level;
      osc.connect(partial).connect(filter);
      osc.start(time);
      osc.stop(end + release + 0.05);
    }
  };

  /** Ráfaga de ruido filtrado (redoblante, sonajas, platillo). */
  const noiseHit = (time, { type, frequency, q = 1, gain, decay }) => {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, time);
    env.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    source.connect(filter).connect(env).connect(glue);
    source.start(time, Math.random() * 0.5, decay + 0.05);
  };

  // Tambor de guerra: seno grave que cae de tono, con un golpe de ruido para el parche.
  const warDrum = (time, gain, pitch = 90) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.frequency.setValueAtTime(pitch, time);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, time + 0.35);
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(gain, time + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, time + 0.55);
    osc.connect(env).connect(glue);
    osc.start(time);
    osc.stop(time + 0.6);
    noiseHit(time, { type: "bandpass", frequency: 260, gain: gain * 0.5, decay: 0.08 });
  };

  const scheduleDrums = (stepInBar, isFillBar, isPhraseStart, time) => {
    if (!mood.drums) {
      if (stepInBar % 4 === 0) warDrum(time, stepInBar === 0 ? 0.32 : 0.2);
      return;
    }
    if (isPhraseStart && stepInBar === 0) noiseHit(time, { type: "highpass", frequency: 5000, gain: 0.07, decay: 1.4 });
    // Redoble de toms en semicorcheas al cerrar cada frase.
    if (isFillBar && stepInBar >= 4) {
      const half = stepSeconds() / 2;
      warDrum(time, 0.3, 150 - (stepInBar - 4) * 16);
      warDrum(time + half, 0.26, 142 - (stepInBar - 4) * 16);
      return;
    }
    if ([0, 3, 4, 6].includes(stepInBar)) warDrum(time, stepInBar === 0 ? 0.42 : 0.3);
    if (stepInBar === 2 || stepInBar === 6) {
      noiseHit(time, { type: "bandpass", frequency: 1700, q: 0.8, gain: 0.16, decay: 0.16 });
    }
    noiseHit(time, { type: "highpass", frequency: 7000, gain: stepInBar % 2 ? 0.045 : 0.025, decay: 0.05 });
  };

  const scheduleStep = (time) => {
    const barIndex = Math.floor(step / STEPS_PER_BAR) % SONG.length;
    const stepInBar = step % STEPS_PER_BAR;
    const { chord, notes } = SONG[barIndex];
    const unit = stepSeconds();

    scheduleDrums(stepInBar, barIndex % PHRASE_BARS === PHRASE_BARS - 1, barIndex % PHRASE_BARS === 0, time);

    // Bajo galopante: fundamental con saltos de octava y quinta.
    const bassPattern = [0, null, 0, 0, 12, null, 0, 7];
    const interval = bassPattern[stepInBar];
    if (interval !== null) {
      note(chord.bass + interval, time, unit * 0.8, { voices: [["sawtooth", 0, 1], ["square", -1200, 0.5]], gain: 0.07, cutoff: 700, cutoffEnd: 300 });
    }

    // Cuerdas en ostinato: arpegio corto del acorde una octava abajo.
    const tone = chord.tones[[0, 2, 1, 2, 0, 2, 1, 2][stepInBar]] - 12;
    note(tone, time, unit * 0.6, { voices: [["sawtooth", -7, 0.6], ["sawtooth", 7, 0.6]], gain: 0.035, cutoff: 1800, cutoffEnd: 900 });

    if (stepInBar === 0) {
      // Colchón de cuerdas sostenido durante todo el compás.
      for (const pad of chord.tones) {
        note(pad - 12, time, unit * STEPS_PER_BAR, { voices: [["sawtooth", -9, 0.5], ["sawtooth", 9, 0.5]], gain: 0.016, attack: 0.35, release: 0.6, cutoff: 1100 });
      }
      // Golpe de metales que marca cada compás.
      if (mood.brass) {
        for (const brass of [...chord.tones, chord.bass + 12]) {
          note(brass, time, unit * 1.6, { voices: [["sawtooth", 0, 1], ["sawtooth", 5, 0.4]], gain: 0.024, attack: 0.02, cutoff: 3200, cutoffEnd: 700 });
        }
      }
    }

    // Melodía principal: violín con vibrato que aparece al sostener la nota.
    for (const melody of notes) {
      if (melody.step !== stepInBar) continue;
      note(melody.midi, time, unit * melody.steps * 0.92, {
        voices: [["sawtooth", 0, 0.7], ["triangle", 1200, 0.25], ["square", 4, 0.15]],
        gain: mood.leadGain,
        attack: 0.03,
        release: 0.2,
        cutoff: 3400,
        cutoffEnd: 2200,
        vibrato: 18,
      });
    }
    step++;
  };

  const tick = () => {
    while (nextStepTime < ctx.currentTime + SCHEDULE_AHEAD) {
      scheduleStep(nextStepTime);
      nextStepTime += stepSeconds();
    }
  };

  return {
    start() {
      if (timer) return;
      step = 0;
      nextStepTime = ctx.currentTime + 0.3;
      timer = setInterval(tick, TICK_MS);
    },
    stop() {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    },
    setNight(night) {
      mood = night ? MOODS.night : MOODS.day;
      moodLevel.gain.setTargetAtTime(mood.level, ctx.currentTime, 0.5);
    },
  };
}
