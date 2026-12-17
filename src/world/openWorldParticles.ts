import * as THREE from 'three';

interface StarBurst {
  object: THREE.Group;
  age: number;
  velocity: THREE.Vector3[];
}

export interface StarBurstSystem {
  trigger(position: THREE.Vector3, colorHex?: number): void;
  update(delta: number): void;
  dispose(): void;
}

const STAR_COLORS = [0xffd54f, 0xf28ba8, 0x7edbff, 0xb7e9a7, 0xffffff];
const BURST_LIFETIME = 0.9;

function disposeBurst(burst: StarBurst): void {
  burst.object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => material.dispose());
  });
  burst.object.removeFromParent();
}

export function createStarBurstSystem(parent: THREE.Object3D): StarBurstSystem {
  const bursts: StarBurst[] = [];
  return {
    trigger: (position, colorHex) => {
      const object = new THREE.Group();
      const velocity: THREE.Vector3[] = [];
      for (let index = 0; index < 16; index += 1) {
        const material = new THREE.MeshBasicMaterial({ color: colorHex ?? STAR_COLORS[index % STAR_COLORS.length], transparent: true, opacity: 1 });
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 + (index % 3) * 0.05), material);
        const angle = (index / 16) * Math.PI * 2;
        star.position.set(Math.cos(angle) * 0.3, 0.45 + (index % 4) * 0.12, Math.sin(angle) * 0.3);
        object.add(star);
        velocity.push(new THREE.Vector3(Math.cos(angle) * (1.4 + (index % 3) * 0.25), 2.2 + (index % 4) * 0.25, Math.sin(angle) * (1.4 + (index % 3) * 0.25)));
      }
      object.position.copy(position);
      parent.add(object);
      bursts.push({ object, age: 0, velocity });
    },
    update: (delta) => {
      for (let index = bursts.length - 1; index >= 0; index -= 1) {
        const burst = bursts[index]!;
        burst.age += delta;
        const progress = Math.min(1, burst.age / BURST_LIFETIME);
        burst.object.children.forEach((child, childIndex) => {
          const star = child as THREE.Mesh;
          const movement = burst.velocity[childIndex]!;
          star.position.addScaledVector(movement, delta);
          movement.y -= 4.8 * delta;
          star.rotation.x += delta * 4;
          star.rotation.y += delta * 5;
          star.scale.setScalar(1 - progress * 0.8);
          (star.material as THREE.MeshBasicMaterial).opacity = 1 - progress;
        });
        if (burst.age >= BURST_LIFETIME) {
          disposeBurst(burst);
          bursts.splice(index, 1);
        }
      }
    },
    dispose: () => { bursts.splice(0).forEach(disposeBurst); },
  };
}