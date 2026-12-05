import "./tooltip.js";
import { initializeIconMotion } from "./icon-motion.js";
import { initializeMorphMotion } from "./morph-motion.js";

export function afterStarted() {
    initializeIconMotion();
    initializeMorphMotion();
}

export function afterWebStarted() {
    initializeIconMotion();
    initializeMorphMotion();
}
