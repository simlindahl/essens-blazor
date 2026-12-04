import { initializeIconMotion } from "./icon-motion.js";

export function afterStarted() {
    initializeIconMotion();
}

export function afterWebStarted() {
    initializeIconMotion();
}
