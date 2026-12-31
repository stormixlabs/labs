import lettersUrl from './letters.bin?url';
import moduleUrl from './lab.wasm?url';

interface Lab {
  memory: WebAssembly.Memory;
  __wasm_call_ctors?(): void;
  blood_alloc(size: number, align: number): number;
  blood_free(pointer: number, size: number): void;
  lab_open(): bigint;
  lab_letters(id: bigint, pointer: number, length: number): number;
  lab_rest(id: bigint, stop: number): number;
  lab_frame(
    id: bigint, w: number, h: number, dt: number, stop: number, x: number, y: number, over: number, dot: number, pointer: number, length: number,
  ): number;
}

const recordings = import.meta.glob<string>('./sounds/*.mp3', { eager: true, query: '?url', import: 'default' });

/** The recordings for each cue in the order of bench/sound.blood, how loud they play and the shortest wait between two. */
const SOUNDS = [
  { takes: ['knock-1', 'knock-2'], gain: 0.5, wait: 0.05 },
  { takes: ['part-1', 'part-2'], gain: 0.4, wait: 0.04 },
  { takes: ['key-1', 'key-2'], gain: 0.22, wait: 0.03 },
  { takes: ['send'], gain: 0.4, wait: 0.2 },
  { takes: ['dots'], gain: 0.26, wait: 0.6 },
  { takes: ['pick'], gain: 0.45, wait: 0.2 },
  { takes: ['thread'], gain: 0.22, wait: 0.5 },
  { takes: ['pen'], gain: 0.28, wait: 0.8 },
  { takes: ['wall'], gain: 0.6, wait: 0.1 },
  { takes: ['paper'], gain: 0.32, wait: 0.3 },
  { takes: ['flight'], gain: 0.2, wait: 0.9 },
];

