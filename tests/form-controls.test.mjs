import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium } from "playwright";

test("bokningen binder fritext, flera typade val, datum, tid, antal och filer", async () => {
    const browser = await chromium.launch({ executablePath: process.env.ESSENS_CHROMIUM_PATH });
    try {
        const page = await browser.newPage();
        await page.goto(process.env.ESSENS_GALLERY_URL ?? "http://127.0.0.1:5187/essens-blazor/galleri/");
        await page.getByRole("tab", { name: "Formulär" }).click();
        const submit = page.getByRole("button", { name: "Visa bokning" });
        await submit.click();
        await page.getByText("Välj ett datum.", { exact: true }).waitFor();
        await page.getByText("Välj minst ett tillval.", { exact: true }).waitFor();
        const place = page.getByRole("combobox", { name: "Plats" });
        const suggestions = await place.evaluate(input => Array.from(input.list.options, option => option.value));
        assert.ok(suggestions.includes("Stockholm"));
        await place.fill("Annedal");
        const extras = page.getByLabel("Tillval", { exact: true });
        assert.equal(await extras.getAttribute("aria-invalid"), "true");
        assert.equal(await extras.getByRole("option", { name: "Fullbokat" }).isDisabled(), true);
        await extras.selectOption(["1", "2"]);
        await page.getByText("Välj minst ett tillval.", { exact: true }).waitFor({ state: "hidden" });
        await page.getByLabel("Datum", { exact: true }).fill("2027-01-09");
        await page.getByLabel("Tid", { exact: true }).fill("14:35");
        await page.getByLabel("Antal", { exact: true }).fill("4");
        const files = page.getByLabel("Bilagor", { exact: true });
        await files.setInputFiles(["a", "b"].map(name => ({
            name: name + ".txt", mimeType: "text/plain", buffer: Buffer.from(name)
        })));
        await submit.click();
        const summary = page.getByTestId("booking-summary");
        await summary.getByText(/Annedal.*2027-01-09.*14:35.*4 deltagare.*2 tillval.*2 bilagor/).waitFor();
        await files.setInputFiles([]);
        await submit.click();
        await summary.getByText(/0 bilagor/).waitFor();
    } finally {
        await browser.close();
    }
});
