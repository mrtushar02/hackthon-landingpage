/**
 * Input manager — keyboard state + pointer-lock mouse look + touch.
 * Pure mutable module; systems read `input` each frame.
 */

export interface InputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  interactPressed: boolean; // one-shot
  mapPressed: boolean; // one-shot
  pausePressed: boolean; // one-shot
  photoPressed: boolean; // one-shot
  handbrake: boolean;
  mouseDX: number;
  mouseDY: number;
  pointerLocked: boolean;
  /** touch joystick (normalized -1..1) */
  joyX: number;
  joyY: number;
  touchCameraDX: number;
  touchCameraDY: number;
  touchSprint: boolean;
  /** photo mode: mouse deltas accumulate even without pointer lock */
  freeLook: boolean;
}

export const input: InputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sprint: false,
  interactPressed: false,
  mapPressed: false,
  pausePressed: false,
  photoPressed: false,
  handbrake: false,
  mouseDX: 0,
  mouseDY: 0,
  pointerLocked: false,
  joyX: 0,
  joyY: 0,
  touchCameraDX: 0,
  touchCameraDY: 0,
  touchSprint: false,
  freeLook: false,
};

/** consume helper for one-shot flags */
export function consume(flag: "interactPressed" | "mapPressed" | "pausePressed" | "photoPressed"): boolean {
  if (input[flag]) {
    input[flag] = false;
    return true;
  }
  return false;
}

let attached = false;

/** normalize browser key events — prefer `code`, fall back to `key` */
function keyCode(e: KeyboardEvent): string {
  if (e.code) return e.code;
  const k = e.key.toLowerCase();
  const map: Record<string, string> = {
    w: "KeyW", a: "KeyA", s: "KeyS", d: "KeyD", e: "KeyE", m: "KeyM", p: "KeyP",
    arrowup: "ArrowUp", arrowdown: "ArrowDown", arrowleft: "ArrowLeft",
    arrowright: "ArrowRight", " ": "Space", shift: "ShiftLeft", escape: "Escape",
  };
  return map[k] ?? e.code ?? "";
}

function onKeyDown(e: KeyboardEvent) {
  if (e.repeat) return;
  switch (keyCode(e)) {
    case "KeyW":
    case "ArrowUp":
      input.forward = true;
      break;
    case "KeyS":
    case "ArrowDown":
      input.backward = true;
      break;
    case "KeyA":
    case "ArrowLeft":
      input.left = true;
      break;
    case "KeyD":
    case "ArrowRight":
      input.right = true;
      break;
    case "ShiftLeft":
    case "ShiftRight":
      input.sprint = true;
      break;
    case "Space":
      input.handbrake = true;
      break;
    case "KeyE":
      input.interactPressed = true;
      break;
    case "KeyM":
      input.mapPressed = true;
      break;
    case "KeyP":
      input.photoPressed = true;
      break;
    case "Escape":
      input.pausePressed = true;
      break;
  }
}

function onKeyUp(e: KeyboardEvent) {
  switch (keyCode(e)) {
    case "KeyW":
    case "ArrowUp":
      input.forward = false;
      break;
    case "KeyS":
    case "ArrowDown":
      input.backward = false;
      break;
    case "KeyA":
    case "ArrowLeft":
      input.left = false;
      break;
    case "KeyD":
    case "ArrowRight":
      input.right = false;
      break;
    case "ShiftLeft":
    case "ShiftRight":
      input.sprint = false;
      break;
    case "Space":
      input.handbrake = false;
      break;
  }
}

function onMouseMove(e: MouseEvent) {
  if (!input.pointerLocked && !input.freeLook) return;
  input.mouseDX += e.movementX;
  input.mouseDY += e.movementY;
}

export function attachInput() {
  if (attached || typeof window === "undefined") return;
  attached = true;
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("mousemove", onMouseMove);
  document.addEventListener("pointerlockchange", () => {
    input.pointerLocked = document.pointerLockElement !== null;
  });
}

export function detachInput() {
  if (!attached || typeof window === "undefined") return;
  attached = false;
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("keyup", onKeyUp);
  window.removeEventListener("mousemove", onMouseMove);
  if (document.pointerLockElement) document.exitPointerLock();
}

export function requestPointerLock(el: Element | null) {
  if (el && document.pointerLockElement !== el) {
    el.requestPointerLock?.();
  }
}

export function resetTransientInput() {
  input.forward = input.backward = input.left = input.right = false;
  input.sprint = false;
  input.handbrake = false;
  input.interactPressed = false;
  input.mouseDX = 0;
  input.mouseDY = 0;
}
