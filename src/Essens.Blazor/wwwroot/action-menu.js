export function initializeActionMenus() {
    if (customElements.get("essens-action-menu")) return;
    customElements.define("essens-action-menu", ActionMenu);
}

class ActionMenu extends HTMLElement {
    connectedCallback() {
        this.events = new AbortController();
        const options = { signal: this.events.signal };
        this.addEventListener("click", event => {
            if (event.target.closest("button") === this.trigger) {
                if (this.open) this.close();
                else this.show(this.trigger);
            } else if (event.target.closest('[role="menuitem"]:enabled')) {
                this.close();
            }
        }, options);
        this.addEventListener("contextmenu", event => {
            const target = event.target.closest("[data-menu-context]");
            if (!target || this.trigger.disabled) return;
            event.preventDefault();
            this.show(target, event.clientX, event.clientY, false,
                target.contains(document.activeElement) ? document.activeElement : target);
        }, options);
        this.addEventListener("keydown", event => this.keydown(event), options);
        this.addEventListener("toggle", event => {
            if (event.target === this.menu)
                this.trigger.setAttribute("aria-expanded", String(this.open));
        }, { ...options, capture: true });
    }

    disconnectedCallback() { this.events.abort(); }
    get trigger() { return this.querySelector(":scope > button"); }
    get menu() { return this.querySelector(':scope > [role="menu"]'); }
    get open() { return this.menu.matches(":popover-open"); }
    get actions() { return Array.from(this.menu.querySelectorAll("button:enabled")); }

    show(target, x, y, last = false, opener = target) {
        if (this.trigger.disabled) return;
        this.opener = opener;
        const rect = target.getBoundingClientRect();
        this.menu.showPopover({ source: this.trigger });
        const left = Math.max(0, Math.min(x ?? rect.left, innerWidth - this.menu.offsetWidth));
        const top = Math.max(0, Math.min(y ?? rect.bottom, innerHeight - this.menu.offsetHeight));
        Object.assign(this.menu.style, { left: left + "px", top: top + "px" });
        this.actions.at(last ? -1 : 0)?.focus();
    }

    close() {
        this.menu.hidePopover();
        this.opener?.focus();
    }

    keydown(event) {
        if (event.target === this.trigger && ["ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            this.show(this.trigger, undefined, undefined, event.key === "ArrowUp");
            return;
        }
        const target = event.target.closest("[data-menu-context]");
        if (target && (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10"))) {
            event.preventDefault();
            this.show(event.target);
            return;
        }
        if (!this.open || !this.menu.contains(event.target)) return;
        if (event.key === "Escape" || event.key === "Tab") {
            if (event.key === "Escape") event.preventDefault();
            this.close();
            return;
        }
        const items = this.actions;
        const index = items.indexOf(document.activeElement);
        const next = {
            ArrowDown: (index + 1) % items.length,
            ArrowUp: (index - 1 + items.length) % items.length,
            Home: 0,
            End: items.length - 1
        }[event.key];
        if (next !== undefined) {
            event.preventDefault();
            items[next]?.focus();
        }
    }
}
