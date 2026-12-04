const tables = new WeakMap();

export function initialize(root) {
    const abort = new AbortController();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const running = new Map();
    const state = { abort, reduced, running, previous: null };

    function cancel() {
        for (const animation of running.values()) animation.cancel();
        running.clear();
    }

    root.addEventListener("click", event => {
        if (reduced.matches || !event.target.closest("thead button")) return;
        state.previous = new Map(Array.from(root.querySelectorAll("tbody > tr"),
            row => [row, row.getBoundingClientRect().top]));
    }, { capture: true, signal: abort.signal });

    reduced.addEventListener("change", () => {
        if (reduced.matches) {
            state.previous = null;
            cancel();
        }
    }, { signal: abort.signal });

    abort.signal.addEventListener("abort", cancel, { once: true });
    tables.set(root, state);
}

export function settle(root) {
    const state = tables.get(root);
    if (!state?.previous || state.reduced.matches) return;
    const previous = state.previous;
    state.previous = null;
    const rows = [...root.querySelectorAll("tbody > tr")];
    const scrollTop = root.getBoundingClientRect().top;
    const moves = [];

    for (const animation of state.running.values()) animation.cancel();
    state.running.clear();

    for (const row of rows) {
        const { top, bottom } = row.getBoundingClientRect();
        const distance = previous.get(row) - top;
        if (Math.abs(distance) > .5 && bottom > scrollTop && top < innerHeight) {
            moves.push([row, distance]);
        }
    }

    const style = getComputedStyle(root);
    const easing = style.getPropertyValue("--essens-motion-land").trim() || "ease-out";
    const duration = Number.parseFloat(style.getPropertyValue("--essens-motion-confirm-duration")) || 420;
    moves.forEach(([row, distance], index) => {
        const animation = row.animate([
            { transform: `translateY(${distance}px)` },
            { transform: "none" }
        ], { duration, easing, delay: Math.min(index * 16, 48), fill: "backwards" });

        state.running.set(row, animation);
        const forget = () => {
            if (state.running.get(row) === animation) state.running.delete(row);
        };
        animation.onfinish = forget;
        animation.oncancel = forget;
    });
}

export function dispose(root) {
    tables.get(root)?.abort.abort();
    tables.delete(root);
}
