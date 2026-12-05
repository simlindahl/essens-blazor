const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const running = new Map();
const lastPose = new WeakMap();
let ready = false;
let frame = 0;

const parse = sequence => sequence.split("|").map(path => path.match(/-?\d+(?:\.\d+)?/g).map(Number));

function draw(icon, pose) {
    for (let index = 0; index < pose.length; index++) {
        const [x, y, ...curves] = pose[index];
        let path = `M${x.toFixed(2)} ${y.toFixed(2)}`;
        for (let start = 0; start < curves.length; start += 6) {
            path += " C" + curves.slice(start, start + 6).map(value => value.toFixed(2)).join(" ");
        }
        icon.children[index].setAttribute("d", path);
    }
}

function mix(from, to, t) {
    const ease = 1 - (1 - t) ** 3;
    return from.map((path, index) => path.map((value, coordinate) =>
        value + (to[index][coordinate] - value) * ease));
}

function finish(icon, entry) {
    const pose = entry.to;
    draw(icon, pose);
    lastPose.set(icon, pose);
    running.delete(icon);
    delete icon.dataset.essensMorphing;
}

function tick(now) {
    frame = 0;
    for (const [icon, entry] of running) {
        if (!icon.isConnected) {
            running.delete(icon);
            continue;
        }

        const progress = (now - entry.start) / entry.duration;
        if (progress >= 1) {
            finish(icon, entry);
            continue;
        }

        const pose = mix(entry.from, entry.to, Math.max(0, progress));
        draw(icon, pose);
        lastPose.set(icon, pose);
    }
    if (running.size) frame = requestAnimationFrame(tick);
}

export function initializeMorphMotion() {
    if (ready) return;
    ready = true;

    const observer = new MutationObserver(records => {
        // If multiple Blazor renders land together, use the earliest previous shape and the latest target.
        const changes = new Map();
        for (const { target, oldValue } of records) {
            if (oldValue && target.isConnected && !changes.has(target)) changes.set(target, oldValue);
        }

        for (const [icon, previous] of changes) {
            const sequence = icon.dataset.essensMorph;
            if (!sequence || sequence === previous) continue;
            const target = parse(sequence);
            const from = lastPose.get(icon) ?? parse(previous);
            if (reduced.matches) {
                finish(icon, { to: target });
                continue;
            }

            running.set(icon, {
                from, to: target, start: performance.now(),
                duration: icon.dataset.essensMorphState === "Saved" ? 350 : 280
            });
            icon.dataset.essensMorphing = "";
            draw(icon, from);
        }

        if (running.size && !frame) frame = requestAnimationFrame(tick);
    });

    observer.observe(document.documentElement, {
        subtree: true, attributeOldValue: true, attributeFilter: ["data-essens-morph"]
    });

    reduced.addEventListener("change", () => {
        if (!reduced.matches) return;
        cancelAnimationFrame(frame);
        frame = 0;
        for (const [icon, entry] of running) finish(icon, entry);
    });
}
