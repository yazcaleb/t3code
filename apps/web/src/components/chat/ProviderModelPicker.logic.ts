import type { ProviderDriverKind } from "@t3tools/contracts";

import type { ModelEsque } from "./providerIconUtils";

/** Keeps a hidden model visible while its provider is locked or turned off. */
export function retainedModelWhileProviderLocked(
  entry: {
    readonly driverKind: ProviderDriverKind;
    readonly enabled: boolean;
    readonly isAvailable: boolean;
    readonly models: ReadonlyArray<Pick<ModelEsque, "slug" | "name" | "shortName" | "subProvider">>;
  } | null,
  model: string,
): ModelEsque | undefined {
  if (!entry || (entry.enabled && entry.isAvailable) || !model) return undefined;
  if (entry.driverKind === "opencode" || entry.driverKind === "antigravity") return undefined;
  return entry.models.find((candidate) => candidate.slug === model) ?? { slug: model, name: model };
}

const WHEEL_STEP_DISTANCE = 24;
const WHEEL_LINE_HEIGHT = 16;
// Trackpad momentum sends events every frame, so a quiet gap this long ends the gesture.
const WHEEL_GESTURE_GAP_MS = 150;

type WheelInput = Pick<
  WheelEvent,
  "deltaX" | "deltaY" | "deltaMode" | "ctrlKey" | "timeStamp" | "preventDefault"
>;

/** Turns vertical wheel input into one step per gesture: up raises (1), down lowers (-1). */
export function createWheelStepper(onStep: (direction: 1 | -1) => void) {
  let distance = 0;
  let lastTime = Number.NEGATIVE_INFINITY;
  let stepped = false;
  return (event: WheelInput) => {
    // Pinch zoom and sideways swipes (history navigation) stay the app's.
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    event.preventDefault();
    if (event.timeStamp - lastTime > WHEEL_GESTURE_GAP_MS) {
      distance = 0;
      stepped = false;
    }
    lastTime = event.timeStamp;
    if (stepped) return;
    distance += event.deltaMode === 0 ? event.deltaY : event.deltaY * WHEEL_LINE_HEIGHT;
    if (Math.abs(distance) < WHEEL_STEP_DISTANCE) return;
    stepped = true;
    onStep(distance < 0 ? 1 : -1);
  };
}
