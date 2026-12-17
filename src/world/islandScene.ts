import * as THREE from 'three';
import type { AvatarId } from '../game/storage.ts';
import type { HatId } from '../game/storage.ts';
import type { LoadedQuestion } from '../data/types.ts';
import { createIslandInteractables, type NearbyInteractable } from './islandInteractables.ts';
import { getIslandTheme } from './islandThemes.ts';

export interface IslandWorldHandle {
  setMoveInput(dx: number, dz: number): void;
  triggerJump(): void;
  setCompletedIds(ids: ReadonlySet<string>): void;
  setPaused(paused: boolean): void;
  dispose(): void;
}

export interface IslandWorldOptions {
  avatarId: AvatarId;
  hatId: HatId;
  islandCode: string;
  islandName: string;
  questions: ReadonlyArray<LoadedQuestion>;
  completedIds: ReadonlySet<string>;
  onNearbyChange?: (node: NearbyInteractable | null) => void;
  onInteract?: (questionId: string) => void;
}

const avatarColors: Record<AvatarId, { shirt: number; accent: number }> = {
  cendrawasih: { shirt: 0x4d74e8, accent: 0xf6c453 },
  'kura-kura-laut': { shirt: 0x39a96b, accent: 0x75d5c5 },
  'kupu-kupu-pelangi': { shirt: 0xd85ca8, accent: 0xf3c84b },
  'kucing-hutan': { shirt: 0xb86b45, accent: 0xf0d09b },
};

const box = (size: [number, number, number], color: number): THREE.Mesh =>
  new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshLambertMaterial({ color }));
const add = (parent: THREE.Object3D, mesh: THREE.Object3D, position: [number, number, number]): void => {
  mesh.position.set(...position);
  parent.add(mesh);
};

const disposeSceneResources = (scene: THREE.Scene): void => {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => material.dispose());
  });
};

export function createExplorerCharacter(avatarId: AvatarId, hatId: HatId = 'none'): { root: THREE.Group; limbs: THREE.Object3D[] } {
  const colors = avatarColors[avatarId];
  const root = new THREE.Group();
  const limbs: THREE.Object3D[] = [];
  const body = box([1.05, 1.25, 0.7], colors.shirt);
  add(root, body, [0, 1.7, 0]);
  const head = box([1.15, 1.05, 0.9], colors.accent);
  add(root, head, [0, 3.05, 0]);
  [-0.27, 0.27].forEach((x) => add(root, box([0.13, 0.17, 0.08], 0x203040), [x, 3.13, -0.48]));
  if (hatId === 'explorer') { add(root, box([1.45, 0.16, 1.2], 0x3d76c8), [0, 3.62, 0]); add(root, box([0.9, 0.48, 0.85], 0xd69a55), [0, 3.85, 0]); }
  if (hatId === 'crown') { add(root, new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.58, 5), new THREE.MeshStandardMaterial({ color: 0xf2c94c })), [0, 3.8, 0]); }
  if (hatId === 'flower') { for (let index = 0; index < 5; index += 1) { const angle = index * Math.PI * 2 / 5; add(root, box([0.26, 0.16, 0.16], 0xf28ba8), [Math.cos(angle) * 0.34, 3.68 + Math.sin(angle) * 0.14, 0]); } add(root, box([0.2, 0.2, 0.2], 0xf3d35c), [0, 3.68, 0]); }
  [-0.72, 0.72].forEach((x) => { const arm = box([0.28, 1.05, 0.3], colors.shirt); add(root, arm, [x, 1.75, 0]); limbs.push(arm); });
  [-0.3, 0.3].forEach((x) => { const leg = box([0.35, 0.85, 0.42], 0x29344a); add(root, leg, [x, 0.67, 0]); limbs.push(leg); });
  return { root, limbs };
}

function populateIsland(scene: THREE.Scene, islandCode: string): void {
  const theme = getIslandTheme(islandCode);
  const ocean = new THREE.Mesh(new THREE.CircleGeometry(28, 48), new THREE.MeshLambertMaterial({ color: theme.ocean }));
  ocean.rotation.x = -Math.PI / 2;
  scene.add(ocean);
  [[18, 0.6, 15], [15, 0.45, 12], [12, 0.3, 9]].forEach(([width, y, depth]) => {
    const island = box([width, y, depth], theme.grass);
    island.position.y = (y as number) / 2 - 0.1;
    scene.add(island);
  });
  const path = box([2.4, 0.12, 13], theme.path); path.position.set(0, 0.55, 0); scene.add(path);
  if (theme.decor === 'water') { const stream = box([1.4, 0.08, 13], theme.accent); stream.position.set(4.2, 0.61, 0); scene.add(stream); }
  if (theme.decor === 'dew') { const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.12, 24), new THREE.MeshLambertMaterial({ color: theme.accent })); pool.position.set(-4, 0.62, -2); scene.add(pool); }
  [-1, 1].forEach((x) => { const bridge = box([1.3, 0.25, 4], theme.accent); bridge.position.set(x * 6.5, 0.7, -3); scene.add(bridge); });
  [[-6, 1.6, -4], [6, 1.6, -4], [-7, 1.6, 4], [7, 1.6, 4]].forEach(([x, y, z]) => {
    const trunk = box([0.65, 2, 0.65], 0x805236); trunk.position.set(x, y, z); scene.add(trunk);
    const crown = box([2.1, 1.7, 2.1], theme.grass); crown.position.set(x, y + 1.55, z); scene.add(crown);
  });
  [[-4, 0.75, 4], [4, 0.75, 4], [-4, 0.75, -1], [4, 0.75, -1]].forEach(([x, y, z]) => {
    const flower = box([0.35, 0.35, 0.35], theme.accent); flower.position.set(x, y, z); scene.add(flower);
  });
  if (theme.decor === 'lanterns' || theme.decor === 'drums') [-5.5, 5.5].forEach((x) => { const prop = box([1.1, 1.1, 1.1], theme.accent); prop.position.set(x, 1.15, 0); scene.add(prop); });
  if (theme.decor === 'bridges') [-4.5, 0, 4.5].forEach((z) => { const fence = box([0.35, 1.1, 0.35], theme.guardianAccessory); fence.position.set(-5.5, 1.05, z); scene.add(fence); });
}

