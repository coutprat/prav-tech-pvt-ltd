/**
 * The "sheets of records" shot for the Developer mode intro: white pages fan
 * out of the dark and fly past the camera, lit softly, with a depth-of-field
 * pass (bokeh in front of and behind the focus plane) and a trail pass that
 * reads as motion blur. Loaded with import() only when Developer mode turns
 * on, so three.js never touches the normal page.
 */
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { AfterimagePass } from "three/examples/jsm/postprocessing/AfterimagePass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

export type Sheets = { play: (ms: number) => Promise<void>; dispose: () => void };

const BG = 0x000000; // screen-blended over the stage, so black is invisible
const COUNT = 11;

/** A page of paper: warm white, faint ruled lines and a heading bar. Never readable text. */
function paperTexture() {
  const c = document.createElement("canvas");
  c.width = 370;
  c.height = 500;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 500);
  grad.addColorStop(0, "#f6f8fb");
  grad.addColorStop(1, "#dfe5ee");
  g.fillStyle = grad;
  g.fillRect(0, 0, 370, 500);
  g.fillStyle = "rgba(30,45,70,0.22)";
  g.fillRect(34, 40, 150, 12);
  g.fillStyle = "rgba(30,45,70,0.10)";
  for (let y = 84; y < 450; y += 18) g.fillRect(34, y, 260 + ((y * 37) % 50), 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Heavy, cinematic easing: slow start, long glide out. */
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createSheets(canvas: HTMLCanvasElement, lowEnd: boolean): Sheets {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowEnd, powerPreference: "high-performance" });
  renderer.setPixelRatio(lowEnd ? 1 : Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(BG, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(BG, 6, 22);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);

  scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x0b1220, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0x5fe0c8, 14, 18);
  rim.position.set(3, -1, 2);
  scene.add(rim);

  const tex = paperTexture();
  const geo = new THREE.PlaneGeometry(0.74, 1, 1, 1);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0, side: THREE.DoubleSide });
  const pages = Array.from({ length: COUNT }, (_, i) => {
    const m = new THREE.Mesh(geo, mat);
    const f = i / (COUNT - 1) - 0.5; // -0.5 .. 0.5 across the fan
    m.userData = { f, delay: i * 0.055, lift: (i % 3) * 0.18 };
    scene.add(m);
    return m;
  });

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, { focus: 5.5, aperture: 0.0016, maxblur: 0.009 });
  if (!lowEnd) composer.addPass(bokeh);
  const trails = new AfterimagePass(0.78);
  composer.addPass(trails);
  composer.addPass(new OutputPass());

  const size = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  size();
  window.addEventListener("resize", size);

  /** Place every page for progress p (0..1) through the shot. */
  const pose = (p: number) => {
    // camera: slow push-in and a slight drift, like a dolly on rails
    camera.position.set(0.2 - p * 0.4, 0.15, 7.2 - ease(p) * 1.4);
    camera.lookAt(0, 0, 0);
    for (const m of pages) {
      const { f, delay, lift } = m.userData as { f: number; delay: number; lift: number };
      const t = Math.min(1, Math.max(0, (p - delay) / (1 - 0.55)));
      const e = ease(t);
      // start: stacked far back; end: fanned out and flown past the lens
      m.position.set(f * (0.4 + e * 7), -0.2 + lift + e * (0.6 + f * 1.2), -10 + e * 17);
      m.rotation.set(-1.1 + e * 0.9, f * 0.6 * e, f * 0.5 + e * f * 1.4);
      m.visible = t > 0;
    }
    (bokeh.uniforms as unknown as Record<string, { value: number }>)["focus"].value = 4.5 + p * 2;
  };

  let raf = 0;
  let disposed = false;

  const play = (ms: number) =>
    new Promise<void>((done) => {
      let elapsed = 0;
      let last = performance.now();
      const frame = (now: number) => {
        if (disposed) return done();
        // clamp the step so a hidden tab (no frames) resumes where it paused
        elapsed += Math.min(now - last, 50);
        last = now;
        const p = Math.min(1, elapsed / ms);
        pose(p);
        composer.render();
        if (p < 1) raf = requestAnimationFrame(frame);
        else done();
      };
      raf = requestAnimationFrame(frame);
    });

  // compile the shaders now, not on the first frame of the shot
  // (with the pages in view, then wash the trail buffer back to black)
  pose(0.5);
  renderer.compile(scene, camera);
  composer.render();
  const damp = trails.uniforms["damp"];
  const keep = damp.value;
  damp.value = 0;
  pose(0);
  composer.render();
  damp.value = keep;

  return {
    play,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      geo.dispose();
      mat.dispose();
      tex.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
