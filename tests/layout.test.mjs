import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("layouten ryms på mobilen och innehållskontrollerna fungerar med tangentbord", async () => {
    const browser = await chromium.launch({ executablePath: process.env.ESSENS_CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
        await page.goto("http://127.0.0.1:5187/essens-blazor/galleri/");
        await page.getByRole("tab", { name: "Mönster" }).click();
        const example = page.getByRole("region", { name: "Layout och innehåll" });
        await example.getByRole("img", { name: "Kim Lind" }).waitFor();
        const grid = example.locator("[data-example=grid]");
        assert.equal(await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length), 1);
        assert.ok(await example.evaluate(el => el.scrollWidth <= el.clientWidth));
        const chip = example.getByRole("button", { name: "Visa favoriter" });
        await chip.focus();
        await page.keyboard.press("Space");
        await example.getByRole("button", { name: "Visa favoriter", pressed: true }).waitFor();

        // Exemplet använder karusellen utan @bind-Index.
        const carousel = example.getByRole("region", { name: "Byggstenar" });
        assert.equal(await carousel.getByRole("button").count(), 0);
        await chip.press("Space");
        const previous = carousel.getByRole("button", { name: "Föregående" });
        await previous.focus();
        await page.keyboard.press("Enter");
        await carousel.getByText("2 av 2", { exact: true }).waitFor();
        assert.equal(await previous.evaluate(el => el === document.activeElement), true);
        await chip.click();
        await carousel.getByText("En stapel ordnar innehåll i en riktning.").waitFor();
        assert.equal(await carousel.getByRole("button").count(), 0);
        await chip.click();
        await carousel.getByRole("button", { name: "Nästa" }).click();
        await carousel.getByText("1 av 2", { exact: true }).waitFor();

        await example.getByText("Styr karusellens position från sidan", { exact: true }).click();
        const bound = example.getByRole("region", { name: "Karusell med bindning" });
        await bound.getByRole("button", { name: "Nästa" }).click();
        await example.getByText("Vald position i sidmodellen: 2", { exact: true }).waitFor();
        await example.getByRole("button", { name: "Gå till första posten" }).click();
        await bound.getByText("1 av 2", { exact: true }).waitFor();
    } finally {
        await browser.close();
    }
});
