import * as THREE from "three";
import { createRandom } from "../utils/helpers.js";

// Fauna: bandadas de aves que planean en círculos sobre la isla (calidad media y alta)
// y mariposas que revolotean sobre las praderas (calidad alta). El aleteo vive en el shader.

const FLOCKS = [
  { center: [0, 10], radius: 70, height: 55, count: 12 },
  { center: [-120, 60], radius: 45, height: 42, count: 8 },
  { center: [130, 115], radius: 38, height: 34, count: 7 },
];
const BUTTERFLY_COUNT = 90;
const BUTTERFLY_COLORS = ["#ff9a3c", "#fff6e0", "#ffd84a", "#7fb6ff", "#ff7fae"].map((hex) => new THREE.Color(hex));

// Alas que giran sobre el eje del cuerpo (x = envergadura, z = hacia adelante).
function createWingedGeometry(span, chord, body) {
  const positions = [
    0, 0, chord, -span, 0.02, -chord * 0.3, 0, 0, -chord,
    0, 0, chord, 0, 0, -chord, span, 0.02, -chord * 0.3,
    0, body, chord * 1.2, 0, -body * 0.6, 0, 0, 0, -chord * 1.4,
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function createFlapMaterial(time, speed, amplitude) {
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85, flatShading: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        /* glsl */ `#include <begin_vertex>
        float phase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21;
        float span = abs(position.x);
        float angle = sin(uTime * ${speed.toFixed(1)} + phase) * ${amplitude.toFixed(2)};
        transformed.x = sign(position.x) * span * cos(angle);
        transformed.y += span * sin(angle);`,
      );
  };
  return material;
}

function createAnimals(scene, geometry, material, count, colorFor) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  for (let i = 0; i < count; i++) mesh.setColorAt(i, colorFor(i));
  mesh.castShadow = false;
  mesh.frustumCulled = false; // se mueven: su volumen de recorte cambiaría cada cuadro
  mesh.userData.skipAmbientOcclusion = true;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(mesh);
  return mesh;
}

export function createFauna(scene, { heightAt, slopeAt, roadDistance }) {
  const time = { value: 0 };
  const random = createRandom(404);
  const matrix = new THREE.Matrix4();
  const position = new THREE.Vector3();
  const rotation = new THREE.Quaternion();
  const euler = new THREE.Euler(0, 0, 0, "YXZ");
  const scale = new THREE.Vector3(1, 1, 1);
  let birds = null;
  let butterflies = null;

  const buildBirds = () => {
    const members = FLOCKS.flatMap((flock) =>
      Array.from({ length: flock.count }, () => ({
        flock,
        angle: random() * Math.PI * 2,
        radius: flock.radius * (0.75 + random() * 0.5),
        height: flock.height + (random() - 0.5) * 10,
        speed: (0.16 + random() * 0.06) * (random() < 0.5 ? 1 : -1),
      })),
    );
    const mesh = createAnimals(scene, createWingedGeometry(1.3, 0.35, 0.12), createFlapMaterial(time, 6, 0.55), members.length, () =>
      new THREE.Color(random() < 0.7 ? "#f2f0ea" : "#5d5a55"),
    );
    return { mesh, members };
  };

  const buildButterflies = () => {
    const members = [];
    for (let attempt = 0; attempt < 4000 && members.length < BUTTERFLY_COUNT; attempt++) {
      const x = (random() - 0.5) * 360;
      const z = (random() - 0.5) * 360;
      const ground = heightAt(x, z);
      if (ground < 2 || ground > 22 || slopeAt(x, z) > 0.5 || roadDistance(x, z) < 4) continue;
      members.push({ x, z, ground, phase: random() * 100, range: 2 + random() * 3 });
    }
    const mesh = createAnimals(scene, createWingedGeometry(0.22, 0.14, 0.03), createFlapMaterial(time, 18, 1.1), members.length, () =>
      BUTTERFLY_COLORS[Math.floor(random() * BUTTERFLY_COLORS.length)],
    );
    return { mesh, members };
  };

  const place = (mesh, i, x, y, z, yaw, roll) => {
    euler.set(0, yaw, roll);
    matrix.compose(position.set(x, y, z), rotation.setFromEuler(euler), scale);
    mesh.setMatrixAt(i, matrix);
  };

  return {
    /** @param {"low"|"medium"|"high"} level */
    setQuality(level) {
      if (level !== "low" && !birds) birds = buildBirds();
      if (level === "high" && !butterflies) butterflies = buildButterflies();
      if (birds) birds.mesh.visible = level !== "low";
      if (butterflies) butterflies.mesh.visible = level === "high";
    },
    update(elapsed) {
      time.value = elapsed;
      if (birds?.mesh.visible) {
        birds.members.forEach((bird, i) => {
          const angle = bird.angle + elapsed * bird.speed;
          const direction = Math.sign(bird.speed);
          const [cx, cz] = bird.flock.center;
          // Mira en la dirección del giro y se inclina hacia el centro del círculo.
          place(birds.mesh, i,
            cx + Math.cos(angle) * bird.radius,
            bird.height + Math.sin(elapsed * 0.5 + i) * 2,
            cz + Math.sin(angle) * bird.radius,
            -angle + (direction < 0 ? Math.PI : 0),
            0.35 * direction);
        });
        birds.mesh.instanceMatrix.needsUpdate = true;
      }
      if (butterflies?.mesh.visible) {
        butterflies.members.forEach((butterfly, i) => {
          const t = elapsed * 0.5 + butterfly.phase;
          const x = butterfly.x + Math.sin(t * 0.9) * butterfly.range;
          const z = butterfly.z + Math.sin(t * 0.6 + 1.3) * butterfly.range;
          const yaw = Math.atan2(Math.cos(t * 0.9) * 0.9, Math.cos(t * 0.6 + 1.3) * 0.6);
          place(butterflies.mesh, i, x, butterfly.ground + 0.9 + Math.sin(t * 3.1) * 0.35, z, yaw, 0);
        });
        butterflies.mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
