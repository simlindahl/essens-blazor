import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("knappgrupp och delad knapp fungerar med tangentbord", async () => {
    const browser = await chromium.launch({ executablePath: process.env.ESSENS_CHROMIUM_PATH });
    try {
        const page = await browser.newPage();
        await page.goto("http://127.0.0.1:5187/essens-blazor/galleri/");
        const views = page.getByRole("group", { name: "Förhandsvisning" });
        await views.getByRole("button", { name: "Visa lista" }).click();
        await page.getByText("Listvyn visas.", { exact: true }).waitFor();
        const primary = page.getByRole("button", { name: "Exportera PDF", exact: true });
        await primary.press("Enter");
        await page.getByText("PDF valdes.", { exact: true }).waitFor();
        const toggle = page.getByRole("button", { name: "Fler exportformat" });
        const alternative = page.getByRole("button", { name: "Exportera CSV" });
        await toggle.press("Enter");
        await alternative.waitFor();
        await page.keyboard.press("Tab");
        assert.ok(await alternative.evaluate(el => el === document.activeElement));
        await page.keyboard.press("Escape");
        await alternative.waitFor({ state: "hidden" });
        assert.ok(await toggle.evaluate(el => el === document.activeElement));
        await toggle.press("Enter");
        await alternative.press("Enter");
        await alternative.waitFor({ state: "hidden" });
        await page.getByText("CSV valdes.", { exact: true }).waitFor();
    } finally {
        await browser.close();
    }
});
