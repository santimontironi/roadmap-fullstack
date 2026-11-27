import { createMusic } from "./music.js";

// Audio sintetizado con Web Audio API: efectos y música se generan en el navegador, sin archivos.
// El contexto de audio se crea recién con un gesto del usuario, como exigen los navegadores.

const LEVELS = { master: 0.8, music: 0.32, sfx: 0.55 };
const FADE_SECONDS = 0.6;

function createReverb(ctx, seconds = 2.6) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

function createNoiseBuffer(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

// Un tono con envolvente de ataque rápido y caída exponencial.
function tone(ctx, output, { type = "sine", freq, freqEnd, start, duration, gain, attack = 0.005 }) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, start + duration);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(env).connect(output);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

function noiseBurst(ctx, output, noise, { start, duration, gain, filter = "bandpass", from, to = from, q = 1 }) {
  const source = ctx.createBufferSource();
  const band = ctx.createBiquadFilter();
  const env = ctx.createGain();
  source.buffer = noise;
  band.type = filter;
  band.Q.value = q;
  band.frequency.setValueAtTime(from, start);
  band.frequency.exponentialRampToValueAtTime(to, start + duration);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.exponentialRampToValueAtTime(gain, start + duration * 0.25);
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(band).connect(env).connect(output);
  source.start(start);
  source.stop(start + duration + 0.05);
}

// Catálogo de efectos. Cada uno recibe el contexto, la salida y el instante de inicio.
const EFFECTS = {
  // Clic en un edificio: golpe de madera y campana.
  select(ctx, out, noise, t) {
    noiseBurst(ctx, out, noise, { start: t, duration: 0.07, gain: 0.35, from: 900, q: 3 });
    tone(ctx, out, { type: "sine", freq: 880, start: t, duration: 1.3, gain: 0.22 });
    tone(ctx, out, { type: "sine", freq: 1318.5, start: t + 0.01, duration: 0.9, gain: 0.08 });
    tone(ctx, out, { type: "triangle", freq: 440, start: t, duration: 0.8, gain: 0.1 });
  },
  // Botones y secciones: un toque corto y suave.
  click(ctx, out, noise, t) {
    tone(ctx, out, { type: "triangle", freq: 1250, freqEnd: 820, start: t, duration: 0.09, gain: 0.12 });
  },
  // Abrir el códice: hoja de pergamino que pasa.
  open(ctx, out, noise, t) {
    noiseBurst(ctx, out, noise, { start: t, duration: 0.32, gain: 0.22, from: 450, to: 2600, q: 0.8 });
  },
  // Viajar a una región: ráfaga de viento grave.
  travel(ctx, out, noise, t) {
    noiseBurst(ctx, out, noise, { start: t, duration: 0.9, gain: 0.16, filter: "lowpass", from: 300, to: 1100, q: 0.5 });
  },
  // Interruptores de configuración.
  toggle(ctx, out, noise, t) {
    tone(ctx, out, { type: "sine", freq: 660, start: t, duration: 0.08, gain: 0.12 });
    tone(ctx, out, { type: "sine", freq: 990, start: t + 0.06, duration: 0.1, gain: 0.1 });
  },
  // Tecnología completada: arpegio de campanas (Re mayor).
  complete(ctx, out, noise, t) {
    [587.33, 739.99, 880, 1174.66].forEach((freq, i) => {
      tone(ctx, out, { type: "sine", freq, start: t + i * 0.09, duration: 1.4, gain: 0.16 });
      tone(ctx, out, { type: "triangle", freq: freq / 2, start: t + i * 0.09, duration: 0.6, gain: 0.05 });
    });
  },
};

export function createAudioManager({ music: musicEnabled, sfx: sfxEnabled, night }) {
  const state = { music: musicEnabled, sfx: sfxEnabled, night };
  let ctx = null;
  let buses = null;
  let music = null;
  let noise = null;

  const fade = (param, value) => {
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(value, ctx.currentTime, FADE_SECONDS / 3);
  };

  const build = () => {
    ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = LEVELS.master;
    master.connect(ctx.destination);

    const reverb = createReverb(ctx);
    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = 0.45;
    reverb.connect(reverbReturn).connect(master);

    const musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(master);
    musicBus.connect(reverb);

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = state.sfx ? LEVELS.sfx : 0;
    sfxBus.connect(master);
    const sfxSend = ctx.createGain();
    sfxSend.gain.value = 0.25;
    sfxBus.connect(sfxSend).connect(reverb);

    buses = { musicBus, sfxBus };
    noise = createNoiseBuffer(ctx);
    music = createMusic(ctx, musicBus);
    music.setNight(state.night);

    // Sin pestaña visible no hace falta seguir generando audio.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) ctx.suspend();
      else ctx.resume();
    });
  };

  const applyMusic = () => {
    if (!ctx) return;
    if (state.music) {
      music.start();
      fade(buses.musicBus.gain, LEVELS.music);
    } else {
      fade(buses.musicBus.gain, 0);
      music.stop(FADE_SECONDS);
    }
  };

  return {
    /** Debe llamarse dentro de un gesto del usuario (clic o tecla). */
    unlock() {
      if (!ctx) {
        try {
          build();
        } catch (error) {
          console.warn("El navegador no permitió iniciar el audio.", error);
          return;
        }
      }
      ctx.resume();
      applyMusic();
    },
    play(name) {
      if (!ctx || !state.sfx || !EFFECTS[name]) return;
      EFFECTS[name](ctx, buses.sfxBus, noise, ctx.currentTime + 0.01);
    },
    setMusic(enabled) {
      state.music = enabled;
      applyMusic();
    },
    setSfx(enabled) {
      state.sfx = enabled;
      if (ctx) fade(buses.sfxBus.gain, enabled ? LEVELS.sfx : 0);
    },
    setNight(value) {
      state.night = value;
      music?.setNight(value);
    },
  };
}
