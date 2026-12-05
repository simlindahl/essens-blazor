import { initializeActionMenus } from "./action-menu.js";
import { initializeIconMotion } from "./icon-motion.js";
import { initializeMorphMotion } from "./morph-motion.js";
import "./tooltip.js";

export function afterStarted() {
    initializeActionMenus();
    initializeIconMotion();
    initializeMorphMotion();
}

export function afterWebStarted() {
    initializeActionMenus();
    initializeIconMotion();
    initializeMorphMotion();
}