export function mountIsland3DWorld(container: HTMLElement, options: IslandWorldOptions): IslandWorldHandle {
  const fallback = (): IslandWorldHandle => {
    container.innerHTML = '<div class="world-fallback" role="status"><strong>Dunia 3D belum tersedia di perangkat ini.</strong><span>Kamu tetap bisa belajar lewat Mode Soal Cepat.</span></div>';
    return { setMoveInput: () => undefined, triggerJump: () => undefined, setCompletedIds: () => undefined, setPaused: () => undefined, dispose: () => { container.replaceChildren(); } };
  };
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
  if (!context) return fallback();
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false }); } catch (error) { console.warn('WebGL tidak dapat dibuat.', error); return fallback(); }
  container.replaceChildren(canvas);
  canvas.setAttribute('aria-label', `Dunia 3D ${options.islandName}`);
  const theme = getIslandTheme(options.islandCode);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(theme.sky);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b9f78, 2.2));
  const sunlight = new THREE.DirectionalLight(0xffffff, 2.1); sunlight.position.set(-8, 14, 10); scene.add(sunlight);
  populateIsland(scene, options.islandCode);
  const interactables = createIslandInteractables(options.islandCode, options.questions, options.completedIds); scene.add(interactables.group);
  const character = createExplorerCharacter(options.avatarId, options.hatId); scene.add(character.root); character.root.position.set(0, 0.6, 5);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100); camera.position.set(0, 5, 11);
  const input = { x: 0, z: 0 }; let verticalVelocity = 0; let grounded = true; let frame = 0; let disposed = false; let paused = false; let last = performance.now(); let nearby: NearbyInteractable | null = null;
  const keys = new Set<string>();
  const movementKeys = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd']);
  const clearInput = (): void => { input.x = 0; input.z = 0; keys.clear(); };
  const updateNearby = (): void => { const next = interactables.findNearby(character.root.position, 2.6); if (next?.questionId === nearby?.questionId) return; nearby = next; options.onNearbyChange?.(nearby); };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (paused || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const key = event.key.toLowerCase();
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('input, select, textarea, [contenteditable]') || ((key === 'enter' || key === ' ') && target?.closest('button, a[href]'))) return;
    if ((key === 'e' || key === 'enter') && nearby) {
      event.preventDefault();
      if (!event.repeat) options.onInteract?.(nearby.questionId);
    } else if (movementKeys.has(key) || key === ' ') {
      event.preventDefault();
      if (key === ' ') { if (!event.repeat) jump(); } else keys.add(key);
    }
  };
  const onKeyUp = (event: KeyboardEvent): void => { keys.delete(event.key.toLowerCase()); };
  const resize = (): void => { const width = Math.max(container.clientWidth, 320); const height = Math.max(container.clientHeight, 260); renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); };
  const jump = (): void => { if (grounded) { verticalVelocity = 7; grounded = false; } };
  window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp); window.addEventListener('blur', clearInput); window.addEventListener('resize', resize); resize();
  const animate = (now: number): void => { if (disposed) return; frame = requestAnimationFrame(animate); const delta = Math.min((now - last) / 1000, 0.05); last = now;
    const keyboardX = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    const keyboardZ = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    const moveX = paused ? 0 : input.x || keyboardX; const moveZ = paused ? 0 : input.z || keyboardZ; const moving = moveX !== 0 || moveZ !== 0;
    if (!paused) { character.root.position.x = THREE.MathUtils.clamp(character.root.position.x + moveX * delta * 5, -theme.bounds.x, theme.bounds.x); character.root.position.z = THREE.MathUtils.clamp(character.root.position.z + moveZ * delta * 5, -theme.bounds.z, theme.bounds.z); verticalVelocity -= 18 * delta; character.root.position.y = Math.max(0.6, character.root.position.y + verticalVelocity * delta); if (character.root.position.y <= 0.6) { character.root.position.y = 0.6; verticalVelocity = 0; grounded = true; } }
    if (moving) character.root.rotation.y = Math.atan2(moveX, moveZ); character.limbs.forEach((limb, index) => { limb.rotation.x = moving ? Math.sin(now / 110 + index * Math.PI) * 0.45 : 0; }); interactables.animate(now); updateNearby();
    const target = character.root.position.clone().add(new THREE.Vector3(0, 1.6, 0)); const desired = target.clone().add(new THREE.Vector3(0, 4.2, 8)); camera.position.lerp(desired, 1 - Math.pow(0.001, delta)); camera.lookAt(target); renderer.render(scene, camera);
  };
  frame = requestAnimationFrame(animate);
  return {
    setMoveInput: (dx, dz) => { if (!paused) { input.x = THREE.MathUtils.clamp(dx, -1, 1); input.z = THREE.MathUtils.clamp(dz, -1, 1); } },
    triggerJump: () => { if (!paused) jump(); }, setCompletedIds: interactables.setCompletedIds,
    setPaused: (value) => { paused = value; clearInput(); },
    dispose: () => { if (disposed) return; disposed = true; cancelAnimationFrame(frame); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', clearInput); window.removeEventListener('resize', resize); disposeSceneResources(scene); renderer.dispose(); canvas.remove(); },
  };
}