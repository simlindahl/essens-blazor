import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";

const site = "http://127.0.0.1:5187/essens-blazor/";
let browser;

before(async () => {
    browser = await chromium.launch({ executablePath: process.env.ESSENS_CHROMIUM_PATH });
});

after(async () => browser?.close());

test("ett tryck öppnar dialogen efter att mobilanvändaren har rättat fältet", async () => {
    // Arrange
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
    try {
        await page.goto(site);
        const save = page.getByRole("button", { name: "Spara profil" });
        const field = page.getByRole("textbox", { name: "Visningsnamn" });
        await save.tap();
        await page.getByText("Fyll i ett visningsnamn.", { exact: true }).waitFor();
        const before = await save.boundingBox();
        assert.ok(before);

        // Act
        await field.fill("Alex");
        await page.getByText("Fyll i ett visningsnamn.", { exact: true }).waitFor({ state: "hidden" });
        const after = await save.boundingBox();
        await save.tap();

        // Assert
        const dialog = page.getByRole("dialog", { name: "Spara profil?" });
        await dialog.waitFor();
        assert.deepEqual(after, before);
        await dialog.getByRole("button", { name: "Spara", exact: true }).tap();
        await page.getByText("Profilen sparades för Alex.", { exact: true }).waitFor();
    } finally {
        await page.close();
    }
});

test("touch, tangentbord och reducerad rörelse samverkar i inställningsformuläret", async () => {
    // Arrange
    const page = await browser.newPage({
        viewport: { width: 360, height: 800 }, hasTouch: true, reducedMotion: "reduce"
    });
    try {
        await page.goto(site + "galleri/");
        await page.getByRole("tab", { name: "Inställningar" }).tap({ timeout: 8000 });
        const checkbox = page.getByRole("checkbox", { name: "Veckosammanfattning" });
        const device = page.getByRole("radio", { name: "Den här enheten" });
        const all = page.getByRole("radio", { name: "Alla enheter" });
        const toggle = page.getByRole("switch", { name: "Påminnelser" });
        const locked = page.getByRole("checkbox", { name: "Säkerhetsmeddelanden" });

        // Act
        await page.getByText("Veckosammanfattning", { exact: true }).tap();
        await device.press("ArrowRight");
        await toggle.press("Space");
        await page.getByRole("button", { name: "Spara inställningar" }).tap();

        // Assert
        assert.equal(await checkbox.isChecked(), true);
        assert.equal(await device.isChecked(), false);
        assert.equal(await all.isChecked(), true);
        assert.equal(await toggle.isChecked(), true);
        assert.equal(await locked.isEnabled(), false);
        assert.equal(await locked.isChecked(), true);
        assert.equal(await toggle.evaluate(el => getComputedStyle(el.nextElementSibling, "::after").transitionDuration), "0s");
        await page.getByText("Veckosammanfattning på. Alla enheter. Påminnelser på.", { exact: true }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

        // Kontrollera att två snabba omval bevarar slutläget.
        await toggle.press("Space");
        await toggle.press("Space");
        assert.equal(await toggle.isChecked(), true);
    } finally {
        await page.close();
    }
});
