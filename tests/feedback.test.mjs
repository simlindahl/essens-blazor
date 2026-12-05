import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("dialog, hjälptext, popover och köade notiser i galleriet", async () => {
    const browser = await chromium.launch({ executablePath: process.env.ESSENS_CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
        await page.goto(process.env.ESSENS_FEEDBACK_GALLERY_URL ?? "http://127.0.0.1:5187/essens-blazor/galleri/");
        await page.getByRole("tab", { name: "Mönster" }).click();
        const open = page.getByRole("button", { name: "Visa leverans", exact: true });
        await open.click();
        const dialog = page.getByRole("dialog", { name: "Leverans" });
        await dialog.waitFor();
        await dialog.getByRole("textbox", { name: "Leveransreferens" }).focus();
        await dialog.getByRole("tooltip").waitFor();
        await page.keyboard.press("Escape");
        await dialog.getByRole("tooltip").waitFor({ state: "hidden" });
        assert.ok(await dialog.isVisible());
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "hidden" });
        assert.ok(await open.evaluate(el => el === document.activeElement));
        const add = page.getByRole("button", { name: "Lägg till notis" });
        await add.focus();
        const tip = page.getByRole("tooltip");
        await tip.waitFor();
        await page.keyboard.press("Escape");
        await tip.waitFor({ state: "hidden" });
        await add.click();
        await add.click();
        const remove = page.getByRole("button", { name: "Avfärda notis" });
        await page.getByText("Notis 1", { exact: true }).waitFor();
        await remove.click();
        await page.getByText("Notis 2", { exact: true }).waitFor();
        await remove.click();
        await remove.waitFor({ state: "hidden" });
        await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Notiser");
        const trigger = page.getByRole("button", { name: "Visa leveransvillkor" });
        await trigger.click();
        const panel = page.getByText("Leveransen kan ändras fram till avsändning.");
        await panel.waitFor();
        await page.keyboard.press("Escape");
        await panel.waitFor({ state: "hidden" });
    } finally {
        await browser.close();
    }
});
