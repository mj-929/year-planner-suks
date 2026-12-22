import * as THREE from 'three';

export interface CupSceneOptions {
  container: HTMLElement;
  quality: 'full' | 'light';
  getTheme: () => 'light' | 'dark';
  getSkyPhase: () => 'dawn' | 'morning' | 'afternoon' | 'sunset' | 'night';
}

export interface CupSceneController {
  setRoomMood: (room: string) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setSky: (sky: 'dawn' | 'morning' | 'afternoon' | 'sunset' | 'night') => void;
  setBirthday: (active: boolean) => void;
  destroy: () => void;
}

/**
 * Concept A — "First Pour"
 * Handmade stoneware coffee cup on a fluted ceramic saucer with brass spoon,
 * latte-art crema shader, volumetric curling steam ribbons, and warm drifting
 * dust specks. Cursor acts as a soft café lamp and breeze.
 */
export function mountCoffeeCup(opts: CupSceneOptions): CupSceneController | null {
  const { container, quality } = opts;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: quality === 'full',
      powerPreference: 'low-power',
    });
  } catch {
    return null;
  }

  const dpr = quality === 'full' ? Math.min(window.devicePixelRatio || 1, 2) : Math.min(window.devicePixelRatio || 1, 1.25);
  renderer.setPixelRatio(dpr);
  renderer.setSize(container.clientWidth || 280, container.clientHeight || 260);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    32,
    (container.clientWidth || 280) / (container.clientHeight || 260),
    0.1,
    40
  );
  camera.position.set(0, 2.35, 5.15);
  camera.lookAt(0, 0.42, 0);

  // Lighting rig
  const ambient = new THREE.AmbientLight('#fff4e6', 0.9);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight('#ffecd1', 2.0);
  keyLight.position.set(3.2, 4.5, 3.8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#e4809a', 0.95);
  rimLight.position.set(-3.4, 2.8, -2.5);
  scene.add(rimLight);

  const warmPoint = new THREE.PointLight('#ffd299', 1.2, 8);
  warmPoint.position.set(1.2, 1.9, 1.6);
  scene.add(warmPoint);

  // Root assembly
  const root = new THREE.Group();
  root.position.y = -0.15;
  scene.add(root);

  // Materials
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: '#f5ede2',
    roughness: 0.34,
    metalness: 0.04,
  });
  const rimClayMat = new THREE.MeshStandardMaterial({
    color: '#c99870',
    roughness: 0.58,
    metalness: 0.08,
  });
  const saucerMat = new THREE.MeshStandardMaterial({
    color: '#efe4d6',
    roughness: 0.38,
    metalness: 0.03,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d8ab62',
    roughness: 0.24,
    metalness: 0.88,
  });

  // Fluted ceramic saucer (LatheGeometry)
  const saucerPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.95, 0.0),
    new THREE.Vector2(1.28, 0.08),
    new THREE.Vector2(1.52, 0.24),
    new THREE.Vector2(1.48, 0.27),
    new THREE.Vector2(1.18, 0.14),
    new THREE.Vector2(0.75, 0.08),
    new THREE.Vector2(0.0, 0.08),
  ];
  const saucerGeo = new THREE.LatheGeometry(saucerPts, quality === 'full' ? 48 : 28);
  const saucer = new THREE.Mesh(saucerGeo, saucerMat);
  root.add(saucer);

  // Delicate brass rim ring around saucer
  const goldRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.495, 0.016, 12, 64),
    brassMat
  );
  goldRing.rotation.x = Math.PI / 2;
  goldRing.position.y = 0.255;
  root.add(goldRing);

  // Stoneware coffee cup (LatheGeometry with thickness)
  const cupPts = [
    new THREE.Vector2(0.0, 0.09),
    new THREE.Vector2(0.58, 0.09),
    new THREE.Vector2(0.66, 0.22),
    new THREE.Vector2(0.76, 0.72),
    new THREE.Vector2(0.84, 1.24),
    new THREE.Vector2(0.83, 1.32),
    new THREE.Vector2(0.76, 1.31),
    new THREE.Vector2(0.70, 0.82),
    new THREE.Vector2(0.60, 0.30),
    new THREE.Vector2(0.0, 0.25),
  ];
  const cupGeo = new THREE.LatheGeometry(cupPts, quality === 'full' ? 48 : 28);
  const cup = new THREE.Mesh(cupGeo, ceramicMat);
  root.add(cup);

  // Warm stoneware lip rim
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.032, 14, 48), rimClayMat);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = 1.315;
  root.add(lip);

  // Cup handle (smooth arc tube)
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.74, 1.08, 0),
    new THREE.Vector3(1.16, 1.04, 0),
    new THREE.Vector3(1.22, 0.68, 0),
    new THREE.Vector3(0.98, 0.44, 0),
    new THREE.Vector3(0.67, 0.46, 0),
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 28, 0.072, 14, false);
  const handle = new THREE.Mesh(handleGeo, ceramicMat);
  root.add(handle);

  // Tiny brushed brass teaspoon resting cleanly inside the saucer rim
  const spoonGroup = new THREE.Group();
  spoonGroup.position.set(0.28, 0.25, 0.92);
  spoonGroup.rotation.set(0.18, 0.34, -0.04);
  const spoonStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.86, 10), brassMat);
  spoonStem.rotation.z = Math.PI / 2;
  spoonGroup.add(spoonStem);
  const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 10), brassMat);
  spoonBowl.scale.set(1.4, 0.24, 0.82);
  spoonBowl.position.x = -0.46;
  spoonGroup.add(spoonBowl);
  root.add(spoonGroup);

  // Espresso / latte crema surface with animated heart & ripples
  const cremaUniforms = {
    uTime: { value: 0 },
    uDark: { value: opts.getTheme() === 'dark' ? 1.0 : 0.0 },
  };
  const cremaMat = new THREE.ShaderMaterial({
    uniforms: cremaUniforms,
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float dist = length(uv - vec2(0.5));
        pos.z += sin(dist * 18.0 - uTime * 1.4) * 0.008 * smoothstep(0.5, 0.1, dist);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uDark;
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.25;
        p.y += 0.16;
        // Soft latte-art heart equation
        float a = atan(p.x, p.y);
        float r = length(p);
        float x = p.x;
        float y = p.y - sqrt(abs(x)) * 0.42;
        float heart = length(vec2(x * 1.15, y * 1.25));
        float heartMask = smoothstep(0.56, 0.28, heart);
        float edgeGlow = smoothstep(1.0, 0.72, length((vUv - 0.5) * 2.0));

        vec3 espresso = mix(vec3(0.32, 0.17, 0.10), vec3(0.24, 0.12, 0.10), uDark);
        vec3 crema = mix(vec3(0.66, 0.43, 0.26), vec3(0.58, 0.34, 0.24), uDark);
        vec3 foam = mix(vec3(0.97, 0.92, 0.85), vec3(0.95, 0.85, 0.80), uDark);

        float swirl = sin(a * 2.0 + r * 5.0 - uTime * 0.35) * 0.08;
        vec3 col = mix(espresso, crema, smoothstep(0.95, 0.55, r + swirl));
        col = mix(col, foam, heartMask * 0.9);
        gl_FragColor = vec4(col * (0.85 + 0.15 * edgeGlow), 1.0);
      }
    `,
  });
  const crema = new THREE.Mesh(new THREE.CircleGeometry(0.75, 48), cremaMat);
  crema.rotation.x = -Math.PI / 2;
  crema.position.y = 1.19;
  root.add(crema);

  // Volumetric curling steam ribbons (custom GLSL)
  const steamGroup = new THREE.Group();
  steamGroup.position.y = 1.22;
  root.add(steamGroup);

  const steamUniforms = {
    uTime: { value: 0 },
    uWind: { value: new THREE.Vector2(0, 0) },
    uColor: { value: new THREE.Color('#fff5ea') },
    uIntensity: { value: 0.42 },
  };

  const steamMat = new THREE.ShaderMaterial({
    uniforms: steamUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      uniform vec2 uWind;
      attribute float aSeed;
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        vUv = uv;
        vSeed = aSeed;
        vec3 pos = position;
        float h = uv.y;
        pos.x += sin(h * 5.0 - uTime * 1.15 + aSeed * 6.28) * 0.14 * h;
        pos.x += uWind.x * 0.36 * h * h;
        pos.z += cos(h * 4.2 - uTime * 0.9 + aSeed * 4.1) * 0.1 * h;
        pos.z += uWind.y * 0.22 * h * h;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec2 vUv;
      void main() {
        float xFade = sin(vUv.x * 3.14159);
        xFade = pow(max(xFade, 0.0), 1.8);
        float yFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
        float alpha = xFade * yFade * uIntensity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });

  const ribbonCount = quality === 'full' ? 4 : 2;
  for (let i = 0; i < ribbonCount; i++) {
    const geo = new THREE.PlaneGeometry(0.42, 1.55, 8, 22);
    geo.translate(0, 0.77, 0);
    const seedArr = new Float32Array(geo.attributes.position.count);
    seedArr.fill(i * 0.37 + 0.15);
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seedArr, 1));
    const mesh = new THREE.Mesh(geo, steamMat);
    const angle = (i / ribbonCount) * Math.PI * 2;
    mesh.position.set(Math.cos(angle) * 0.18, 0, Math.sin(angle) * 0.14);
    mesh.rotation.y = angle * 0.6;
    steamGroup.add(mesh);
  }

  // Drifting golden cinnamon / starlight dust
  const dustCount = quality === 'full' ? 42 : 18;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 4.4;
    dustPos[i * 3 + 1] = Math.random() * 2.8 + 0.15;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: '#f2c882',
    size: quality === 'full' ? 0.055 : 0.045,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  function applyMood(theme: 'light' | 'dark', sky: CupSceneOptions['getSkyPhase'] extends () => infer R ? R : never) {
    const isDark = theme === 'dark' || sky === 'night';
    cremaUniforms.uDark.value = isDark ? 1.0 : 0.0;
    if (isDark) {
      ceramicMat.color.set('#efe3dc');
      saucerMat.color.set('#d9c9c8');
      ambient.color.set('#d9b6cc');
      ambient.intensity = 0.72;
      keyLight.color.set('#ffd4a3');
      keyLight.intensity = 1.9;
      rimLight.color.set('#e4809a');
      rimLight.intensity = 1.4;
      warmPoint.color.set('#f5b461');
      warmPoint.intensity = 1.85;
      steamUniforms.uColor.value.set('#f8d5df');
      steamUniforms.uIntensity.value = 0.36;
      dustMat.color.set('#f5cf85');
      dustMat.opacity = 0.85;
    } else if (sky === 'sunset') {
      ceramicMat.color.set('#f7ece2');
      ambient.color.set('#ffdfcf');
      keyLight.color.set('#ffc894');
      rimLight.color.set('#e07c92');
      rimLight.intensity = 1.25;
      steamUniforms.uColor.value.set('#ffe7d9');
      dustMat.color.set('#ffd48c');
    } else {
      ceramicMat.color.set('#f8f1e8');
      saucerMat.color.set('#f0e5d7');
      ambient.color.set('#fff6ea');
      ambient.intensity = 0.95;
      keyLight.color.set('#fff1dc');
      keyLight.intensity = 2.05;
      rimLight.color.set('#c98695');
      rimLight.intensity = 0.72;
      warmPoint.color.set('#ffdfa8');
      warmPoint.intensity = 1.0;
      steamUniforms.uColor.value.set('#fffaf4');
      steamUniforms.uIntensity.value = 0.44;
      dustMat.color.set('#d6a24b');
      dustMat.opacity = 0.48;
    }
  }

  let curTheme = opts.getTheme();
  let curSky = opts.getSkyPhase();
  let isBirthday = false;
  applyMood(curTheme, curSky);

  function applyBirthdayGlow() {
    if (isBirthday) {
      warmPoint.color.set('#ffd27d');
      warmPoint.intensity = 2.4;
      rimLight.color.set('#f49bb4');
      rimLight.intensity = 1.65;
      dustMat.color.set('#ffd56b');
      dustMat.opacity = 0.96;
      dustMat.size = quality === 'full' ? 0.075 : 0.06;
      steamUniforms.uColor.value.set('#ffe5cf');
      steamUniforms.uIntensity.value = 0.52;
    } else {
      dustMat.size = quality === 'full' ? 0.055 : 0.045;
      applyMood(curTheme, curSky);
    }
  }

  // Room pose target
  const targetRot = { x: 0.08, y: -0.35 };
  let targetScale = 1.0;
  let pointerX = 0;
  let pointerY = 0;

  const onPointerMove = (e: PointerEvent) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointerX = nx;
    pointerY = ny;
  };
  if (quality === 'full') {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }

  const onResize = () => {
    const w = container.clientWidth || 280;
    const h = container.clientHeight || 260;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  const ro = new ResizeObserver(onResize);
  ro.observe(container);

  // Pause when hidden or off-screen
  let isVisible = true;
  const io = new IntersectionObserver((entries) => {
    isVisible = entries.some((en) => en.isIntersecting);
  });
  io.observe(container);

  let contextLost = false;
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
  });

  let rafId = 0;
  const clock = new THREE.Clock();

  function tick() {
    rafId = requestAnimationFrame(tick);
    if (document.hidden || !isVisible || contextLost) return;

    const t = clock.getElapsedTime();
    cremaUniforms.uTime.value = t;
    steamUniforms.uTime.value = t;
    steamUniforms.uWind.value.x += (pointerX * 0.9 - steamUniforms.uWind.value.x) * 0.06;
    steamUniforms.uWind.value.y += (pointerY * 0.5 - steamUniforms.uWind.value.y) * 0.06;

    // Gentle living breathing & cursor café-lamp turn
    root.rotation.y += (targetRot.y + pointerX * 0.36 + Math.sin(t * 0.45) * 0.08 - root.rotation.y) * 0.045;
    root.rotation.x += (targetRot.x + pointerY * 0.1 - root.rotation.x) * 0.045;
    root.position.y = -0.15 + Math.sin(t * 0.9) * 0.035;
    const s = root.scale.x + (targetScale - root.scale.x) * 0.06;
    root.scale.setScalar(s);

    warmPoint.position.x = 1.2 + pointerX * 1.4;
    warmPoint.position.y = 1.9 - pointerY * 0.6;

    // Dust gently drifts upward
    const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < dustCount; i++) {
      let y = posAttr.getY(i) + 0.0028;
      if (y > 3.1) y = 0.1;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);
  }
  tick();

  return {
    setRoomMood(room: string) {
      if (room === 'plans') {
        targetRot.y = 0.25;
        targetRot.x = 0.18;
        targetScale = 1.02;
        steamUniforms.uIntensity.value = 0.5;
      } else if (room === 'library') {
        targetRot.y = -0.62;
        targetRot.x = 0.06;
        targetScale = 0.94;
        steamUniforms.uIntensity.value = 0.28;
      } else if (room === 'journal' || room === 'wellbeing') {
        targetRot.y = -0.18;
        targetRot.x = 0.14;
        targetScale = 0.98;
      } else {
        targetRot.y = -0.35;
        targetRot.x = 0.08;
        targetScale = 1.0;
      }
    },
    setTheme(theme) {
      curTheme = theme;
      applyMood(curTheme, curSky);
      if (isBirthday) applyBirthdayGlow();
    },
    setSky(sky) {
      curSky = sky;
      applyMood(curTheme, curSky);
      if (isBirthday) applyBirthdayGlow();
    },
    setBirthday(active) {
      isBirthday = active;
      applyBirthdayGlow();
    },
    destroy() {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
