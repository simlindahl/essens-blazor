import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

test('datavyer bevarar radval, redigering och visar hierarkier och värden', async () => {
    const browser = await chromium.launch({ executablePath: process.env.ESSENS_CHROMIUM_PATH });
    try {
        const page = await browser.newPage();
        await page.goto(process.env.ESSENS_DATA_TEST_URL ?? 'http://127.0.0.1:5187/essens-blazor/galleri/');
        await page.getByRole('link', { name: 'Datavyer' }).click();
        const grid = page.getByRole('table', { name: 'Resurser' });
        await grid.getByRole('checkbox', { name: 'Välj Resurs 1', exact: true }).check();
        await grid.getByRole('textbox', { name: 'Titel för resurs 1', exact: true }).fill('Ny titel');
        await page.getByRole('heading', { name: 'Datavyer' }).click();
        assert.equal(await grid.getByRole('checkbox', { name: 'Välj Ny titel' }).isChecked(), true);
        await page.getByRole('button', { name: 'Gruppera' }).click();
        await grid.getByRole('rowheader', { name: 'Utkast' }).waitFor();
        assert.equal(await grid.getByRole('checkbox', { name: 'Välj Ny titel' }).isChecked(), true);
        await page.getByRole('button', { name: 'Virtualisera' }).click();
        const region = page.getByRole('region', { name: 'Resurser' });
        await grid.getByRole('textbox', { name: 'Titel för resurs 200', exact: true }).waitFor({ state: 'detached' });
        await region.evaluate(el => { el.scrollTop = el.scrollHeight; });
        await grid.getByRole('textbox', { name: 'Titel för resurs 200', exact: true }).waitFor();
        await page.getByText('Dokument', { exact: true }).focus();
        await page.keyboard.press('Enter');
        await page.getByText('Årsrapport', { exact: true }).waitFor();
        const chart = page.getByRole('figure', { name: 'Resurser per status' });
        assert.match(await chart.innerText(), /Publicerade/);
        assert.match(await chart.innerText(), /100/);
    } finally {
        await browser.close();
    }
});
