import { initializeIconMotion } from "./icon-motion.js";
import { initializeMorphMotion } from "./morph-motion.js";
import "./tooltip.js";

export function afterStarted() {
    initializeIconMotion();
    initializeMorphMotion();
}

export function afterWebStarted() {
    initializeIconMotion();
    initializeMorphMotion();
}
