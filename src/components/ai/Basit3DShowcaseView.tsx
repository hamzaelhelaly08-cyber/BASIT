import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Layers,
  Maximize2,
  Minimize2,
  RotateCw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  applyFinishToBuiltScene,
  buildBasitShowcaseModel,
  type Basit3DCameraPresetId,
  type Basit3DFinishId,
  type Basit3DSceneId,
  type BuiltBasitScene,
} from '../../three/basitSceneBuilder';

interface Basit3DShowcaseViewProps {
  isRtl: boolean;
}

const SCENE_OPTIONS: {
  id: Basit3DSceneId;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
}[] = [
  {
    id: 'banquet',
    titleAr: 'جناح الولائم الملكي',
    titleEn: 'Royal Banquet',
    subAr: 'سماور نحاسي وقباب بوفيه',
    subEn: 'Samovar & Cloche Pavilion',
  },
  {
    id: 'kitchen',
    titleAr: 'خط التعبئة الحراري',
    titleEn: 'Thermal Line',
    subAr: '12 عبوة ساخنة ومظلة HACCP',
    subEn: '12 Meal Packs & Canopy',
  },
  {
    id: 'harvest',
    titleAr: 'منصة التصدير الزراعي',
    titleEn: 'Harvest Export',
    subAr: 'صناديق موالح وكرة التصدير',
    subEn: 'Export Crates & Meridian',
  },
];

const FINISH_OPTIONS: {
  id: Basit3DFinishId;
  labelAr: string;
  labelEn: string;
  swatchHex: string;
}[] = [
  { id: 'royal_gold', labelAr: 'ذهبي ملكي', labelEn: 'Royal Gold', swatchHex: '#E7B448' },
  { id: 'emerald_steel', labelAr: 'ستيل زمردي', labelEn: 'Emerald Steel', swatchHex: '#65C41C' },
  { id: 'copper_majlis', labelAr: 'نحاس مجلس', labelEn: 'Majlis Copper', swatchHex: '#D97B48' },
];

const CAMERA_PRESETS: {
  id: Basit3DCameraPresetId;
  labelAr: string;
  labelEn: string;
}[] = [
  { id: 'overview', labelAr: 'عام', labelEn: 'Overview' },
  { id: 'detail', labelAr: 'تقريب', labelEn: 'Detail' },
  { id: 'top', labelAr: 'علوي', labelEn: 'Top' },
];

function detectSoftwareRenderer(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') ||
      probeCanvas.getContext('webgl') ||
      probeCanvas.getContext('experimental-webgl');
    if (!gl || !('getExtension' in gl)) return false;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const rendererStr = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software Renderer/i.test(rendererStr);
  } catch {
    return false;
  }
}

