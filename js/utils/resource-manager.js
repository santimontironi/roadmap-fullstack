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

/**
 * Textura gris repetible generada por código (detalle de terreno, corteza, hojas, roca).
 * @param {(u:number, v:number) => number} valueAt brillo en [0, 1] para u, v en [0, 1).
 */
export function createGrayTexture(size, valueAt, repeat = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  const image = context.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = 255 * Math.min(1, Math.max(0, valueAt(x / size, y / size)));
      const i = (y * size + x) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = 8;
  return texture;
}
