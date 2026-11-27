import * as THREE from "three";

export const SKY = {
  top: new THREE.Color("#6f9fc4"),
  horizon: new THREE.Color("#e9d7b0"),
};

export function createScene() {
  const scene = new THREE.Scene();
  scene.background = SKY.horizon.clone();
  scene.fog = new THREE.Fog(SKY.horizon.getHex(), 320, 820);
  return scene;
}