async function start(stage: HTMLElement, toggle: HTMLButtonElement) {
  const get = async (url: string) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url} answered ${response.status}`);
    return response.arrayBuffer();
  };
  const [code, letters] = await Promise.all([get(moduleUrl), get(lettersUrl)]);
  const { instance } = await WebAssembly.instantiate(code, {});
  const lab = instance.exports as unknown as Lab;
  lab.__wasm_call_ctors?.();

  const reserve = (size: number) => {
    const pointer = lab.blood_alloc(size, 16) >>> 0;
    if (!pointer) throw new Error('The bench ran out of memory');
    return pointer;
  };
  const id = lab.lab_open();
  const letterPointer = reserve(letters.byteLength);
  new Uint8Array(lab.memory.buffer, letterPointer, letters.byteLength).set(new Uint8Array(letters));
  lab.lab_letters(id, letterPointer, letters.byteLength);
  lab.blood_free(letterPointer, letters.byteLength);

  const canvas = stage.querySelector('canvas')!;
  const context = canvas.getContext('2d')!;
  const world = stage.parentElement!;
  const stops = [...world.querySelectorAll<HTMLElement>('.stop')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0.5, y: 0.5, over: 0 };
  let [w, h, pixels, last, handle] = [0, 0, 0, 0, 0];
  /** Screen pixels along one canvas pixel. It grows on large or slow screens. */
  let coarse = 1;
  let slow = 0;

  function resize() {
    const ratio = devicePixelRatio;
    const step = Math.max(coarse, Math.ceil(Math.sqrt((stage.clientWidth * stage.clientHeight * ratio ** 2) / 1.7e6)));
    const nw = Math.ceil((stage.clientWidth * ratio) / step);
    const nh = Math.ceil((stage.clientHeight * ratio) / step);
    if (nw !== w || nh !== h) {
      if (pixels) lab.blood_free(pixels, w * h * 4);
      w = canvas.width = nw;
      h = canvas.height = nh;
      pixels = reserve(w * h * 4);
      canvas.style.width = `${(w * step) / ratio}px`;
      canvas.style.height = `${(h * step) / ratio}px`;
    }
    wake();
  }

  /** The tool in the middle of the screen, with fractions while the camera is between two. */
  function reached() {
    const middle = scrollY + innerHeight * 0.5;
    const centre = (e: HTMLElement) => e.offsetTop + e.offsetHeight * 0.5;
    for (let i = 0; i < stops.length - 1; i++) {
      const [a, b] = [centre(stops[i]), centre(stops[i + 1])];
      if (middle < b) return i + Math.min(1, Math.max(0, ((middle - a) / (b - a) - 0.18) / 0.64));
    }
    return stops.length - 1;
  }

  function draw(dt: number, stop: number) {
    // A dot stays 3 CSS pixels wide on every screen.
    const dot = Math.max(2, Math.round((3 * w) / stage.clientWidth));
    const heard = lab.lab_frame(id, w, h, dt, stop, pointer.x, pointer.y, pointer.over, dot, pixels, w * h) >>> 0;
    // The pixels are used where Blood left them, so nothing is copied twice.
    context.putImageData(new ImageData(new Uint8ClampedArray(lab.memory.buffer as ArrayBuffer, pixels, w * h * 4), w, h), 0, 0);
    return heard;
  }

  function tick(now: number) {
    handle = 0;
    if (document.hidden || world.getBoundingClientRect().bottom < 0) {
      last = 0;
      return;
    }
    // Sixty frames a second is plenty, also on faster screens.
    if (last && now - last < 15) {
      handle = requestAnimationFrame(tick);
      return;
    }
    const begin = performance.now();
    play(draw(last ? (now - last) / 1000 : 0.016, reached()));
    last = now;
    // When drawing keeps taking most of a frame, draw fewer, larger pixels.
    slow = performance.now() - begin > 22 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40 && coarse < 3) {
      coarse += 1;
      slow = 0;
      resize();
    }
    handle ||= requestAnimationFrame(tick);
  }

  function wake() {
    if (!w) return;
    if (calm.matches) {
      const stop = Math.round(reached());
      lab.lab_rest(id, stop);
      draw(0, stop);
    } else {
      handle ||= requestAnimationFrame(tick);
    }
  }

  // Sound is off until someone asks for it.
  interface Take {
    buffer: AudioBuffer;
    /** Seconds of silence that MP3 puts in front. */
    skip: number;
  }
  interface Kit {
    context: AudioContext;
    out: AudioNode;
    takes: Take[][];
    next: number[];
  }
  let kit: Promise<Kit> | undefined;
  let ready: Kit | undefined;
  let sounding = false;

  async function record(context: AudioContext, name: string): Promise<Take> {
    const buffer = await context.decodeAudioData(await get(recordings[`./sounds/${name}.mp3`]));
    const first = buffer.getChannelData(0).findIndex((sample) => Math.abs(sample) > 0.004);
    return { buffer, skip: Math.max(0, first / buffer.sampleRate - 0.002) };
  }

  async function open(context: AudioContext): Promise<Kit> {
    const out = new GainNode(context, { gain: 0.8 });
    out.connect(new DynamicsCompressorNode(context, { threshold: -14, ratio: 4 })).connect(context.destination);
    const takes = await Promise.all(SOUNDS.map((sound) => Promise.all(sound.takes.map((name) => record(context, name)))));
    return { context, out, takes, next: SOUNDS.map(() => 0) };
  }

  function play(heard: number) {
    if (!sounding || !ready || !heard) return;
    const { context, out, takes, next } = ready;
    const now = context.currentTime;
    for (const [n, { gain, wait }] of SOUNDS.entries()) {
      if (!((heard >> n) & 1) || now < next[n]) continue;
      next[n] = now + wait;
      const { buffer, skip } = takes[n][Math.floor(Math.random() * takes[n].length)];
      const source = new AudioBufferSourceNode(context, { buffer, playbackRate: 0.96 + Math.random() * 0.08 });
      source.connect(new GainNode(context, { gain: gain * (0.85 + Math.random() * 0.15) })).connect(out);
      source.start(0, skip);
    }
  }

  // The context has to be made during the click, or the browser keeps it silent.
  let speaker: AudioContext | undefined;
  toggle.addEventListener('click', async () => {
    sounding = !sounding;
    toggle.setAttribute('aria-pressed', String(sounding));
    speaker ??= new AudioContext();
    if (!sounding) return speaker.suspend();
    try {
      await speaker.resume();
      ready = await (kit ??= open(speaker));
      // One knock, so you know it worked.
      play(1);
    } catch (error) {
      kit = undefined;
      sounding = false;
      toggle.setAttribute('aria-pressed', 'false');
      console.error('The sounds could not load:', error);
    }
  });
  toggle.hidden = false;

  addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    pointer.x = event.clientX / stage.clientWidth;
    pointer.y = event.clientY / stage.clientHeight;
    pointer.over = 1;
  });
  document.documentElement.addEventListener('pointerleave', () => (pointer.over = 0));
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  calm.addEventListener('change', wake);
  new ResizeObserver(resize).observe(stage);
  resize();
  stage.classList.add('live');
}

const stage = document.querySelector<HTMLElement>('.stage');
const toggle = document.querySelector<HTMLButtonElement>('.sound');
if (stage && toggle) start(stage, toggle).catch((error) => console.error('The bench could not start:', error));
