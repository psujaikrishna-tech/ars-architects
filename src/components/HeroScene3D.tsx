import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Layers,
  Moon,
  Move3d,
  RotateCcw,
  Sun,
} from 'lucide-react';

type CameraPreset = 'perspective' | 'plan' | 'elevation';
type FinishKey = 'travertine' | 'obsidian' | 'limestone';
type LightingMood = 'dusk' | 'daylight';
type ZoneKey = 'base' | 'ground' | 'upper' | 'roof';

interface ZoneMeta {
  key: ZoneKey;
  label: string;
  elevation: string;
  detail: string;
}

const ARCHITECTURAL_ZONES: Record<ZoneKey, ZoneMeta> = {
  base: {
    key: 'base',
    label: 'Plinth & Terrace Court',
    elevation: 'Level 00 · +0.0 m',
    detail: 'Stepped obsidian podium with reflecting court & perimeter datum grid.',
  },
  ground: {
    key: 'ground',
    label: 'Glass Atrium & Core',
    elevation: 'Level 01 · +0.4 m',
    detail: 'Double-height load-bearing core paired with smoked curtain glazing.',
  },
  upper: {
    key: 'upper',
    label: 'Cantilevered Deck & Louvers',
    elevation: 'Level 02 · +2.0 m',
    detail: 'Overhanging travertine slab lined with angled metallic sun-shading fins.',
  },
  roof: {
    key: 'roof',
    label: 'Skylight Canopy',
    elevation: 'Roof · +3.5 m',
    detail: 'Floating horizontal canopy framing natural atrium illumination.',
  },
};

const FINISH_PALETTES: Record<
  FinishKey,
  {
    label: string;
    swatch: string;
    slabHex: number;
    trimHex: number;
    bodyHex: number;
    wireHex: number;
    beamHex: number;
  }
> = {
  travertine: {
    label: 'Travertine',
    swatch: '#D4C9BA',
    slabHex: 0xe6dcd0,
    trimHex: 0xc8a97e,
    bodyHex: 0x16161b,
    wireHex: 0xc8a97e,
    beamHex: 0xf4d8ad,
  },
  obsidian: {
    label: 'Bronze',
    swatch: '#8C6E4E',
    slabHex: 0x564b42,
    trimHex: 0xb98a5b,
    bodyHex: 0x111114,
    wireHex: 0xd9a875,
    beamHex: 0xffc994,
  },
  limestone: {
    label: 'Limestone',
    swatch: '#B9C0C4',
    slabHex: 0xd6dadd,
    trimHex: 0xb8c2ca,
    bodyHex: 0x1d2229,
    wireHex: 0xaec4d4,
    beamHex: 0xdbeeff,
  },
};

const CAMERA_TARGETS: Record<
  CameraPreset,
  { pos: [number, number, number]; lookAt: [number, number, number] }
> = {
  perspective: { pos: [7.6, 4.9, 9.2], lookAt: [-1.1, 1.35, 0] },
  plan: { pos: [-0.8, 12.2, 3.2], lookAt: [-0.8, 0.8, 0] },
  elevation: { pos: [0.4, 2.2, 11.4], lookAt: [-0.8, 1.65, 0] },
};

// Reusable scratch objects to prevent GC pressure inside the render loop
const _tempLook = new THREE.Vector3();
const _tempDummy = new THREE.Object3D();
const _pointerNdc = new THREE.Vector2();

function createTravertineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d4c9ba';
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.045) * 8 + Math.cos(y * 0.11) * 4;
      const shade = 198 + Math.round(wave + Math.sin(y * 0.27) * 5);
      const r = Math.min(232, shade + 12);
      const g = Math.min(222, shade + 2);
      const b = Math.min(206, shade - 12);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0, y, 512, 2);
    }

    ctx.strokeStyle = 'rgba(130, 114, 96, 0.16)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 42; i++) {
      const startY = (i / 42) * 512;
      ctx.beginPath();
      ctx.moveTo(0, startY);
      for (let x = 32; x <= 512; x += 32) {
        const offset = Math.sin(x * 0.018 + i * 1.3) * 4;
        ctx.lineTo(x, startY + offset);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(92, 82, 70, 0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, 256, 256);
    ctx.strokeRect(256, 256, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 122);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function HeroScene3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [preset, setPreset] = useState<CameraPreset>('perspective');
  const [explode, setExplode] = useState(0);
  const [finish, setFinish] = useState<FinishKey>('travertine');
  const [lighting, setLighting] = useState<LightingMood>('dusk');
  const [activeZone, setActiveZone] = useState<ZoneKey | null>(null);
  const [hoveredZone, setHoveredZone] = useState<ZoneKey | null>(null);
  const [dockOpen, setDockOpen] = useState(true);

  const presetRef = useRef<CameraPreset>('perspective');
  const explodeRef = useRef(0);
  const finishRef = useRef<FinishKey>('travertine');
  const lightingRef = useRef<LightingMood>('dusk');
  const activeZoneRef = useRef<ZoneKey | null>(null);
  const resetSignalRef = useRef(0);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    explodeRef.current = explode;
  }, [explode]);

  useEffect(() => {
    finishRef.current = finish;
  }, [finish]);

  useEffect(() => {
    lightingRef.current = lighting;
  }, [lighting]);

  useEffect(() => {
    activeZoneRef.current = activeZone;
  }, [activeZone]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLSupported()) {
      setWebglFailed(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = false;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0b0d, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    camera.position.set(...CAMERA_TARGETS.perspective.pos);
    camera.lookAt(...CAMERA_TARGETS.perspective.lookAt);

    // Strictly 1 AmbientLight + 1 DirectionalLight (zero shadow maps, zero post-processing)
    const ambientLight = new THREE.AmbientLight(0xd9e1ee, 0.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffe7c2, 2.25);
    keyLight.position.set(8, 12, 7);
    scene.add(keyLight);

    const travertineTex = createTravertineTexture();
    travertineTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const contactShadowTex = createContactShadowTexture();

    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x16161b,
      roughness: 0.62,
      metalness: 0.25,
    });

    const darkSlateMat = new THREE.MeshStandardMaterial({
      color: 0x202027,
      roughness: 0.78,
      metalness: 0.12,
    });

    const travertineMat = new THREE.MeshStandardMaterial({
      map: travertineTex,
      color: 0xe6dcd0,
      roughness: 0.84,
      metalness: 0.04,
    });

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xc8a97e,
      roughness: 0.24,
      metalness: 0.92,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    });

    const smokedGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x9fb0bd,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Separate wireframe highlight materials per clickable architectural zone
    const zoneWireMats: Record<ZoneKey, THREE.LineBasicMaterial> = {
      base: new THREE.LineBasicMaterial({ color: 0xc8a97e, transparent: true, opacity: 0.2 }),
      ground: new THREE.LineBasicMaterial({ color: 0xc8a97e, transparent: true, opacity: 0.42 }),
      upper: new THREE.LineBasicMaterial({ color: 0xc8a97e, transparent: true, opacity: 0.42 }),
      roof: new THREE.LineBasicMaterial({ color: 0xc8a97e, transparent: true, opacity: 0.42 }),
    };

    const lightBeamMat = new THREE.MeshBasicMaterial({
      color: 0xf4d8ad,
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    const pavilion = new THREE.Group();
    pavilion.position.set(width >= 1024 ? 1.5 : 0, -0.35, 0);
    scene.add(pavilion);

    // Wireframe floorplan grid plane
    const gridHelper = new THREE.GridHelper(18, 24, 0xc8a97e, 0x3b352c);
    const gridMats = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMats.forEach((m, idx) => {
      m.transparent = true;
      m.opacity = idx === 0 ? 0.28 : 0.14;
      m.depthWrite = false;
    });
    gridHelper.position.y = -0.02;
    pavilion.add(gridHelper);

    const datumRingGeo = new THREE.RingGeometry(4.95, 4.98, 96);
    datumRingGeo.rotateX(-Math.PI / 2);
    const datumRingMat = new THREE.MeshBasicMaterial({
      color: 0xc8a97e,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const datumRing = new THREE.Mesh(datumRingGeo, datumRingMat);
    datumRing.position.y = 0.01;
    pavilion.add(datumRing);

    // Soft radial contact shadow plane
    const shadowPlaneGeo = new THREE.PlaneGeometry(11.5, 9.5);
    shadowPlaneGeo.rotateX(-Math.PI / 2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.position.y = 0.0;
    pavilion.add(shadowPlane);

    const addWireEdges = (
      parent: THREE.Object3D,
      geometry: THREE.BufferGeometry,
      material: THREE.LineBasicMaterial,
      pos: [number, number, number] = [0, 0, 0]
    ) => {
      const edges = new THREE.EdgesGeometry(geometry);
      const line = new THREE.LineSegments(edges, material);
      line.position.set(...pos);
      parent.add(line);
      return line;
    };

    const raycastTargets: THREE.Object3D[] = [];
    const registerZoneHit = (
      group: THREE.Group,
      zone: ZoneKey,
      size: [number, number, number],
      pos: [number, number, number]
    ) => {
      const proxyGeo = new THREE.BoxGeometry(...size);
      const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
      const proxy = new THREE.Mesh(proxyGeo, proxyMat);
      proxy.position.set(...pos);
      proxy.userData.zone = zone;
      group.add(proxy);
      raycastTargets.push(proxy);
    };

    // Layer 0: Stepped obsidian plinth & pool court
    const layerBase = new THREE.Group();
    const basePlinthGeo = new THREE.BoxGeometry(6.8, 0.22, 4.8);
    const basePlinth = new THREE.Mesh(basePlinthGeo, obsidianMat);
    basePlinth.position.y = 0.11;
    layerBase.add(basePlinth);
    addWireEdges(layerBase, basePlinthGeo, zoneWireMats.base, [0, 0.11, 0]);

    const stepSlabGeo = new THREE.BoxGeometry(5.8, 0.14, 3.8);
    const stepSlab = new THREE.Mesh(stepSlabGeo, darkSlateMat);
    stepSlab.position.set(-0.25, 0.29, -0.1);
    layerBase.add(stepSlab);

    const plinthTrimGeo = new THREE.BoxGeometry(6.84, 0.025, 4.84);
    const plinthTrim = new THREE.Mesh(plinthTrimGeo, brassMat);
    plinthTrim.position.y = 0.22;
    layerBase.add(plinthTrim);

    const poolGeo = new THREE.PlaneGeometry(2.3, 1.4);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a2630,
      roughness: 0.08,
      metalness: 0.65,
      clearcoat: 1,
    });
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.position.set(1.9, 0.232, 1.3);
    layerBase.add(pool);

    registerZoneHit(layerBase, 'base', [6.9, 0.45, 4.9], [0, 0.2, 0]);
    pavilion.add(layerBase);

    // Layer 1: Ground level travertine core, colonnade & smoked glass gallery
    const layerGround = new THREE.Group();
    const coreWallGeo = new THREE.BoxGeometry(2.4, 1.55, 2.1);
    const coreWall = new THREE.Mesh(coreWallGeo, travertineMat);
    coreWall.position.set(-1.3, 1.13, -0.5);
    layerGround.add(coreWall);
    addWireEdges(layerGround, coreWallGeo, zoneWireMats.ground, [-1.3, 1.13, -0.5]);

    const shearWallGeo = new THREE.BoxGeometry(0.18, 1.55, 2.9);
    const shearWall = new THREE.Mesh(shearWallGeo, travertineMat);
    shearWall.position.set(1.45, 1.13, -0.2);
    layerGround.add(shearWall);

    const colGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.55, 16);
    const colPositions: [number, number][] = [
      [2.4, 1.25],
      [2.4, -1.25],
      [0.35, 1.25],
      [-2.65, 1.25],
    ];
    colPositions.forEach(([x, z]) => {
      const col = new THREE.Mesh(colGeo, brassMat);
      col.position.set(x, 1.13, z);
      layerGround.add(col);
    });

    const glassFrontGeo = new THREE.BoxGeometry(2.55, 1.48, 0.04);
    const glassFront = new THREE.Mesh(glassFrontGeo, smokedGlassMat);
    glassFront.position.set(0.1, 1.1, 1.18);
    glassFront.renderOrder = 2;
    layerGround.add(glassFront);

    const glassSideGeo = new THREE.BoxGeometry(0.04, 1.48, 2.35);
    const glassSide = new THREE.Mesh(glassSideGeo, smokedGlassMat);
    glassSide.position.set(2.38, 1.1, 0.0);
    glassSide.renderOrder = 2;
    layerGround.add(glassSide);

    registerZoneHit(layerGround, 'ground', [5.2, 1.55, 3.2], [-0.1, 1.12, -0.1]);
    pavilion.add(layerGround);

    // Layer 2: Cantilevered upper travertine deck & instanced brass louver fins
    const layerUpper = new THREE.Group();
    const deckGeo = new THREE.BoxGeometry(6.3, 0.24, 3.6);
    const deck = new THREE.Mesh(deckGeo, travertineMat);
    deck.position.set(0.55, 2.02, 0.2);
    layerUpper.add(deck);
    addWireEdges(layerUpper, deckGeo, zoneWireMats.upper, [0.55, 2.02, 0.2]);

    const deckTrimGeo = new THREE.BoxGeometry(6.34, 0.03, 3.64);
    const deckTrim = new THREE.Mesh(deckTrimGeo, brassMat);
    deckTrim.position.set(0.55, 1.9, 0.2);
    layerUpper.add(deckTrim);

    const upperBoxGeo = new THREE.BoxGeometry(3.4, 1.25, 2.6);
    const upperBox = new THREE.Mesh(upperBoxGeo, obsidianMat);
    upperBox.position.set(-0.75, 2.76, -0.05);
    layerUpper.add(upperBox);
    addWireEdges(layerUpper, upperBoxGeo, zoneWireMats.upper, [-0.75, 2.76, -0.05]);

    const upperGlassGeo = new THREE.BoxGeometry(1.9, 1.18, 2.52);
    const upperGlass = new THREE.Mesh(upperGlassGeo, smokedGlassMat);
    upperGlass.position.set(1.92, 2.73, -0.05);
    upperGlass.renderOrder = 3;
    layerUpper.add(upperGlass);

    const finCount = 22;
    const finGeo = new THREE.BoxGeometry(0.035, 1.14, 0.14);
    const fins = new THREE.InstancedMesh(finGeo, brassMat, finCount);
    for (let i = 0; i < finCount; i++) {
      const t = i / (finCount - 1);
      _tempDummy.position.set(-2.2 + t * 2.9, 2.74, 1.32);
      _tempDummy.rotation.set(0, 0.22, 0);
      _tempDummy.scale.set(1, 1, 1);
      _tempDummy.updateMatrix();
      fins.setMatrixAt(i, _tempDummy.matrix);
    }
    fins.instanceMatrix.needsUpdate = true;
    fins.computeBoundingSphere();
    layerUpper.add(fins);

    registerZoneHit(layerUpper, 'upper', [6.4, 1.5, 3.7], [0.5, 2.62, 0.1]);
    pavilion.add(layerUpper);

    // Layer 3: Floating roof canopy, skylight frame & soft volumetric atrium beam
    const layerRoof = new THREE.Group();
    const roofGeo = new THREE.BoxGeometry(5.6, 0.16, 3.3);
    const roof = new THREE.Mesh(roofGeo, travertineMat);
    roof.position.set(0.15, 3.48, 0.05);
    layerRoof.add(roof);
    addWireEdges(layerRoof, roofGeo, zoneWireMats.roof, [0.15, 3.48, 0.05]);

    const skyWireGeo = new THREE.BoxGeometry(5.9, 0.01, 3.55);
    addWireEdges(layerRoof, skyWireGeo, zoneWireMats.roof, [0.15, 4.08, 0.05]);

    const roofBrassGeo = new THREE.BoxGeometry(5.66, 0.028, 3.36);
    const roofBrass = new THREE.Mesh(roofBrassGeo, brassMat);
    roofBrass.position.set(0.15, 3.39, 0.05);
    layerRoof.add(roofBrass);

    const beamGeo = new THREE.ConeGeometry(2.1, 4.2, 32, 1, true);
    const beam = new THREE.Mesh(beamGeo, lightBeamMat);
    beam.position.set(0.75, 2.1, 0.1);
    beam.renderOrder = 4;
    layerRoof.add(beam);

    registerZoneHit(layerRoof, 'roof', [5.9, 0.85, 3.6], [0.15, 3.72, 0.05]);
    pavilion.add(layerRoof);

    // Instanced subtle blueprint corner ticks around the ground grid
    const tickCount = 24;
    const tickGeo = new THREE.BoxGeometry(0.12, 0.012, 0.025);
    const ticks = new THREE.InstancedMesh(tickGeo, brassMat, tickCount);
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const radius = 5.35;
      _tempDummy.position.set(Math.cos(angle) * radius, 0.015, Math.sin(angle) * radius);
      _tempDummy.rotation.set(0, -angle, 0);
      _tempDummy.scale.set(i % 6 === 0 ? 1.8 : 0.9, 1, 1);
      _tempDummy.updateMatrix();
      ticks.setMatrixAt(i, _tempDummy.matrix);
    }
    ticks.instanceMatrix.needsUpdate = true;
    ticks.computeBoundingSphere();
    pavilion.add(ticks);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Interactive orbit drag + hover raycast + parallax state
    const raycaster = new THREE.Raycaster();
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const gyro = { x: 0, y: 0 };
    const drag = {
      active: false,
      moved: false,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      yawOffset: 0,
      pitchOffset: 0,
      targetYaw: 0,
      targetPitch: 0,
    };

    let scrollFactor = 0;
    let currentExplode = 0;
    let currentHovered: ZoneKey | null = null;
    let lastRaycastTime = 0;
    const currentCamPos = new THREE.Vector3(...CAMERA_TARGETS.perspective.pos);
    const currentLookAt = new THREE.Vector3(...CAMERA_TARGETS.perspective.lookAt);

    // Smooth material & lighting transition scratch colors
    const targetSlabColor = new THREE.Color(FINISH_PALETTES.travertine.slabHex);
    const targetTrimColor = new THREE.Color(FINISH_PALETTES.travertine.trimHex);
    const targetBodyColor = new THREE.Color(FINISH_PALETTES.travertine.bodyHex);
    const targetWireColor = new THREE.Color(FINISH_PALETTES.travertine.wireHex);
    const targetBeamColor = new THREE.Color(FINISH_PALETTES.travertine.beamHex);
    const targetAmbientColor = new THREE.Color(0xd9e1ee);
    const targetKeyColor = new THREE.Color(0xffe7c2);

    let inView = true;
    let tabVisible = !document.hidden;
    let frameId = 0;
    let disposed = false;
    let contextLost = false;
    const clock = new THREE.Clock();

    const updateNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      return true;
    };

    const pickZone = (e: PointerEvent): ZoneKey | null => {
      if (!updateNdc(e)) return null;
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.zone as ZoneKey) ?? null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      drag.active = true;
      drag.moved = false;
      drag.startX = e.clientX;
      drag.startY = e.clientY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width && rect.height) {
        pointer.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.targetY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }

      if (drag.active) {
        const dx = e.clientX - drag.lastX;
        const dy = e.clientY - drag.lastY;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
        if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6) {
          drag.moved = true;
        }
        drag.targetYaw += dx * 0.008;
        drag.targetPitch = THREE.MathUtils.clamp(
          drag.targetPitch + dy * 0.004,
          -0.28,
          0.38
        );
        return;
      }

      // Throttled raycast hover inspection (20Hz max)
      const now = performance.now();
      if (now - lastRaycastTime > 50) {
        lastRaycastTime = now;
        const hitZone = pickZone(e);
        if (hitZone !== currentHovered) {
          currentHovered = hitZone;
          setHoveredZone(hitZone);
          renderer.domElement.style.cursor = hitZone ? 'pointer' : 'grab';
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!drag.active) return;
      drag.active = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (!drag.moved) {
        const hitZone = pickZone(e);
        if (hitZone) {
          const next = activeZoneRef.current === hitZone ? null : hitZone;
          activeZoneRef.current = next;
          setActiveZone(next);
          if (next) {
            // Gently open sections when inspecting an individual architectural layer
            if (explodeRef.current < 0.25) {
              setExplode(0.32);
            }
          }
        }
      }
      renderer.domElement.style.cursor = currentHovered ? 'pointer' : 'grab';
    };

    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
      if (!drag.active && currentHovered !== null) {
        currentHovered = null;
        setHoveredZone(null);
      }
    };

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      gyro.x = THREE.MathUtils.clamp(e.gamma / 30, -1, 1);
      gyro.y = THREE.MathUtils.clamp((e.beta - 45) / 30, -1, 1);
    };

    const onScroll = () => {
      const maxScroll = Math.max(window.innerHeight, 600);
      scrollFactor = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };

    const onResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      pavilion.position.x = w >= 1024 ? 1.5 : 0;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
    };

    const onContextRestored = () => {
      contextLost = false;
      if (inView && tabVisible && !disposed) {
        clock.getDelta();
        scheduleNext();
      }
    };

    const onVisibilityChange = () => {
      tabVisible = !document.hidden;
      if (tabVisible && inView && !disposed && !contextLost) {
        clock.getDelta();
        scheduleNext();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const wasInView = inView;
        inView = Boolean(entry?.isIntersecting);
        if (inView && !wasInView && tabVisible && !disposed && !contextLost) {
          clock.getDelta();
          scheduleNext();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    let lastResetSignal = resetSignalRef.current;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed || !inView || !tabVisible || contextLost) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function scheduleNext() {
      if (disposed || !inView || !tabVisible || contextLost) return;
      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = window.requestAnimationFrame(renderFrame);
      }
    }

    function renderFrame() {
      if (disposed || !inView || !tabVisible || contextLost) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (resetSignalRef.current !== lastResetSignal) {
        lastResetSignal = resetSignalRef.current;
        pointer.targetX = 0;
        pointer.targetY = 0;
        gyro.x = 0;
        gyro.y = 0;
        drag.targetYaw = 0;
        drag.targetPitch = 0;
      }

      const dampLambda = 4.5;
      pointer.x = THREE.MathUtils.damp(
        pointer.x,
        pointer.targetX || gyro.x * 0.6,
        dampLambda,
        delta
      );
      pointer.y = THREE.MathUtils.damp(
        pointer.y,
        pointer.targetY || gyro.y * 0.5,
        dampLambda,
        delta
      );
      drag.yawOffset = THREE.MathUtils.damp(drag.yawOffset, drag.targetYaw, 6, delta);
      drag.pitchOffset = THREE.MathUtils.damp(drag.pitchOffset, drag.targetPitch, 6, delta);

      const idleDrift = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.28) * 0.08;
      const targetRotY =
        -0.22 + drag.yawOffset + pointer.x * 0.24 + scrollFactor * 0.55 + idleDrift;
      const targetRotX =
        drag.pitchOffset + pointer.y * 0.06 + scrollFactor * 0.08;

      pavilion.rotation.y = THREE.MathUtils.damp(pavilion.rotation.y, targetRotY, 4.2, delta);
      pavilion.rotation.x = THREE.MathUtils.damp(pavilion.rotation.x, targetRotX, 4.2, delta);

      // Smoothly separate floor layers
      currentExplode = THREE.MathUtils.damp(currentExplode, explodeRef.current, 5.5, delta);
      layerGround.position.y = currentExplode * 0.45;
      layerUpper.position.y = currentExplode * 1.15;
      layerRoof.position.y = currentExplode * 1.85;

      // Subtle pulse emphasis on selected or hovered architectural zone
      const selected = activeZoneRef.current;
      (['base', 'ground', 'upper', 'roof'] as ZoneKey[]).forEach((key) => {
        const isSelected = selected === key;
        const isHovered = currentHovered === key;
        const targetOpacity = isSelected ? 0.96 : isHovered ? 0.78 : key === 'base' ? 0.2 : 0.42;
        zoneWireMats[key].opacity = THREE.MathUtils.damp(
          zoneWireMats[key].opacity,
          targetOpacity,
          8,
          delta
        );
      });

      // Smoothly morph PBR material palette when finish swatches change
      const palette = FINISH_PALETTES[finishRef.current];
      targetSlabColor.setHex(palette.slabHex);
      targetTrimColor.setHex(palette.trimHex);
      targetBodyColor.setHex(palette.bodyHex);
      targetWireColor.setHex(palette.wireHex);
      targetBeamColor.setHex(palette.beamHex);

      travertineMat.color.lerp(targetSlabColor, 1 - Math.exp(-6 * delta));
      brassMat.color.lerp(targetTrimColor, 1 - Math.exp(-6 * delta));
      obsidianMat.color.lerp(targetBodyColor, 1 - Math.exp(-6 * delta));
      datumRingMat.color.lerp(targetWireColor, 1 - Math.exp(-6 * delta));
      lightBeamMat.color.lerp(targetBeamColor, 1 - Math.exp(-6 * delta));
      (['base', 'ground', 'upper', 'roof'] as ZoneKey[]).forEach((key) => {
        zoneWireMats[key].color.lerp(targetWireColor, 1 - Math.exp(-6 * delta));
      });

      // Smoothly adjust the single ambient + directional light pair for Dusk / Daylight moods
      const isDay = lightingRef.current === 'daylight';
      targetAmbientColor.setHex(isDay ? 0xeef3f9 : 0xd9e1ee);
      targetKeyColor.setHex(isDay ? 0xfff8eb : 0xffe7c2);
      ambientLight.color.lerp(targetAmbientColor, 1 - Math.exp(-5 * delta));
      keyLight.color.lerp(targetKeyColor, 1 - Math.exp(-5 * delta));
      ambientLight.intensity = THREE.MathUtils.damp(
        ambientLight.intensity,
        isDay ? 1.15 : 0.65,
        5,
        delta
      );
      keyLight.intensity = THREE.MathUtils.damp(
        keyLight.intensity,
        isDay ? 3.1 : 2.25,
        5,
        delta
      );
      lightBeamMat.opacity = THREE.MathUtils.damp(
        lightBeamMat.opacity,
        isDay ? 0.032 : 0.058,
        5,
        delta
      );

      // Smooth camera transition
      const camTarget = CAMERA_TARGETS[presetRef.current];
      currentCamPos.x = THREE.MathUtils.damp(
        currentCamPos.x,
        camTarget.pos[0] + pointer.x * 0.48,
        3.4,
        delta
      );
      currentCamPos.y = THREE.MathUtils.damp(
        currentCamPos.y,
        camTarget.pos[1] - pointer.y * 0.3 + scrollFactor * 0.55,
        3.4,
        delta
      );
      currentCamPos.z = THREE.MathUtils.damp(currentCamPos.z, camTarget.pos[2], 3.4, delta);

      currentLookAt.x = THREE.MathUtils.damp(currentLookAt.x, camTarget.lookAt[0], 3.8, delta);
      currentLookAt.y = THREE.MathUtils.damp(
        currentLookAt.y,
        camTarget.lookAt[1] + currentExplode * 0.6,
        3.8,
        delta
      );
      currentLookAt.z = THREE.MathUtils.damp(currentLookAt.z, camTarget.lookAt[2], 3.8, delta);

      camera.position.copy(currentCamPos);
      _tempLook.copy(currentLookAt);
      camera.lookAt(_tempLook);

      renderer.render(scene, camera);

      scheduleNext();
    }

    renderer.render(scene, camera);
    scheduleNext();

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      observer.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('deviceorientation', onDeviceOrientation);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });

      travertineTex.dispose();
      contactShadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleReset = () => {
    setPreset('perspective');
    setExplode(0);
    setFinish('travertine');
    setLighting('dusk');
    setActiveZone(null);
    resetSignalRef.current += 1;
  };

  const inspectedZone = activeZone ?? hoveredZone;
  const inspectedMeta = inspectedZone ? ARCHITECTURAL_ZONES[inspectedZone] : null;

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      aria-label="Interactive 3D architectural model — drag to rotate or click any structural layer to inspect"
    >
      {/* Subtle obsidian vignette & warm zenith glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            lighting === 'daylight'
              ? 'radial-gradient(ellipse 72% 64% at 68% 45%, rgba(235,230,220,0.18) 0%, rgba(28,32,38,0.45) 50%, rgba(11,11,13,0.96) 100%)'
              : 'radial-gradient(ellipse 68% 60% at 68% 45%, rgba(200,169,126,0.14) 0%, rgba(19,19,23,0.4) 48%, rgba(11,11,13,0.98) 100%)',
        }}
      />

      {/* WebGL Canvas mount container — interactive drag & click zone picking */}
      {!webglFailed ? (
        <div ref={mountRef} className="absolute inset-0 h-full w-full touch-pan-y" />
      ) : (
        <div className="arch-grid-bg absolute inset-0 flex items-center justify-center">
          <div className="relative h-64 w-64 sm:h-80 sm:w-80 lg:translate-x-44">
            <div className="absolute inset-x-4 bottom-8 h-24 border border-[#C8A97E]/30 bg-[#18181D]/90 [transform:perspective(900px)_rotateX(58deg)_rotateZ(-32deg)]" />
            <div className="absolute inset-x-8 bottom-20 h-24 border border-[#C8A97E]/45 bg-[#D4C9BA]/15 [transform:perspective(900px)_rotateX(58deg)_rotateZ(-32deg)]" />
            <div className="absolute inset-x-12 bottom-32 h-24 border border-[#C8A97E]/60 bg-[#C8A97E]/10 [transform:perspective(900px)_rotateX(58deg)_rotateZ(-32deg)]" />
          </div>
        </div>
      )}

      {/* Subtle left-side scrim for crisp typography contrast */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(11,11,13,0.9) 0%, rgba(11,11,13,0.58) 38%, rgba(11,11,13,0.06) 72%, rgba(11,11,13,0.24) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44"
        style={{
          background: 'linear-gradient(to top, #0B0B0D 0%, rgba(11,11,13,0) 100%)',
        }}
      />

      {/* Interactive collapsible bottom dock (no backdrop-filter over WebGL) */}
      {!webglFailed && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex flex-col items-center gap-2 px-4">
          {/* Dynamic architectural layer readout shown when hovering or clicking the 3D building */}
          {inspectedMeta && (
            <div className="pointer-events-none flex items-center gap-3 rounded-md border border-[#C8A97E]/40 bg-[#131317]/95 px-4 py-2 text-xs text-[#ECE6DD]">
              <span className="font-mono-num text-[#C8A97E]">
                {inspectedMeta.elevation}
              </span>
              <span aria-hidden="true" className="text-[#8A8379]">
                ·
              </span>
              <span className="font-medium">{inspectedMeta.label}</span>
              <span className="hidden text-[#B8B0A5] md:inline">
                — {inspectedMeta.detail}
              </span>
            </div>
          )}

          {/* Subtle drag-to-orbit cue on desktop when no layer is selected */}
          {!inspectedMeta && dockOpen && (
            <div className="pointer-events-none hidden items-center gap-1.5 text-[11px] text-[#8A8379] sm:flex">
              <Move3d className="h-3.5 w-3.5 text-[#C8A97E]/80" aria-hidden="true" />
              <span>Drag to rotate · Click any floor layer to inspect</span>
            </div>
          )}

          <div className="pointer-events-auto hidden flex-col items-center sm:flex">
            <button
              type="button"
              onClick={() => setDockOpen((open) => !open)}
              className="mb-1 inline-flex items-center gap-1.5 rounded-t-md border border-b-0 border-[#D6CBBD]/18 bg-[#131317]/94 px-3 py-1 text-[11px] font-medium text-[#B8B0A5] transition-colors hover:text-[#ECE6DD]"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Interactive controls</span>
                </>
              )}
            </button>

            <div
              className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-lg border border-[#D6CBBD]/16 bg-[#131317]/94 px-4 py-2 transition-all duration-200 ${
                dockOpen
                  ? 'translate-y-0 opacity-100'
                  : 'pointer-events-none translate-y-4 opacity-0'
              }`}
            >
              {/* View presets */}
              <div className="flex items-center gap-1" role="group" aria-label="Camera views">
                <Compass className="mr-1 h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                {(['perspective', 'plan', 'elevation'] as CameraPreset[]).map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setPreset(view)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                      preset === view
                        ? 'bg-[#C8A97E] text-[#0B0B0D]'
                        : 'text-[#B8B0A5] hover:bg-white/5 hover:text-[#ECE6DD]'
                    }`}
                  >
                    {view}
                  </button>
                ))}
              </div>

              <span className="h-4 w-px bg-[#D6CBBD]/16" aria-hidden="true" />

              {/* Material finish swatches */}
              <div className="flex items-center gap-2" role="group" aria-label="Material finish">
                <span className="text-[11px] text-[#8A8379]">Finish</span>
                {(Object.keys(FINISH_PALETTES) as FinishKey[]).map((key) => {
                  const item = FINISH_PALETTES[key];
                  const active = finish === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFinish(key)}
                      title={item.label}
                      aria-label={`${item.label} material finish`}
                      aria-pressed={active}
                      className={`flex h-6 w-6 items-center justify-center rounded-full border transition-transform ${
                        active
                          ? 'scale-110 border-[#ECE6DD]'
                          : 'border-[#D6CBBD]/30 hover:scale-105'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full"
                        style={{ backgroundColor: item.swatch }}
                      />
                    </button>
                  );
                })}
              </div>

              <span className="h-4 w-px bg-[#D6CBBD]/16" aria-hidden="true" />

              {/* Lighting mood toggle */}
              <button
                type="button"
                onClick={() =>
                  setLighting((prev) => (prev === 'dusk' ? 'daylight' : 'dusk'))
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D6CBBD]/14 px-2.5 py-1 text-xs font-medium text-[#ECE6DD] transition-colors hover:bg-white/5 whitespace-nowrap shrink-0"
                title="Switch lighting mood"
              >
                {lighting === 'dusk' ? (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                    <span>Dusk</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                    <span>Daylight</span>
                  </>
                )}
              </button>

              <span className="h-4 w-px bg-[#D6CBBD]/16" aria-hidden="true" />

              {/* Exploded section layers slider */}
              <label className="flex items-center gap-2 text-xs text-[#B8B0A5]">
                <Layers className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                <span className="whitespace-nowrap">Sections</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explode}
                  onChange={(e) => setExplode(parseFloat(e.target.value))}
                  className="arch-slider w-20"
                  aria-label="Separate architectural floor layers"
                />
              </label>

              <span className="h-4 w-px bg-[#D6CBBD]/16" aria-hidden="true" />

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[#B8B0A5] transition-colors hover:bg-white/5 hover:text-[#ECE6DD] whitespace-nowrap shrink-0"
                title="Reset 3D view"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
