export function initialize(root) {
    const list = root.querySelector('[role="tablist"]');

    list.addEventListener("keydown", event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }

        const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
        const current = tabs.indexOf(event.target);

        if (current === -1) {
            return;
        }

        const targets = {
            ArrowLeft: (current - 1 + tabs.length) % tabs.length,
            ArrowRight: (current + 1) % tabs.length,
            Home: 0,
            End: tabs.length - 1
        };

        if (!Object.hasOwn(targets, event.key)) {
            return;
        }

        event.preventDefault();
        const next = tabs[targets[event.key]];
        next.focus();
        next.click();
    });
}
