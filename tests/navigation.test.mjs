import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("meny, kontextmeny, sidopanel och stegindikator fungerar med tangentbord", async () => {
    const browser = await chromium.launch({ executablePath: process.env.ESSENS_CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport: { width: 360, height: 760 } });
        await page.goto("http://127.0.0.1:5187/essens-blazor/galleri/");
        await page.getByRole("tab", { name: "Mönster" }).click();
        const trigger = page.getByRole("button", { name: "Åtgärder för utkast" });
        await trigger.press("ArrowDown");
        const menu = page.getByRole("menu", { name: "Åtgärder för utkast" });
        await menu.waitFor();
        await page.keyboard.press("End");
        await page.keyboard.press("Enter");
        await page.getByText("Utkastet arkiverades.", { exact: true }).waitFor();
        await menu.waitFor({ state: "hidden" });
        assert.equal(await trigger.evaluate(el => document.activeElement === el), true);

        const target = page.getByRole("group", { name: "Utkast till guide" });
        await target.click({ button: "right" });
        await menu.waitFor();
        await page.keyboard.press("Escape");
        await menu.waitFor({ state: "hidden" });
        const draftLink = target.getByRole("link", { name: "Öppna utkastet" });
        await draftLink.press("Shift+F10");
        await menu.waitFor();
        await page.keyboard.press("Escape");

        await menu.waitFor({ state: "hidden" });
        assert.equal(await draftLink.evaluate(el => document.activeElement === el), true);

        const open = page.getByRole("button", { name: "Visa arbetsflöde" });
        await open.click();
        const panel = page.getByRole("dialog", { name: "Arbetsflöde" });
        await panel.waitFor();
        assert.equal(await panel.locator('[aria-current="step"]').innerText(), "Granskning");
        await page.keyboard.press("Escape");
        await panel.waitFor({ state: "hidden" });
        assert.equal(await open.evaluate(el => document.activeElement === el), true);
    } finally {
        await browser.close();
    }
});
