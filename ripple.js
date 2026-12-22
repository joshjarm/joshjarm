// Light ripple hero background: blue, white and amber light at a calm speed.
// If Three.js or WebGL is unavailable, the still image set in style.css stays in place.
{
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

  // Look and pace of the ripple.
  const SPEED = 0.5;
  const LINE_WIDTH = 0.002;
  const DISPERSION = 0.01;
  const BRIGHTNESS = 1;

  // Shader time of the first frame. assets/ripple.webp shows the same moment.
  const START_TIME = 4.8;

  const vertexShader = `
    void main() { gl_Position = vec4(position, 1.0); }
  `;

  const fragmentShader = `
    precision highp float;
    uniform vec2 resolution;
    uniform float time;
    uniform float uLineWidth;
    uniform float uDispersion;
    uniform vec3 uTint;
    uniform float uUseTint;
    uniform float uBrightness;

    void main(void) {
      vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);
      float t = time * 0.05;
      vec3 color = vec3(0.0);
      for (int j = 0; j < 3; j++) {
        for (int i = 0; i < 5; i++) {
          color[j] += uLineWidth * float(i * i) /
            abs(fract(t - uDispersion * float(j) + float(i) * 0.01) * 5.0
                - length(uv) + mod(uv.x + uv.y, 0.2));
        }
      }
      float mono = (color.r + color.g + color.b) / 3.0;
      vec3 finalColor = mix(color, mono * uTint, uUseTint);
      gl_FragColor = vec4(finalColor * uBrightness, 1.0);
    }
  `;

  const container = document.getElementById('ripple');
  const toggle = document.getElementById('ripple-toggle');

  const start = (THREE) => {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    camera.position.z = 1;

    const uniforms = {
      time: { value: START_TIME },
      resolution: { value: new THREE.Vector2() },
      uLineWidth: { value: LINE_WIDTH },
      uDispersion: { value: DISPERSION },
      uTint: { value: new THREE.Vector3(1, 1, 1) },
      uUseTint: { value: 0 },
      uBrightness: { value: BRIGHTNESS },
    };
    scene.add(new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader }),
    ));

    let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true;
    let frameId = 0;
    let last = 0;
    let edge = 0; // ring radius at which the light has left the corners

    const draw = () => renderer.render(scene, camera);

    const frame = (now) => {
      frameId = requestAnimationFrame(frame);
      // Elapsed time, not frames, so the speed is the same on 60 Hz and 240 Hz screens.
      const seconds = Math.min((now - last) / 1000, 0.1);
      last = now;
      const radius = ((uniforms.time.value * 0.05) % 1) * 5;
      // The ring grows to radius 5, far beyond the screen. Hurry through the part nobody can see.
      const hurry = radius > edge && radius < 4.7 ? 8 : 1;
      uniforms.time.value += 3 * SPEED * hurry * seconds;
      draw();
    };

    const update = () => {
      cancelAnimationFrame(frameId);
      frameId = 0;
      if (!paused && visible) {
        last = performance.now();
        frameId = requestAnimationFrame(frame);
      }
      toggle.textContent = paused ? 'Play animation' : 'Pause animation';
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      // At least 1.5 smooths the diagonal edges on ordinary screens; at most 2 spares the GPU on dense ones.
      renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), 2));
      renderer.setSize(w, h);
      uniforms.resolution.value.set(renderer.domElement.width, renderer.domElement.height);
      edge = Math.hypot(w, h) / Math.min(w, h) + 0.3;
      draw();
    };

    container.append(renderer.domElement);
    resize();
    const sizeWatcher = new ResizeObserver(resize);
    sizeWatcher.observe(container);
    const viewWatcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    viewWatcher.observe(container);

    toggle.hidden = false;
    toggle.addEventListener('click', () => { paused = !paused; update(); });
    // If the graphics driver resets, go back to the still image.
    renderer.domElement.addEventListener('webglcontextlost', () => {
      paused = true;
      update();
      renderer.domElement.remove();
      toggle.hidden = true;
    });
    update();
  };

  import(THREE_URL).then(start).catch(() => { toggle.hidden = true; });
}
