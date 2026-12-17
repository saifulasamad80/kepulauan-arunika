import * as THREE from 'three';
import type { PetItemId } from '../game/shop.ts';
import { OPEN_WORLD_ZONES, type ZoneId } from './openWorldLayout.ts';

export interface HabitatWildlife { group: THREE.Group; animate(now: number): void; }
export interface PetCompanion { group: THREE.Group; setPet(petId: PetItemId | null): void; update(now: number, delta: number, playerPos: THREE.Vector3, playerRotY: number): void; }

type WildlifeMotion = { node: THREE.Group; home: THREE.Vector3; phase: number; mode: 'flutter' | 'swim' | 'orbit' | 'pounce' | 'glow' | 'bird' };
const material = (color: number, emissive = 0): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: emissive ? 0.7 : 0 });
const mesh = (geometry: THREE.BufferGeometry, color: number, emissive = 0): THREE.Mesh => new THREE.Mesh(geometry, material(color, emissive));
const add = (parent: THREE.Object3D, child: THREE.Object3D, position: [number, number, number]): void => { child.position.set(...position); parent.add(child); };
const butterfly = (): THREE.Group => { const group = new THREE.Group(); add(group, mesh(new THREE.SphereGeometry(0.22, 8, 6), 0xf2c94c), [0, 0, 0]); [-1, 1].forEach((side) => add(group, mesh(new THREE.CircleGeometry(0.38, 8), side < 0 ? 0xd85ca8 : 0x7b91e8), [side * 0.28, 0.08, 0])); return group; };
const turtle = (): THREE.Group => { const group = new THREE.Group(); add(group, mesh(new THREE.SphereGeometry(0.45, 10, 6), 0x3c9d72), [0, 0.35, 0]); add(group, mesh(new THREE.SphereGeometry(0.24, 8, 6), 0x75d5c5), [0, 0.35, 0.45]); [-1, 1].forEach((side) => add(group, mesh(new THREE.SphereGeometry(0.13, 6, 4), 0x75d5c5), [side * 0.32, 0.12, 0.15])); return group; };
const bird = (gold = false): THREE.Group => { const group = new THREE.Group(); add(group, mesh(new THREE.SphereGeometry(0.3, 8, 6), gold ? 0xf2c94c : 0x5b8de8), [0, 0, 0]); [-1, 1].forEach((side) => add(group, mesh(new THREE.ConeGeometry(0.18, 0.7, 5), gold ? 0x4d74e8 : 0xf2c94c), [side * 0.3, 0, 0])); if (gold) add(group, mesh(new THREE.ConeGeometry(0.12, 0.6, 5), 0xd85ca8), [0, 0.38, 0]); return group; };
const cat = (): THREE.Group => { const group = new THREE.Group(); add(group, mesh(new THREE.SphereGeometry(0.38, 8, 6), 0xb86b45), [0, 0.45, 0]); [-1, 1].forEach((side) => add(group, mesh(new THREE.ConeGeometry(0.13, 0.3, 4), 0xf0d09b), [side * 0.22, 0.82, 0])); return group; };
const firefly = (): THREE.Group => { const group = new THREE.Group(); add(group, mesh(new THREE.SphereGeometry(0.11, 6, 4), 0xf2c94c, 0xf2c94c), [0, 0, 0]); return group; };
const factory: Record<WildlifeMotion['mode'], () => THREE.Group> = { flutter: butterfly, swim: turtle, orbit: () => bird(true), pounce: cat, glow: firefly, bird: bird };

export function createHabitatWildlife(): HabitatWildlife {
  const group = new THREE.Group(); group.name = 's5-03-habitat-wildlife';
  const motions: WildlifeMotion[] = [];
  const placements: Array<[Exclude<ZoneId, 'HUB'>, WildlifeMotion['mode'], [number, number], number]> = [['LW', 'flutter', [-4, 0], 0], ['LW', 'flutter', [4, 2], 1.4], ['TP', 'swim', [-3, 1], 0.4], ['TP', 'swim', [3, -2], 1.8], ['HB', 'orbit', [0, 0], 0], ['HB', 'orbit', [4, 3], 1.1], ['RA', 'pounce', [-3, 1], 0.7], ['RA', 'pounce', [3, -2], 2], ['PE', 'glow', [-3, 0], 0], ['PE', 'glow', [3, 2], 1.5], ['PE', 'glow', [0, -3], 3], ['KJ', 'bird', [-3, 1], 0.3], ['KJ', 'bird', [3, -1], 1.7]];
  placements.forEach(([zone, mode, [x, z], phase]) => { const node = factory[mode](); const center = OPEN_WORLD_ZONES[zone].center; node.position.set(center[0] + x, mode === 'glow' || mode === 'flutter' || mode === 'orbit' || mode === 'bird' ? 2.2 : 0.7, center[1] + z); group.add(node); motions.push({ node, home: node.position.clone(), phase, mode }); });
  return { group, animate: (now) => motions.forEach(({ node, home, phase, mode }) => { const t = now / 700 + phase; if (mode === 'orbit') { node.position.set(home.x + Math.cos(t) * 2.5, home.y + Math.sin(t * 1.3) * 0.6, home.z + Math.sin(t) * 2.5); } else if (mode === 'swim') { node.position.x = home.x + Math.sin(t) * 1.6; node.rotation.y = Math.sin(t) * 0.25; } else if (mode === 'pounce') { node.position.y = home.y + Math.max(0, Math.sin(t * 1.7)) * 0.5; } else { node.position.y = home.y + Math.sin(t * 1.8) * (mode === 'glow' ? 0.8 : 0.25); node.rotation.z = mode === 'flutter' ? Math.sin(t * 5) * 0.35 : Math.sin(t) * 0.12; } }) };
}

const petFactory: Record<PetItemId, () => THREE.Group> = { pet_butterfly: butterfly, pet_turtle: turtle, pet_cendrawasih: () => bird(true) };
export function createPetCompanion(): PetCompanion {
  const group = new THREE.Group(); group.name = 's5-03-pet-companion';
  const pets = new Map<PetItemId, THREE.Group>();
  (Object.keys(petFactory) as PetItemId[]).forEach((id) => { const pet = petFactory[id](); pet.visible = false; pet.name = id; group.add(pet); pets.set(id, pet); });
  let active: PetItemId | null = null;
  return { group, setPet: (petId) => { active = petId; pets.forEach((pet, id) => { pet.visible = id === petId; }); group.visible = petId !== null; }, update: (now, delta, playerPos, playerRotY) => { if (!active) return; const pet = pets.get(active); if (!pet) return; const side = new THREE.Vector3(Math.cos(playerRotY), 0, -Math.sin(playerRotY)); const behind = new THREE.Vector3(-Math.sin(playerRotY), 0, -Math.cos(playerRotY)); const target = playerPos.clone().addScaledVector(behind, 1.8).addScaledVector(side, 1.15); target.y += active === 'pet_turtle' ? 0.35 : 1.25 + Math.sin(now / 260) * 0.18; pet.position.lerp(group.worldToLocal(target), Math.min(1, delta * 7)); pet.rotation.y = playerRotY + Math.sin(now / 500) * 0.15; if (active === 'pet_butterfly' || active === 'pet_cendrawasih') pet.rotation.z = Math.sin(now / 90) * 0.18; } };
}