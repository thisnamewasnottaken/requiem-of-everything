const { document } = globalThis;

const piano = [
  [0, 0, .62], [1, .32, .62], [2, .64, .65], [3, .96, 1.8],
  [1, 1.44, 1.25], [2, 1.52, 1.17], [0, 1.6, 1.09],
];
const choir = [[0, 0, 2.45], [1, 0, 2.45], [2, 0, 2.45], [3, 0, 2.45]];
const pianoPitches = [52, 57, 64, 69];
const choirPitches = [48, 55, 64, 72];
const clips = {
  'piano-current': {
    notes: piano, pitches: pianoPitches, level: 1.772,
    samples: [['../piano/F3.mp3', 53, -5], ['../piano/A3.mp3', 57],
      ['../piano/F4.mp3', 65], ['../piano/A4.mp3', 69, 5]],
  },
  'piano-candidate': {
    notes: piano, pitches: pianoPitches, level: .359,
    samples: [['./media/steinway-52.mp3', 52], ['./media/steinway-58.mp3', 58],
      ['./media/steinway-64.mp3', 64, -5], ['./media/steinway-70.mp3', 70, -5]],
  },
  'choir-current': {
    notes: choir, pitches: choirPitches, level: .203,
    samples: [['../choir/C3.mp3', 48, -55], ['../choir/G3.mp3', 55, 30],
      ['../choir/E4.mp3', 64, -20], ['../choir/C5.mp3', 72, 15]],
  },
  'choir-candidate': {
    notes: choir, pitches: choirPitches, level: .286,
    samples: [['./media/choir-b.mp3', 48, -30], ['./media/choir-t.mp3', 54, -25],
      ['./media/choir-a.mp3', 64, 10], ['./media/choir-s.mp3', 72, 5]],
  },
};

const status = document.querySelector('#status');
const cache = new Map();
const voices = new Set();
let context;
let selection = 0;

function stop() {
  selection++;
  for (const source of voices) source.stop();
  voices.clear();
}

function load(path) {
  if (!cache.has(path)) {
    cache.set(path, globalThis.fetch(new globalThis.URL(path, import.meta.url)).then(async response => {
      if (!response.ok) throw new Error(`Sample request returned ${response.status}`);
      return context.decodeAudioData(await response.arrayBuffer());
    }).catch(error => {
      cache.delete(path);
      throw error;
    }));
  }
  return cache.get(path);
}

async function play(clip, label) {
  stop();
  const selected = selection;
  status.textContent = `Loading: ${label}`;
  try {
    context ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    const [, ...buffers] = await Promise.all([context.resume(), ...clip.samples.map(([path]) => load(path))]);
    if (selected !== selection) return;

      const start = context.currentTime + .02;
    for (const [voice, delay, duration] of clip.notes) {
      const source = context.createBufferSource();
      const gain = context.createGain();
      const when = start + delay;
      const end = when + duration;
      const [, anchor, cents = 0] = clip.samples[voice];
      source.buffer = buffers[voice];
      source.playbackRate.value = 2 ** ((clip.pitches[voice] - anchor - cents / 100) / 12);
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(clip.level, when + .01);
      gain.gain.setValueAtTime(clip.level, end - .15);
      gain.gain.linearRampToValueAtTime(0, end);
      source.connect(gain).connect(context.destination);
      voices.add(source);
      source.addEventListener('ended', () => {
        voices.delete(source);
        if (selected === selection && !voices.size) status.textContent = 'Ready.';
      }, { once: true });
      source.start(when);
      source.stop(end);
    }
    status.textContent = `Playing: ${label}`;
  } catch {
    if (selected !== selection) return;
    stop();
    status.textContent = 'Audio could not play. Try again.';
  }
}

for (const button of document.querySelectorAll('[data-clip]')) {
  button.addEventListener('click', () => play(clips[button.dataset.clip], button.textContent.trim()));
}
document.querySelector('#stop').addEventListener('click', () => {
  stop();
  status.textContent = 'Stopped.';
});
