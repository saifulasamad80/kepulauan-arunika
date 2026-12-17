import * as THREE from 'three';
import { getIslandGuardian } from '../game/guardians';
import { getIslandTheme } from './islandThemes';

export interface NearbyInteractable {
  questionId: string;
  label: string;
  distance: number;
}

interface InteractableConfig {
  questionId: string;
  label: string;
  position: [number, number];
  kind: 'bridge' | 'sign' | 'lantern' | 'compost' | 'flower' | 'crayon' | 'flag' | 'guardian';
}

interface InteractableNode {
  config: InteractableConfig;
  root: THREE.Group;
  crystal: THREE.Mesh;
  stars: THREE.Group;
  finish: (completed: boolean) => void;
}

export interface IslandInteractablesHandle {
  group: THREE.Group;
  findNearby(position: THREE.Vector3, radius: number): NearbyInteractable | null;
  setCompletedIds(ids: ReadonlySet<string>): void;
  animate(now: number): void;
}

const INTERACTABLE_CONFIGS: ReadonlyArray<InteractableConfig> = [
  { questionId: 'ARU-07-08-LW-001', label: 'Jembatan Bendera', position: [-5.2, 1.8], kind: 'bridge' },
  { questionId: 'ARU-07-08-LW-002', label: 'Papan Petunjuk', position: [-3.1, -1.8], kind: 'sign' },
  { questionId: 'ARU-07-08-LW-003', label: 'Lentera Warna', position: [0, -2.2], kind: 'lantern' },
  { questionId: 'ARU-07-08-LW-004', label: 'Kebun Kompos', position: [3.1, -1.8], kind: 'compost' },
  { questionId: 'ARU-07-08-LW-005', label: 'Jalur Bunga', position: [5.2, 1.8], kind: 'flower' },
  { questionId: 'ARU-07-08-LW-006', label: 'Pos Krayon', position: [-2.8, 2.5], kind: 'crayon' },
  { questionId: 'ARU-07-08-LW-007', label: 'Tiang Bendera', position: [2.8, 2.5], kind: 'flag' },
  { questionId: 'ARU-07-08-LW-008', label: 'Guardian Pelangi Nara', position: [0, -5], kind: 'guardian' },
];

const box = (size: [number, number, number], color: number): THREE.Mesh =>
  new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshStandardMaterial({ color }));
const cylinder = (radius: number, height: number, color: number): THREE.Mesh =>
  new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 12), new THREE.MeshStandardMaterial({ color }));
const add = (parent: THREE.Object3D, child: THREE.Object3D, position: [number, number, number]): void => {
  child.position.set(...position);
  parent.add(child);
};

function starGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  for (let index = 0; index < 10; index += 1) {
    const angle = -Math.PI / 2 + index * Math.PI / 5;
    const radius = index % 2 === 0 ? 0.38 : 0.17;
    const point = new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
    if (index === 0) shape.moveTo(point.x, point.y); else shape.lineTo(point.x, point.y);
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

function buildVisual(root: THREE.Group, config: InteractableConfig, guardianColors: { body: number; accessory: number }): InteractableNode['finish'] {
  if (config.kind === 'bridge') {
    [-0.85, 0.85].forEach((x) => add(root, cylinder(0.08, 2.4, 0x805236), [x, 1.2, 0]));
    add(root, box([2.1, 0.18, 0.85], 0xe87c88), [0, 0.28, 0]);
    [0xe87c88, 0xf2c94c, 0x7b91e8].forEach((color, index) => add(root, box([0.45, 0.36, 0.06], color), [(index - 1) * 0.5, 1.75, 0]));
  } else if (config.kind === 'sign') {
    add(root, cylinder(0.1, 2.1, 0x805236), [0, 1.05, 0]);
    add(root, box([1.5, 0.75, 0.12], 0xc98d52), [0, 1.55, 0]);
  } else if (config.kind === 'lantern') {
    add(root, cylinder(0.1, 2.2, 0x805236), [0, 1.1, 0]);
    const bulb = new THREE.MeshStandardMaterial({ color: 0xf2c94c, emissive: 0x4a2e00 });
    add(root, new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), bulb), [0, 2.35, 0]);
    return (completed) => { bulb.color.setHex(completed ? 0xff8a26 : 0xf2c94c); bulb.emissive.setHex(completed ? 0xff6300 : 0x4a2e00); };
  } else if (config.kind === 'compost') {
    add(root, new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.9, 12), new THREE.MeshStandardMaterial({ color: 0x9a6b3f })), [0, 0.45, 0]);
    [-0.35, 0.35].forEach((x) => add(root, box([0.16, 0.8, 0.12], 0x43a85e), [x, 1.05, 0]));
  } else if (config.kind === 'flower') {
    add(root, new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.7, 12), new THREE.MeshStandardMaterial({ color: 0x9a6b3f })), [0, 0.35, 0]);
    const flower = new THREE.Group(); root.add(flower);
    add(flower, cylinder(0.065, 0.7, 0x26804c), [0, 0.95, 0]);
    for (let i = 0; i < 5; i += 1) { const angle = i * Math.PI * 2 / 5; add(flower, box([0.18, 0.18, 0.14], 0xf28ba8), [Math.cos(angle) * 0.17, 1.33 + Math.sin(angle) * 0.17, 0]); }
    add(flower, box([0.18, 0.18, 0.19], 0xf3d35c), [0, 1.33, 0]);
    return (completed) => { flower.visible = completed; };
  } else if (config.kind === 'crayon') {
    add(root, box([1.8, 0.18, 0.9], 0xc98d52), [0, 1.05, 0]);
    [-0.68, 0.68].forEach((x) => add(root, box([0.2, 1, 0.7], 0x805236), [x, 0.5, 0])); add(root, box([1.55, 0.2, 0.45], 0xd99a50), [0, 1.2, 0]);
    [-0.55, 0, 0.55].forEach((x, index) => add(root, box([0.18, 0.75, 0.18], [0xe87c88, 0xf2c94c, 0x7b91e8][index] ?? 0xe87c88), [x, 1.5, 0]));
  } else if (config.kind === 'flag') {
    add(root, cylinder(0.1, 2.9, 0x805236), [0, 1.45, 0]);
    add(root, box([0.95, 0.58, 0.05], 0x7b91e8), [0.45, 2.35, 0]);
  } else {
    add(root, box([0.9, 1.35, 0.65], guardianColors.body), [0, 1.25, 0]);
    add(root, box([1.05, 0.9, 0.8], guardianColors.accessory), [0, 2.4, 0]);
    [-0.23, 0.23].forEach((x) => { add(root, box([0.13, 0.15, 0.08], 0x29344a), [x, 2.48, 0.42]); add(root, box([0.28, 0.58, 0.38], 0x7b91e8), [x, 0.3, 0]); });
    add(root, box([0.31, 0.08, 0.06], 0x875234), [0, 2.24, 0.42]);
    add(root, new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.45, 5), new THREE.MeshStandardMaterial({ color: guardianColors.accessory })), [0, 3.1, 0]);
    [-0.72, 0.72].forEach((x) => add(root, box([0.5, 0.7, 0.12], x < 0 ? 0xd85ca8 : 0x7b91e8), [x, 2.1, 0]));
  }
  return () => undefined;
}

