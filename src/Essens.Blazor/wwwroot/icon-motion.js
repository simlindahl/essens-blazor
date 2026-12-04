import { recipes } from "./icon-motion-recipes.js";

const iconSelector = "svg[data-essens-icon]";
const hostSelector = "button, a[href], summary, [role=button], [role=tab], [role=switch], [role=menuitem]";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const land = "cubic-bezier(.19,.8,.26,1)";
const holdDelay = 480;

const gestures = {
    hover: { duration: 360, strength: .75, scale: 1.06, beat: .47 },
    focus: { duration: 390, strength: .56, scale: 1.1, beat: .42 },
    leave: { duration: 230, strength: -.16, scale: 1, beat: .43 },
    blur: { duration: 250, strength: -.18, scale: .97, beat: .38 },
    press: { duration: 130, strength: -.24, scale: .84, beat: 1 },
    release: { duration: 220, strength: .15, scale: 1, beat: .45 },
    hold: { duration: 570, strength: 1.15, scale: 1.17, beat: .43 },
    activate: { duration: 490, strength: 1, scale: 1.1, beat: .44 }
};

let initialized = false;
const pending = new Map();
const active = new Map();
const phases = new WeakMap();

function hostOf(target) {
    return target instanceof Element ? target.closest(hostSelector) : null;
}

function iconsOf(host) {
    if (!host?.isConnected || host.closest(":disabled, [aria-disabled=true]")) return [];
    return [...host.querySelectorAll(iconSelector)]
        .filter(icon => hostOf(icon) === host);
}

function transform(x, y, angle, scaleX, scaleY) {
    return `translate(${x}px,${y}px) rotate(${angle}deg) scale(${scaleX},${scaleY})`;
}

function play(element, pose, gesture, delay = 0, draw = false) {
    const current = getComputedStyle(element);
    const start = { transform: current.transform };
    const middle = { transform: pose, offset: gesture.beat };

    if (draw && current.strokeDasharray === "none") {
        element.setAttribute("pathLength", "1");
        start.strokeDasharray = "1";
        start.strokeDashoffset = "1";
        middle.strokeDasharray = "1";
        middle.strokeDashoffset = "0";
    }

    active.get(element)?.cancel();
    const isPress = gesture.beat === 1;
    const frames = isPress ? [start, middle] : [start, middle, { transform: "none" }];
    const animation = element.animate(frames, {
        duration: gesture.duration, delay, easing: land, fill: isPress ? "both" : "backwards"
    });
    active.set(element, animation);

    function forget() {
        if (active.get(element) === animation) active.delete(element);
    }

    if (!isPress) animation.onfinish = forget;
    animation.oncancel = forget;
}

function respond(host, phase) {
    if (reduced.matches) return;
    const gesture = gestures[phase];

    for (const icon of iconsOf(host)) {
        const recipe = recipes[icon.dataset.essensIcon];
        if (!recipe) continue;
        const [[x, y, angle], parts] = recipe;
        const unit = icon.clientWidth / 24;
        const strength = gesture.strength;
        const squish = phase === "press" ? 1.07 : gesture.scale;
        const previous = phases.get(icon);

        phases.set(icon, phase);
        icon.dataset.essensIconPhase = phase;
        play(icon, transform(x * unit * strength, y * unit * strength, angle * strength,
            squish, gesture.scale), gesture);

        parts.forEach(([index, dx, dy, turn = 0, sx = 1, sy = 1, draw = false], order) => {
            const part = icon.children[index];
            if (!part) return;
            const stagger = phase === "activate" || phase === "hold" ? order * 28 : 0;
            const pose = transform(dx * unit * strength, dy * unit * strength, turn * strength,
                1 + (sx - 1) * strength, 1 + (sy - 1) * strength);
            play(part, pose, gesture, stagger, draw && phase === "activate" && previous !== "activate");
        });
    }
}

function stopPress(id, phase = "release") {
    const press = pending.get(id);
    if (!press) return;
    pending.delete(id);
    clearTimeout(press.timer);
    if (press.host.isConnected) {
        respond(press.host, phase);
    } else {
        for (const icon of press.icons) {
            active.get(icon)?.cancel();
            for (const part of icon.children) active.get(part)?.cancel();
        }
    }
}

function startPress(id, host, x, y) {
    if (reduced.matches || pending.has(id)) return;
    const icons = iconsOf(host);
    if (icons.length === 0) return;
    respond(host, "press");
    const timer = setTimeout(() => respond(host, "hold"), holdDelay);
    pending.set(id, { host, icons, timer, x, y });
}

function clearPresses() {
    for (const id of pending.keys()) stopPress(id);
}

export function initializeIconMotion() {
    if (initialized) return;
    initialized = true;

    document.addEventListener("pointerover", event => {
        const host = hostOf(event.target);
        if (host && event.pointerType !== "touch" && hostOf(event.relatedTarget) !== host) respond(host, "hover");
    }, { passive: true });

    document.addEventListener("pointerout", event => {
        const host = hostOf(event.target);
        if (!host || hostOf(event.relatedTarget) === host) return;
        if (pending.has(event.pointerId)) stopPress(event.pointerId, "leave");
        else if (event.pointerType !== "touch") respond(host, "leave");
    }, { passive: true });

    document.addEventListener("pointerdown", event => {
        if (event.button === 0) startPress(event.pointerId, hostOf(event.target), event.clientX, event.clientY);
    }, { passive: true });

    document.addEventListener("pointermove", event => {
        const press = pending.get(event.pointerId);
        if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 12) stopPress(event.pointerId);
    }, { passive: true });

    for (const type of ["pointerup", "pointercancel"]) {
        window.addEventListener(type, event => stopPress(event.pointerId), { passive: true });
    }

    document.addEventListener("focusin", event => {
        const host = hostOf(event.target);
        if (host?.matches(":focus-visible")) respond(host, "focus");
    });

    document.addEventListener("focusout", event => {
        const host = hostOf(event.target);
        if (!host || hostOf(event.relatedTarget) === host) return;
        for (const [id, press] of pending) {
            if (press.host === host) stopPress(id);
        }
        respond(host, "blur");
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") clearPresses();
        if (!event.repeat && (event.key === " " || event.key === "Enter")) {
            startPress(event.key, hostOf(event.target));
        }
    }, { passive: true });

    window.addEventListener("keyup", event => stopPress(event.key), { passive: true });
    window.addEventListener("blur", clearPresses);
    document.addEventListener("click", event => {
        const host = hostOf(event.target);
        for (const [id, press] of pending) {
            if (press.host === host && typeof id === "string") {
                clearTimeout(press.timer);
                pending.delete(id);
            }
        }
        respond(host, "activate");
    }, { capture: true });

    reduced.addEventListener("change", () => {
        if (!reduced.matches) return;
        clearPresses();
        for (const [element, animation] of active) {
            animation.cancel();
            const icon = element.closest(iconSelector);
            if (icon) {
                delete icon.dataset.essensIconPhase;
                phases.delete(icon);
            }
        }
        active.clear();
    });
}
