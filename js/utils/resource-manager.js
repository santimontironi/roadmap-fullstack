import * as THREE from "three";

// Carga de imágenes y creación de texturas de canvas.

const imageCache = new Map();

export function loadImage(url) {
  if (!imageCache.has(url)) {
    imageCache.set(url, new Promise((resolve) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => resolve(image);
      image.onerror = () => {
        console.warn(`No se pudo cargar la imagen: ${url}`);
        resolve(null); // el emblema usa el monograma como alternativa
      };
      image.src = url;
    }));
  }
  return imageCache.get(url);
}

export function createCanvasTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