function createNode(config: InteractableConfig, completed: boolean, guardianColors: { body: number; accessory: number }): InteractableNode {
  const root = new THREE.Group(); root.name = config.label;
  const finish = buildVisual(root, config, guardianColors);
  root.position.set(config.position[0], 0.6, config.position[1]);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.29), new THREE.MeshStandardMaterial({ color: 0xffdc45, emissive: 0x886000 }));
  const stars = new THREE.Group();
  const markerY = { bridge: 2.85, sign: 2.55, lantern: 3.08, compost: 1.85, flower: 2, crayon: 2.38, flag: 3.35, guardian: 3.85 }[config.kind];
  for (const x of config.kind === 'guardian' ? [-1, 0, 1] : [0]) {
    const star = new THREE.Mesh(starGeometry(), new THREE.MeshStandardMaterial({ color: 0xffcf44, emissive: 0x957000, side: THREE.DoubleSide }));
    add(stars, star, [x, x === 0 ? 0 : -0.3, 0]);
  }
  add(root, crystal, [0, markerY, 0]); add(root, stars, [0, markerY, 0]);
  const setCompleted = (value: boolean): void => { crystal.visible = !value; stars.visible = value; finish(value); };
  setCompleted(completed);
  return { config, root, crystal, stars, finish: setCompleted };
}

export function createIslandInteractables(islandCode: string, questions: ReadonlyArray<{ item: { question_id: string; topic: string; gameplay_trigger: string } }>, completedIds: ReadonlySet<string>): IslandInteractablesHandle {
  const group = new THREE.Group();
  const configs = islandCode === 'LW' ? INTERACTABLE_CONFIGS : questions.map((question, index) => {
    const last = index === questions.length - 1;
    const regular = index < questions.length - 1 ? index : Math.max(0, index - 1);
    const position: [number, number] = last ? [0, -7] : [((regular % 4) - 1.5) * 4.2, 5 - Math.floor(regular / 4) * 4.2];
    return { questionId: question.item.question_id, label: last ? getIslandGuardian(islandCode).name : `${question.item.topic} · ${question.item.gameplay_trigger}`, position, kind: (last ? 'guardian' : ['bridge', 'sign', 'lantern', 'compost', 'flower', 'crayon', 'flag'][regular % 7]) as InteractableConfig['kind'] };
  });
  group.name = `${islandCode} Interactables`;
  const theme = getIslandTheme(islandCode);
  const guardianColors = { body: theme.guardianBody, accessory: theme.guardianAccessory };
  const nodes = configs.map((config) => createNode(config, completedIds.has(config.questionId), guardianColors));
  nodes.forEach((node) => group.add(node.root));
  return {
    group,
    findNearby: (position, radius) => {
      let nearest: NearbyInteractable | null = null;
      let nearestDistance = radius;
      nodes.forEach((node) => {
        const dx = position.x - node.root.position.x;
        const dz = position.z - node.root.position.z;
        const distance = Math.sqrt(dx * dx + dz * dz);
        if (distance <= nearestDistance) {
          nearestDistance = distance;
          nearest = { questionId: node.config.questionId, label: node.config.label, distance };
        }
      });
      return nearest;
    },
    setCompletedIds: (ids) => nodes.forEach((node) => node.finish(ids.has(node.config.questionId))),
    animate: (now) => nodes.forEach((node, index) => {
      node.crystal.rotation.y = now / 700 + index;
      node.crystal.position.y = node.stars.position.y + Math.sin(now / 450 + index) * 0.13;
      node.stars.children.forEach((star, i) => { star.rotation.z = now / 950 + i; });
    }),
  };
}