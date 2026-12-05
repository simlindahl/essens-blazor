// Listen for Escape while visible, including when a pointer opens a tooltip
// while keyboard focus is on a different control.
class EssensTooltip extends HTMLElement {
    connectedCallback() {
        this.addEventListener("pointerenter", this.show);
        this.addEventListener("pointerleave", this.leave);
        this.addEventListener("click", this.hide);
        this.addEventListener("focusin", this.show);
        this.addEventListener("focusout", this.leave);
    }

    disconnectedCallback() {
        this.hide();
        this.removeEventListener("pointerenter", this.show);
        this.removeEventListener("pointerleave", this.leave);
        this.removeEventListener("click", this.hide);
        this.removeEventListener("focusin", this.show);
        this.removeEventListener("focusout", this.leave);
    }

    show = () => {
        this.setAttribute("data-visible", "");
        document.addEventListener("keydown", this.escape);
        const tip = this.querySelector('[role="tooltip"]');
        if (tip) {
            tip.style.translate = "";
            const bounds = tip.getBoundingClientRect();
            const shift = Math.max(0, 8 - bounds.left) - Math.max(0, bounds.right - document.documentElement.clientWidth + 8);
            tip.style.translate = shift + "px";
        }
    };

    leave = event => {
        if (event.type === "focusout" && (this.contains(event.relatedTarget) || this.matches(":hover"))) return;
        if (event.type === "pointerleave" && this.matches(":focus-within")) return;
        this.hide();
    };

    escape = event => {
        if (event.key !== "Escape") return;
        // A focused trigger owns this Escape. Leave the enclosing native
        // dialog or popover open until the user presses Escape again.
        if (this.contains(document.activeElement)) event.preventDefault();
        this.hide();
    };

    hide() {
        this.removeAttribute("data-visible");
        document.removeEventListener("keydown", this.escape);
    }
}

if (!customElements.get("essens-tooltip")) customElements.define("essens-tooltip", EssensTooltip);