export const Basit3DShowcaseView: React.FC<Basit3DShowcaseViewProps> = ({ isRtl }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [sceneId, setSceneId] = useState<Basit3DSceneId>('banquet');
  const [finishId, setFinishId] = useState<Basit3DFinishId>('royal_gold');
  const [cameraPreset, setCameraPreset] = useState<Basit3DCameraPresetId>('overview');
  const [explodeFactor, setExplodeFactor] = useState<number>(0);
  const [autoOrbit, setAutoOrbit] = useState<boolean>(false);
  const [dockExpanded, setDockExpanded] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const builtRef = useRef<BuiltBasitScene | null>(null);
  const maxAnisotropyRef = useRef<number>(4);
  const requestRenderRef = useRef<() => void>(() => {});

  const desiredCamPosRef = useRef<THREE.Vector3>(new THREE.Vector3(5.0, 3.3, 5.2));
  const desiredTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 1.0, 0));
  const camTransitionActiveRef = useRef<boolean>(false);
  const explodeTargetRef = useRef<number>(0);
  const explodeCurrentRef = useRef<number>(0);
  const autoOrbitRef = useRef<boolean>(false);

  // Initialize Three.js WebGL stage once inside dedicated mountRef
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareRenderer();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: isSoftwareGl ? 'default' : 'high-performance',
        preserveDrawingBuffer: isSoftwareGl,
      });
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'WebGL initialization failed');
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const rect = container.getBoundingClientRect();
    const width = Math.max(240, rect.width || container.clientWidth || 380);
    const height = Math.max(220, rect.height || container.clientHeight || 360);
    renderer.setSize(width, height, false);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    maxAnisotropyRef.current = renderer.capabilities.getMaxAnisotropy() || 1;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1B0319');
    scene.fog = new THREE.FogExp2('#1B0319', 0.032);
    sceneRef.current = scene;

    // RoomEnvironment PMREM for rich metallic reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.7;

    // Three-point warm/cool lighting + subtle area reflection
    const hemiLight = new THREE.HemisphereLight('#FFEBD2', '#260422', 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF3DC', 2.4);
    keyLight.position.set(5.5, 8.0, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 24;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#B9D7FF', 1.25);
    rimLight.position.set(-5.0, 4.5, -5.0);
    scene.add(rimLight);

    const warmGlowLight = new THREE.PointLight('#F5B335', 1.4, 12, 1.5);
    warmGlowLight.position.set(0, 2.4, 2.6);
    scene.add(warmGlowLight);

    let areaLight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      areaLight = new THREE.RectAreaLight('#FFE6A7', 2.2, 5.0, 2.2);
      areaLight.position.set(0, 4.8, 0);
      areaLight.lookAt(0, 0, 0);
      scene.add(areaLight);
    }

    // Matte curved studio pedestal floor (radial darkness fades smoothly into fog)
    const floorGeo = new THREE.CircleGeometry(14, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#250422',
      roughness: 0.85,
      metalness: 0.12,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(5.0, 3.3, 5.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.0;
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.target.set(0, 1.0, 0);
    controls.update();
    controlsRef.current = controls;

    // Build initial scene model
    const initialBuilt = buildBasitShowcaseModel('banquet', 'royal_gold', maxAnisotropyRef.current);
    scene.add(initialBuilt.root);
    builtRef.current = initialBuilt;
    desiredCamPosRef.current.set(...initialBuilt.presets.overview.position);
    desiredTargetRef.current.set(...initialBuilt.presets.overview.target);

    // Coalesced render-on-demand loop
    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      let needsAnotherFrame = false;

      // Damped camera preset glide
      if (camTransitionActiveRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPosRef.current.x, 7, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPosRef.current.y, 7, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPosRef.current.z, 7, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTargetRef.current.x, 7, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTargetRef.current.y, 7, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTargetRef.current.z, 7, dt);

        if (
          camera.position.distanceTo(desiredCamPosRef.current) < 0.015 &&
          controls.target.distanceTo(desiredTargetRef.current) < 0.015
        ) {
          camera.position.copy(desiredCamPosRef.current);
          controls.target.copy(desiredTargetRef.current);
          camTransitionActiveRef.current = false;
        } else {
          needsAnotherFrame = true;
        }
      }

      // Damped exploded-view layer separation
      if (Math.abs(explodeCurrentRef.current - explodeTargetRef.current) > 0.002) {
        explodeCurrentRef.current = THREE.MathUtils.damp(
          explodeCurrentRef.current,
          explodeTargetRef.current,
          9,
          dt
        );
        const built = builtRef.current;
        if (built) {
          for (const part of built.explodableParts) {
            part.object.position
              .copy(part.basePos)
              .addScaledVector(part.offset, explodeCurrentRef.current);
          }
        }
        needsAnotherFrame = true;
      }

      // Auto-orbit / gentle orbital ring animation when enabled
      controls.autoRotate = autoOrbitRef.current;
      controls.autoRotateSpeed = 1.4;
      if (autoOrbitRef.current) {
        const ring = builtRef.current?.animatedRing;
        if (ring) {
          ring.rotation.y += dt * 0.65;
        }
        needsAnotherFrame = true;
      }

      const movedByControls = controls.update();
      if (movedByControls) {
        needsAnotherFrame = true;
      }

      renderer.render(scene, camera);

      if (needsAnotherFrame && !disposed) {
        requestRender();
      }
    };

    const requestRender = () => {
      if (disposed || rafId !== 0) return;
      rafId = window.requestAnimationFrame(drawFrame);
    };
    requestRenderRef.current = requestRender;

    const handleControlsStart = () => {
      camTransitionActiveRef.current = false;
      requestRender();
    };
    const handleControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlsStart);
    controls.addEventListener('change', handleControlsChange);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const w = Math.max(240, Math.floor(entry.contentRect.width));
        const h = Math.max(220, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlsStart);
      controls.removeEventListener('change', handleControlsChange);
      controls.dispose();
      builtRef.current?.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Swap 3D subject model cleanly without re-creating WebGL context
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const prevBuilt = builtRef.current;
    if (prevBuilt) {
      scene.remove(prevBuilt.root);
      prevBuilt.dispose();
    }
    const nextBuilt = buildBasitShowcaseModel(sceneId, finishId, maxAnisotropyRef.current);
    explodeCurrentRef.current = explodeTargetRef.current;
    for (const part of nextBuilt.explodableParts) {
      part.object.position.copy(part.basePos).addScaledVector(part.offset, explodeCurrentRef.current);
    }
    scene.add(nextBuilt.root);
    builtRef.current = nextBuilt;

    const presetTransform = nextBuilt.presets[cameraPreset];
    desiredCamPosRef.current.set(...presetTransform.position);
    desiredTargetRef.current.set(...presetTransform.target);
    camTransitionActiveRef.current = true;
    requestRenderRef.current();
  }, [sceneId]);

  // Apply material finish swatches live
  useEffect(() => {
    if (!builtRef.current) return;
    applyFinishToBuiltScene(builtRef.current, finishId);
    requestRenderRef.current();
  }, [finishId]);

  // Smooth camera preset selection
  useEffect(() => {
    const built = builtRef.current;
    if (!built) return;
    const preset = built.presets[cameraPreset];
    desiredCamPosRef.current.set(...preset.position);
    desiredTargetRef.current.set(...preset.target);
    camTransitionActiveRef.current = true;
    requestRenderRef.current();
  }, [cameraPreset]);

  // Update explode factor
  useEffect(() => {
    explodeTargetRef.current = explodeFactor;
    requestRenderRef.current();
  }, [explodeFactor]);

  // Update auto-orbit
  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
    requestRenderRef.current();
  }, [autoOrbit]);

  const currentSceneMeta = SCENE_OPTIONS.find((s) => s.id === sceneId) || SCENE_OPTIONS[0];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 w-screen h-dvh bg-[#FAF9F6] flex flex-col overflow-hidden'
          : 'relative w-full h-[500px] sm:h-[540px] rounded-2xl overflow-hidden border border-[#D000A8]/25 bg-[#FAF9F6] shadow-md'
      }
    >
      {/* Top minimal overlay badge (No backdrop-filter over WebGL!) */}
      <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <div className="px-3 py-1.5 rounded-xl bg-white/95 border border-[#D000A8]/25 shadow-sm pointer-events-auto">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-[#68005F]">
            <Box className="w-3.5 h-3.5 text-[#68005F]" />
            <span>{isRtl ? currentSceneMeta.titleAr : currentSceneMeta.titleEn}</span>
          </div>
          <p className="text-[9.5px] font-semibold text-[#111111]">
            {isRtl ? currentSceneMeta.subAr : currentSceneMeta.subEn}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsFullscreen((v) => !v)}
          aria-label={isRtl ? 'تبديل ملء الشاشة' : 'Toggle fullscreen'}
          className="w-9 h-9 rounded-xl bg-white/95 border border-[#D000A8]/25 text-[#68005F] hover:border-[#68005F] flex items-center justify-center cursor-pointer pointer-events-auto shadow-sm"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Dedicated WebGL Mount Container (Empty, untouched by React children) */}
      <div ref={mountRef} className="w-full h-full flex-1 cursor-grab active:cursor-grabbing" />

      {webglError && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#FAF9F6] p-6 text-center">
          <div className="max-w-xs space-y-2 rounded-2xl bg-white border border-[#D000A8]/22 p-5 shadow-sm">
            <p className="text-sm font-black text-[#68005F]">
              {isRtl ? 'تعذر تهيئة العرض ثلاثي الأبعاد' : '3D WebGL Renderer Unavailable'}
            </p>
            <p className="text-xs text-[#111111]">{webglError}</p>
          </div>
        </div>
      )}

      {/* Single Compact Collapsible Control Dock (<= 15% collapsed, NO backdrop-filter) */}
      <div className="absolute bottom-2.5 inset-x-2.5 z-20 rounded-2xl bg-white/95 border border-[#D000A8]/25 p-2 shadow-md">
        <div className="flex items-center justify-between gap-1.5">
          {/* Scene Subject Switcher */}
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none min-w-0">
            {SCENE_OPTIONS.map((opt) => {
              const active = opt.id === sceneId;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSceneId(opt.id)}
                  className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-black whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'basit-glass-btn-primary text-white'
                      : 'bg-[#FAF9F6] text-[#111111] border border-[#D000A8]/20 hover:border-[#68005F]'
                  }`}
                >
                  {isRtl ? opt.titleAr : opt.titleEn}
                </button>
              );
            })}
          </div>

          {/* Quick Actions + Expand Dock */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setAutoOrbit((v) => !v)}
              title={isRtl ? 'دوران تلقائي' : 'Auto Orbit'}
              className={`w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer ${
                autoOrbit
                  ? 'basit-glass-btn-primary border-[#F5B335] text-white'
                  : 'bg-[#FAF9F6] border-[#D000A8]/25 text-[#68005F]'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setDockExpanded((v) => !v)}
              aria-label={isRtl ? 'خيارات العرض والمواد' : 'Scene options'}
              className="h-8 px-2.5 rounded-xl bg-[#FAF9F6] border border-[#D000A8]/25 text-[#68005F] text-[10px] font-black flex items-center gap-1 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {dockExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Collapsible Details Panel: Camera Presets + Material Finishes + Exploded View */}
        {dockExpanded && (
          <div className="mt-2 pt-2 border-t border-[#D000A8]/15 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Camera angle presets */}
              <div className="flex items-center gap-1">
                {CAMERA_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCameraPreset(preset.id)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                      cameraPreset === preset.id
                        ? 'basit-glass-btn-primary text-white'
                        : 'bg-[#FAF9F6] text-[#111111] border border-[#D000A8]/20'
                    }`}
                  >
                    {isRtl ? preset.labelAr : preset.labelEn}
                  </button>
                ))}
              </div>

              {/* Material finish swatches */}
              <div className="flex items-center gap-1.5">
                {FINISH_OPTIONS.map((fin) => (
                  <button
                    key={fin.id}
                    type="button"
                    onClick={() => setFinishId(fin.id)}
                    title={isRtl ? fin.labelAr : fin.labelEn}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer border ${
                      finishId === fin.id
                        ? 'border-[#68005F] bg-[#FAF9F6] text-[#68005F]'
                        : 'border-[#D000A8]/20 bg-white text-[#111111]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15"
                      style={{ backgroundColor: fin.swatchHex }}
                    />
                    <span>{isRtl ? fin.labelAr : fin.labelEn}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Exploded View Slider */}
            <label className="flex items-center gap-2 text-[10px] font-bold text-[#68005F]">
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">
                {isRtl ? 'تفكيك الطبقات' : 'Explode Layers'} ({Math.round(explodeFactor * 100)}%)
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={explodeFactor}
                onChange={(e) => setExplodeFactor(Number(e.target.value))}
                className="flex-1 accent-[#68005F] cursor-pointer"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
};
