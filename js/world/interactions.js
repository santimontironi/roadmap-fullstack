import * as THREE from "three";

const CLICK_TOLERANCE_PX = 6;
const CLICK_MAX_MS = 600;

/**
 * Raycasting sobre los sitios: hover con el ratón y selección con clic o toque.
 * El hover se resuelve una vez por cuadro (no en cada evento) para no saturar la CPU.
 */
export function createInteractions({ domElement, camera, getTargets, onHover, onSelect, isEnabled }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const screen = { x: 0, y: 0 };
  let pointerInside = false;
  let needsHoverCheck = false;
  let hoveredId = null;
  let press = null;
  let activePointers = 0;

  const toNdc = (event) => {
    const rect = domElement.getBoundingClientRect();
    screen.x = event.clientX - rect.left;
    screen.y = event.clientY - rect.top;
    pointer.set((screen.x / rect.width) * 2 - 1, -(screen.y / rect.height) * 2 + 1);
  };

  const pick = () => {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(getTargets(), false)[0];
    return hit ? hit.object.userData.locationId : null;
  };

  const setHovered = (id) => {
    if (id === hoveredId) return;
    hoveredId = id;
    domElement.classList.toggle("is-hovering", Boolean(id));
    onHover(id, screen);
  };

  const onPointerMove = (event) => {
    if (event.pointerType !== "mouse") return;
    toNdc(event);
    pointerInside = true;
    needsHoverCheck = true;
  };

  const onPointerDown = (event) => {
    activePointers++;
    press = activePointers === 1 ? { x: event.clientX, y: event.clientY, time: performance.now() } : null;
  };

  const onPointerUp = (event) => {
    activePointers = Math.max(0, activePointers - 1);
    if (!press || !isEnabled() || event.button > 0) return;
    const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
    const quick = performance.now() - press.time < CLICK_MAX_MS;
    press = null;
    if (moved > CLICK_TOLERANCE_PX || !quick) return;
    toNdc(event);
    const id = pick();
    if (id) onSelect(id);
  };

  const onPointerLeave = () => {
    pointerInside = false;
    setHovered(null);
  };

  const onPointerCancel = () => {
    activePointers = 0;
    press = null;
  };

  domElement.addEventListener("pointermove", onPointerMove);
  domElement.addEventListener("pointerdown", onPointerDown);
  domElement.addEventListener("pointerup", onPointerUp);
  domElement.addEventListener("pointerleave", onPointerLeave);
  domElement.addEventListener("pointercancel", onPointerCancel);

  // Se llama en cada cuadro; también revalida el hover si la cámara se movió debajo del cursor.
  const update = (cameraMoved) => {
    if (!isEnabled()) {
      setHovered(null);
      return;
    }
    if (!pointerInside || (!needsHoverCheck && !cameraMoved)) return;
    needsHoverCheck = false;
    setHovered(pick());
    if (hoveredId) onHover(hoveredId, screen, true);
  };

  return { update };
}
