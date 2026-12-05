import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright";

const site = "http://127.0.0.1:5187/essens-blazor/";
let browser;

before(async () => {
    browser = await chromium.launch({ executablePath: process.env.ESSENS_CHROMIUM_PATH });
});

after(async () => browser?.close());

test("startsidan leder till paketets galleri och demo på mobilen utan JavaScript", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, javaScriptEnabled: false });
    try {
        await page.goto(site);
        const main = page.getByRole("main");
        await main.getByRole("heading", { name: "Komponenter för Blazor" }).waitFor();
        const styles = await page.request.get(site + "galleri/_content/Essens.Blazor/essens.css");
        assert.equal(styles.ok(), true);

        await main.getByRole("link", { name: "Kom igång" }).click();
        assert.equal(page.url(), site + "#kom-igang");
        await main.locator("pre").getByText(/dotnet pack/).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

        await main.getByRole("link", { name: "Utforska komponenterna" }).click();
        assert.equal(page.url(), site + "galleri/");
        await page.getByRole("link", { name: "Demo", exact: true }).click();
        assert.equal(page.url(), site + "demo/");
        await page.getByRole("link", { name: "ESSENS Blazor", exact: true }).click();
        assert.equal(page.url(), site);
    } finally {
        await page.close();
    }
});

test("ett tryck öppnar dialogen efter att mobilanvändaren har rättat fältet", async () => {
    // Arrange
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
    try {
        await page.goto(site + "demo/");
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

test("kontaktväg och flerradigt meddelande fungerar i mobilgalleriet", async () => {
    // Arrange
    const page = await browser.newPage({
        viewport: { width: 360, height: 800 }, hasTouch: true, reducedMotion: "reduce"
    });
    try {
        await page.goto(site + "galleri/");
        await page.getByRole("tab", { name: "Formulär" }).tap({ timeout: 8000 });
        const name = page.getByRole("textbox", { name: "Namn", exact: true });
        const channel = page.getByRole("combobox", { name: "Kontaktväg" });
        const message = page.getByRole("textbox", { name: "Meddelande" });
        const submit = page.getByRole("button", { name: "Kontrollera" });

        // Act
        await name.fill("Alex");
        await submit.tap();
        await page.getByText("Välj en kontaktväg.", { exact: true }).waitFor({ timeout: 5000 });

        // Assert
        assert.equal(await channel.getAttribute("aria-invalid"), "true");
        assert.match(await channel.evaluate(el => el.getAttribute("aria-describedby")
            .split(/\s+/).map(id => document.getElementById(id)?.textContent).join(" ")), /Välj en kontaktväg/);
        assert.equal(await channel.evaluate(el => el.options[el.selectedIndex].disabled), true);
        assert.equal(await channel.evaluate(el => getComputedStyle(el).transitionDuration), "0s");

        await name.press("Tab");
        assert.equal(await channel.evaluate(el => el.matches(":focus-visible")), true);
        assert.equal(await channel.evaluate(el => getComputedStyle(el).outlineStyle), "solid");
        await channel.selectOption({ label: "E-post" });
        await page.getByText("Välj en kontaktväg.", { exact: true }).waitFor({ state: "hidden" });
        assert.notEqual(await channel.getAttribute("aria-invalid"), "true");
        await channel.press("Tab");
        assert.equal(await message.evaluate(el => el === document.activeElement), true);
        await message.fill("Rad ett\nRad två");
        await submit.tap();

        await page.getByRole("status").filter({ hasText: /^Formuläret är giltigt\. E-post · 2 rader\.$/ })
            .waitFor({ timeout: 5000 });
        assert.equal(await message.inputValue(), "Rad ett\nRad två");
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);

        await page.emulateMedia({ reducedMotion: "no-preference" });
        assert.equal(await channel.evaluate(el => getComputedStyle(el).transitionDuration), "0.12s");
    } finally {
        await page.close();
    }
});

test("reglage och framsteg uppdateras direkt i mobilgalleriet", async () => {
    // Arrange
    const page = await browser.newPage({
        viewport: { width: 360, height: 800 }, hasTouch: true, reducedMotion: "reduce"
    });
    try {
        await page.goto(site + "galleri/");
        const panel = page.getByRole("tabpanel", { name: "Kontroller" });
        const slider = panel.getByRole("slider", { name: "Textstorlek" });
        const preview = panel.getByText("En rubrik som får ta plats.");
        const progress = panel.getByRole("progressbar", { name: "Klara publiceringssteg" });
        const loading = panel.getByRole("progressbar", { name: "Kontrollerar länkar" });
        const firstStep = panel.getByRole("checkbox", { name: "Korrekturläs texten" });
        const secondStep = panel.getByRole("checkbox", { name: "Granska bilden" });

        await slider.waitFor({ timeout: 5000 });
        assert.equal(await slider.inputValue(), "1.5");
        assert.equal(await progress.getAttribute("value"), "0");
        assert.equal(await loading.evaluate(el => el.position), -1);

        // Act
        await slider.press("End");
        await firstStep.press("Space");
        await secondStep.press("Space");

        // Assert
        await page.waitForFunction(() => getComputedStyle(document.querySelector(".type-preview")).fontSize === "40px");
        assert.equal(await slider.inputValue(), "2.5");
        assert.equal(await slider.evaluate(el => getComputedStyle(el).transitionDuration), "0s");
        assert.equal(await progress.evaluate(el => el.position), 1);

        await slider.press("ArrowLeft");
        await page.waitForFunction(() => getComputedStyle(document.querySelector(".type-preview")).fontSize === "36px");
        assert.equal(await slider.inputValue(), "2.25");
        assert.equal(await preview.evaluate(el => getComputedStyle(el).fontSize), "36px");
        assert.equal(await slider.evaluate(el => el.matches(":focus-visible")), true);
        await secondStep.press("Space");
        assert.equal(await progress.evaluate(el => el.position), .5);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    } finally {
        await page.close();
    }
});

test("sökning, tomt läge och paginering samverkar i mobilgalleriet", async () => {
    // Arrange
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
    try {
        await page.goto(site + "galleri/");
        await page.getByRole("tab", { name: "Mönster" }).tap({ timeout: 5000 });
        const panel = page.getByRole("tabpanel", { name: "Mönster" });
        const breadcrumbs = panel.getByRole("navigation", { name: "Brödsmulor" });
        const search = panel.getByRole("searchbox", { name: "Sök resurser" });
        const previous = panel.getByRole("button", { name: "Föregående sida" });
        const next = panel.getByRole("button", { name: "Nästa sida" });
        const clear = panel.getByRole("button", { name: "Rensa sökning" });

        await breadcrumbs.getByRole("link", { name: "Komponentgalleri" }).waitFor();
        assert.equal(await breadcrumbs.getByText("Resurser").getAttribute("aria-current"), "page");
        assert.equal(await previous.isEnabled(), false);

        // Act
        await next.tap();
        await panel.getByText("Sida 2 av 2").waitFor();
        assert.equal(await next.isEnabled(), false);
        await search.fill("finns inte");
        await search.press("Enter");

        // Assert
        await panel.getByText("Inga resurser hittades").waitFor();
        assert.equal(await panel.getByRole("status").filter({ hasText: "0 resurser" }).count(), 1);
        await clear.tap();
        await panel.getByText("Sida 1 av 2").waitFor();
        assert.equal(await search.inputValue(), "");
        await search.fill("Ikoner");
        await panel.getByRole("button", { name: "Sök", exact: true }).tap();
        await panel.getByRole("status").filter({ hasText: "1 resurs" }).waitFor();
        assert.equal(await next.count(), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    } finally {
        await page.close();
    }
});

test("en expanderbar sektion svarar direkt och behåller fokus", async () => {
    // Arrange
    const page = await browser.newPage({
        viewport: { width: 360, height: 800 }, hasTouch: true, reducedMotion: "reduce"
    });
    try {
        await page.goto(site + "galleri/");
        await page.getByRole("tab", { name: "Mönster" }).tap({ timeout: 5000 });
        const panel = page.getByRole("tabpanel", { name: "Mönster" });
        const summary = panel.locator("summary").filter({ hasText: "Avancerade inställningar" });
        const group = panel.getByRole("group", { name: "Visning" });

        // Act
        await summary.press("Enter");
        await group.waitFor();
        await summary.press("Space");
        await group.waitFor({ state: "hidden" });
        await summary.press("Enter");
        await summary.press("Enter");
        await summary.press("Enter");

        // Assert
        await group.waitFor();
        assert.equal(await summary.evaluate(el => el.parentElement.open), true);
        assert.equal(await summary.evaluate(el => el === document.activeElement && el.matches(":focus-visible")), true);
        assert.equal(await summary.locator(".disclosure-stroke-vertical").evaluate(el => getComputedStyle(el).transitionDuration), "0s, 0s");
        await summary.tap();
        await group.waitFor({ state: "hidden" });
    } finally {
        await page.close();
    }
});

test("alla 64 ikoner renderas i två storlekar och båda teman", async () => {
    // Arrange
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
    try {
        await page.goto(site + "galleri/");
        await page.getByRole("tab", { name: "Ikoner" }).tap({ timeout: 5000 });
        const panel = page.getByRole("tabpanel", { name: "Ikoner" });
        const icons = panel.getByRole("list").locator("svg");

        // Act and assert
        assert.equal(await icons.count(), 64);
        assert.equal(await panel.locator("li svg[width='24'][aria-hidden='true']:has(*)").count(), 64);
        await panel.getByRole("button", { name: "Visa små ikoner" }).tap();
        await page.getByRole("button", { name: "Byt till mörkt tema" }).tap();
        await page.waitForFunction(() => document.querySelector("main").dataset.theme === "dark");
        assert.equal(await panel.locator("li svg[width='16'][aria-hidden='true']:has(*)").count(), 64);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    } finally {
        await page.close();
    }
});

test("referenssidor fungerar direkt och via sidnavigeringen", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, reducedMotion: "reduce" });
    try {
        await page.goto(site + "galleri/referenser/lasvy/");
        await page.getByRole("heading", { name: "Rörelse med mening" }).waitFor({ timeout: 8000 });
        const nav = page.getByRole("navigation", { name: "Referenssidor" });
        assert.equal(await nav.getByRole("link", { name: "Läsvy" }).getAttribute("aria-current"), "page");
        const first = page.locator("summary").filter({ hasText: "När ska något röra sig?" });
        const second = page.locator("summary").filter({ hasText: "Vad händer vid reducerad rörelse?" });
        await first.press("Enter");
        assert.ok(await first.evaluate(el => el.parentElement.open));
        await second.press("Space");
        assert.equal(await first.evaluate(el => el.parentElement.open), false);
        assert.ok(await second.evaluate(el => el.parentElement.open));

        await nav.getByRole("link", { name: "Inställningar" }).press("Enter");
        await page.getByRole("checkbox", { name: "Veckosammanfattning" }).press("Space");
        const save = page.getByRole("button", { name: "Spara inställningar" });
        await save.press("Enter");
        await page.getByRole("status").filter({ hasText: "Inställningarna sparades." }).waitFor();
        await page.getByRole("button", { name: "Stäng meddelande" }).press("Enter");
        assert.equal(await save.evaluate(el => el === document.activeElement), true);
        await page.reload();
        await page.getByRole("heading", { name: "Inställningar" }).waitFor();
        await page.locator("input[type=checkbox]:checked").first().waitFor();
        assert.equal(await page.getByRole("checkbox", { name: "Veckosammanfattning" }).isChecked(), true);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    } finally {
        await page.close();
    }
});

test("resurslistan sorterar, filtrerar och återhämtar sig från fel", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
    try {
        await page.goto(site + "galleri/referenser/resurser/");
        const table = page.getByRole("table", { name: "Resurser" });
        const title = table.getByRole("columnheader", { name: "Namn" });
        const sort = title.getByRole("button");
        await sort.waitFor({ timeout: 8000 });
        await sort.press("Enter");
        assert.equal(await title.getAttribute("aria-sort"), "ascending");
        assert.match(await table.getByRole("row").nth(1).innerText(), /Färgguide/);
        await sort.press("Enter");
        assert.equal(await title.getAttribute("aria-sort"), "descending");
        assert.match(await table.getByRole("row").nth(1).innerText(), /Rörelseprofil/);

        await page.getByRole("combobox", { name: "Kategori" }).selectOption({ label: "Design" });
        await page.getByRole("status").filter({ hasText: "3 resurser" }).waitFor();
        const search = page.getByRole("searchbox", { name: "Sök i resurser" });
        await search.fill("okänd resurs");
        await search.press("Enter");
        await page.getByText("Inga resurser matchar").waitFor();
        await page.getByRole("button", { name: "Rensa filter" }).tap();
        await table.waitFor();

        await page.locator("summary").filter({ hasText: "Prova ett hämtningsfel" }).tap();
        await page.getByText("Simulera fel vid nästa hämtning", { exact: true }).tap();
        await page.getByRole("button", { name: "Hämta på nytt" }).tap();
        await page.getByRole("status").filter({ hasText: "Hämtar resurser" }).waitFor();
        await page.getByRole("alert").filter({ hasText: "Resurserna kunde inte hämtas." }).waitFor();
        await page.getByRole("button", { name: "Försök igen" }).tap();
        await table.waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    } finally {
        await page.close();
    }
});

test("rörelseförslagen bekräftar direkt och flikbytet följer senaste valet", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    try {
        await page.goto(site + "galleri/");
        await page.getByRole("tab", { name: "Rörelse" }).click({ timeout: 8000 });
        const demo = page.getByRole("tabpanel", { name: "Rörelse" });
        const save = demo.getByRole("button", { name: "Prova att spara" });
        const marker = demo.getByRole("radio", { name: "Markör" });
        const panel = demo.getByRole("radio", { name: "Panel" });

        async function buttonPosition() {
            return save.evaluate(el => {
                const { x, y, width, height } = el.getBoundingClientRect();
                return { x: x + scrollX, y: y + scrollY, width, height };
            });
        }

        await save.evaluate(async el => {
            const panel = el.closest(".essens-motion-enter");
            if (panel) await Promise.allSettled(panel.getAnimations().map(animation => animation.finished));
        });
        const initialButton = await buttonPosition();
        await save.press("Enter");
        const response = demo.getByRole("status");
        await response.filter({ hasText: "Inställningarna sparades." }).waitFor();
        const mark = response.locator("svg path");
        assert.match(await mark.evaluate(el => getComputedStyle(el).animationName), /^essens-draw-mark(?:-|$)/);
        assert.equal(await mark.evaluate(el => getComputedStyle(el).animationDuration), "0.42s");
        assert.deepEqual(await buttonPosition(), initialButton);
        assert.equal(await save.evaluate(el => el.matches(":focus-visible")), true);
        await marker.press("ArrowRight");
        assert.equal(await panel.isChecked(), true);
        await save.press("Enter");
        assert.equal(await response.getByText("Inställningarna sparades.").evaluate(el => getComputedStyle(el).animationName), "essens-motion-enter");

        const tabs = demo.getByRole("tablist", { name: "Förhandsvisning av flikbyte" });
        const overview = tabs.getByRole("tab", { name: "Översikt" });
        const details = tabs.getByRole("tab", { name: "Detaljer" });
        await overview.press("ArrowRight");
        await details.press("ArrowLeft");
        await overview.press("ArrowRight");
        assert.equal(await details.getAttribute("aria-selected"), "true");
        const active = demo.getByRole("tabpanel", { name: "Detaljer" });
        await active.waitFor();
        const content = active.locator(".essens-motion-enter");
        assert.equal(await content.evaluate(el => getComputedStyle(el).animationName), "essens-motion-enter");

        await page.emulateMedia({ reducedMotion: "reduce" });
        assert.equal(await content.evaluate(el => getComputedStyle(el).animationName), "none");
        await panel.press("ArrowLeft");
        assert.equal(await mark.evaluate(el => getComputedStyle(el).animationName), "none");
        assert.equal(await response.innerText(), "Inställningarna sparades.");
    } finally {
        await page.close();
    }
});

test("lässtexters scrollrespons går framåt, backar och respekterar reducerad rörelse", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 600 } });
    try {
        await page.goto(site + "galleri/referenser/lasvy/");
        const paragraph = page.locator("p.essens-scroll-enter").first();
        await paragraph.waitFor({ timeout: 8000 });
        const trace = await paragraph.evaluate(async el => {
            const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            const y = el.getBoundingClientRect().top + scrollY;
            const sample = async (delta) => {
                scrollTo(0, y - innerHeight + delta);
                await frame();
                const transform = getComputedStyle(el).transform;
                return transform === "none" ? 0 : new DOMMatrix(transform).m42;
            };

            return [await sample(5), await sample(45), await sample(5)];
        });
        assert.ok(trace[0] > trace[1], JSON.stringify(trace));
        assert.ok(Math.abs(trace[0] - trace[2]) < 0.3, JSON.stringify(trace));
        await page.emulateMedia({ reducedMotion: "reduce" });
        assert.equal(await paragraph.evaluate(el => getComputedStyle(el).animationName), "none");
        assert.equal(await paragraph.evaluate(el => getComputedStyle(el).opacity), "1");
    } finally {
        await page.close();
    }
});

test("rörelselabbet svarar direkt, avbryter och respekterar reducerad rörelse", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
    try {
        await page.goto(site + "galleri/rorelselabb/");
        const fold = page.getByRole("button", { name: "Öppna förhandsvisning" });
        await fold.press("Enter");
        const close = page.getByRole("button", { name: "Stäng förhandsvisning" });
        assert.equal(await close.getAttribute("aria-expanded"), "true");
        assert.ok(await page.locator(".lid").evaluate(el => el.getAnimations().length > 0));
        await close.press("Enter");
        assert.equal(await fold.getAttribute("aria-expanded"), "false");

        await page.getByRole("button", { name: "Skicka meddelandet" }).tap();
        await page.getByRole("status").filter({ hasText: "Skickat." }).waitFor();
        assert.ok(await page.locator(".plane").evaluate(el => el.getAnimations().length > 0));

        await page.getByRole("button", { name: "Visa rutnät" }).press("Enter");
        await page.getByRole("button", { name: "Visa lista" }).press("Enter");
        await page.getByRole("button", { name: "Visa rutnät" }).press("Enter");
        assert.equal(await page.getByRole("button", { name: "Visa lista" }).getAttribute("aria-pressed"), "true");
        assert.ok(await page.locator(".tile").first().evaluate(el => el.getAnimations().length > 0));
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.waitForFunction(() => document.getAnimations().length === 0);
        await fold.press("Enter");
        assert.equal(await close.getAttribute("aria-expanded"), "true");
        assert.equal(await page.locator(".lid").evaluate(el => el.getAnimations().length), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    } finally {
        await page.close();
    }
});

test("hela ESSENS-flödet använder entré, dialog och sorteringsrörelse", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    try {
        await page.goto(site + "demo/");
        const pilotHeading = page.getByRole("heading", { name: "Inställningar", exact: true });
        await pilotHeading.waitFor();
        assert.equal(await pilotHeading.evaluate(el => getComputedStyle(el).animationName), "essens-hero-land");
        assert.equal(await pilotHeading.evaluate(el => getComputedStyle(el, "::after").animationName), "essens-hello-spark");
        await page.getByRole("textbox", { name: "Visningsnamn" }).fill("Alex");
        await page.getByRole("button", { name: "Spara profil" }).press("Enter");
        const dialog = page.getByRole("dialog", { name: "Spara profil?" });
        await dialog.waitFor();
        assert.match(await dialog.evaluate(el => getComputedStyle(el).animationName), /^dialog-land(?:-|$)/);
        await dialog.press("Escape");
        await dialog.waitFor({ state: "hidden" });
        assert.equal(await page.getByRole("button", { name: "Spara profil" }).evaluate(el => el === document.activeElement), true);

        await page.goto(site + "galleri/");
        const gallery = page.getByRole("heading", { name: "Komponentgalleri" });
        await gallery.waitFor();
        assert.equal(await gallery.evaluate(el => getComputedStyle(el).animationName), "essens-hero-land");
        await page.getByRole("tab", { name: "Formulär" }).press("Enter");
        const form = page.getByRole("tabpanel", { name: "Formulär" });
        await form.waitFor();
        assert.equal(await form.locator(".essens-motion-enter").evaluate(el => getComputedStyle(el).animationName), "essens-motion-enter");

        await page.goto(site + "galleri/referenser/resurser/");
        const resources = page.getByRole("heading", { name: "Resurser", exact: true });
        await resources.waitFor();
        assert.equal(await resources.evaluate(el => getComputedStyle(el, "::after").animationName), "essens-hello-spark");
        const sort = page.getByRole("button", { name: "Namn", exact: true });
        await sort.press("Enter");
        await page.waitForFunction(() => Array.from(document.querySelectorAll("tbody > tr")).some(el => el.getAnimations().length));
        await sort.press("Enter");
        await page.waitForFunction(() => document.querySelector("th[aria-sort=descending]") !== null);
        assert.equal(await sort.evaluate(el => el === document.activeElement), true);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.waitForFunction(() => Array.from(document.querySelectorAll("tbody > tr")).every(el => el.getAnimations().length === 0));
        assert.equal(await resources.evaluate(el => getComputedStyle(el, "::after").animationName), "none");
    } finally {
        await page.close();
    }
});

test("alla ikoner har giltiga delgester och kontrollens tillstånd når ikonen", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
    try {
        await page.goto(site + "galleri/");
        await page.getByRole("tab", { name: "Ikoner" }).click({ timeout: 8000 });
        const gallery = page.getByRole("tabpanel", { name: "Ikoner" });
        const count = await gallery.locator("ul").evaluate(async el => {
            const { recipes } = await import(new URL("_content/Essens.Blazor/icon-motion-recipes.js", document.baseURI));
            const icons = [...el.querySelectorAll("svg[data-essens-icon]")];
            for (const icon of icons) {
                const recipe = recipes[icon.dataset.essensIcon];
                if (!recipe?.[1].length || !recipe[1].every(([index]) => icon.children[index])) return 0;
            }
            return Object.keys(recipes).length === icons.length ? icons.length : 0;
        });
        assert.equal(count, 64);

        const humor = gallery.getByRole("button", { name: "Humor", exact: true });
        const icon = humor.locator("svg");
        const phase = value => icon.and(page.locator(`[data-essens-icon-phase="${value}"]`)).waitFor({ timeout: 2500 });
        await humor.hover();
        await phase("hover");
        await page.mouse.move(2, 2);
        await phase("leave");
        await gallery.getByRole("button", { name: "Frimodighet", exact: true }).press("Tab");
        await phase("focus");
        assert.ok(await humor.evaluate(el => el.matches(":focus-visible")));
        await humor.press("Tab");
        await phase("blur");

        await humor.scrollIntoViewIfNeeded();
        const point = await humor.boundingBox();
        await page.mouse.move(point.x + point.width / 2, point.y + point.height / 2);
        await page.mouse.down();
        await phase("press");
        const status = gallery.getByRole("status");
        await phase("hold");
        assert.equal(await status.innerText(), "");
        assert.ok(await icon.locator("circle").first().evaluate(el => el.getAnimations().length > 0));
        await page.mouse.up();
        await phase("activate");
        await status.filter({ hasText: "Visar rörelse för Humor." }).waitFor();
        await humor.press("Enter");
        await phase("activate");
        await humor.evaluate(el => {
            el.dataset.activations = "0";
            el.addEventListener("click", () => { el.dataset.activations = String(Number(el.dataset.activations) + 1); });
        });
        const cdp = await page.context().newCDPSession(page);
        const touch = await humor.boundingBox();
        await cdp.send("Input.dispatchTouchEvent", {
            type: "touchStart", touchPoints: [{ x: touch.x + touch.width / 2, y: touch.y + touch.height / 2 }]
        });
        await phase("hold");
        const activations = Number(await humor.getAttribute("data-activations"));
        assert.equal(activations, 0);
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await phase("activate");
        assert.equal(await humor.getAttribute("data-activations"), "1");

        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.waitForFunction(() => [...document.querySelectorAll("svg[data-essens-icon]")].every(el => el.getAnimations({ subtree: true }).length === 0));
        await humor.press("Enter");
        assert.equal(await icon.evaluate(el => el.getAnimations({ subtree: true }).length), 0);

        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.goto(site + "demo/");
        const pilotSave = page.getByRole("button", { name: "Spara profil" });
        await pilotSave.press("Enter");
        await pilotSave.locator('svg[data-essens-icon-phase="activate"]').waitFor({ timeout: 5000 });
        await page.getByText("Fyll i ett visningsnamn.").waitFor();
        assert.equal(await pilotSave.evaluate(el => el === document.activeElement), true);
    } finally {
        await page.close();
    }
});

test("formuläret ger rörlig återkoppling och visar aldrig ett gammalt resultat", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
    try {
        await page.goto(site + "galleri/");
        await page.getByRole("tab", { name: "Formulär" }).tap({ timeout: 8000 });
        const form = page.getByRole("tabpanel", { name: "Formulär" }).locator("form");
        const name = form.getByRole("textbox", { name: "Namn", exact: true });
        const channel = form.getByRole("combobox", { name: "Kontaktväg" });
        const submit = form.getByRole("button", { name: "Kontrollera" });

        await submit.tap();
        await form.getByText("Fyll i ett namn.").waitFor();
        const error = form.locator(".field").first().locator(".error");
        assert.match(await error.evaluate(el => getComputedStyle(el, "::before").animationName), /^field-nudge/);
        await name.fill("Alex");
        await channel.selectOption({ label: "E-post" });
        const mark = form.locator(".field").first().locator(".field-mark");
        await mark.waitFor();
        assert.match(await mark.evaluate(el => getComputedStyle(el).animationName), /^field-approval/);

        await submit.press("Enter");
        const progress = page.getByRole("progressbar", { name: "Kontrollerar formuläret" });
        await progress.waitFor();
        assert.equal(await form.getAttribute("aria-busy"), "true");
        await name.fill("Alex och Kim");
        await progress.waitFor({ state: "hidden" });
        assert.equal(await page.getByText(/^Formuläret är giltigt/).count(), 0);

        await page.emulateMedia({ reducedMotion: "reduce" });
        assert.equal(await mark.evaluate(el => getComputedStyle(el).animationName), "none");
        await submit.press("Enter");
        await page.getByRole("status").filter({ hasText: "Formuläret är giltigt." }).waitFor();
        assert.equal(await submit.evaluate(el => el === document.activeElement), true);
    } finally {
        await page.close();
    }
});

test("laddningsreflex och okänt förlopp rör sig och går att spela upp igen", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
    try {
        await page.goto(site + "galleri/");
        const unknown = page.getByRole("progressbar", { name: "Kontrollerar länkar" });
        await unknown.waitFor({ timeout: 8000 });
        const track = page.locator(".progress-track").filter({ has: unknown }).locator(".progress-visual");
        const replayProgress = page.getByRole("button", { name: "Spela upp förloppet" });
        await replayProgress.press("Enter");
        const progressTrace = await track.evaluate(async el => {
            const read = () => getComputedStyle(el, "::after");
            const before = read().transform;
            await new Promise(resolve => setTimeout(resolve, 220));
            return { before, after: read().transform, count: read().animationIterationCount };
        });
        assert.notEqual(progressTrace.before, progressTrace.after);
        assert.equal(progressTrace.count, "3");
        assert.equal(await unknown.evaluate(el => el.position), -1);

        await page.getByRole("tab", { name: "Mönster" }).tap();
        const replaySkeleton = page.getByRole("button", { name: "Spela upp laddningen" });
        await replaySkeleton.press("Enter");
        const skeleton = page.locator(".loading-preview .skeleton").first();
        const skeletonTrace = await skeleton.evaluate(async el => {
            const read = () => getComputedStyle(el, "::after");
            const before = read().transform;
            await new Promise(resolve => setTimeout(resolve, 220));
            return { before, after: read().transform, count: read().animationIterationCount };
        });
        assert.notEqual(skeletonTrace.before, skeletonTrace.after);
        assert.equal(skeletonTrace.count, "3");
        assert.equal(await replaySkeleton.evaluate(el => el === document.activeElement), true);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await replaySkeleton.press("Enter");
        assert.equal(await skeleton.evaluate(el => getComputedStyle(el, "::after").animationName), "none");
        await page.getByText("Hämtar resurser…", { exact: true }).waitFor();

        await page.getByRole("tab", { name: "Kontroller" }).tap();
        await replayProgress.press("Enter");
        assert.equal(await track.evaluate(el => getComputedStyle(el, "::after").animationName), "none");
        assert.equal(await unknown.evaluate(el => el.position), -1);
    } finally {
        await page.close();
    }
});

test("sökning, sparande och expanderbart innehåll morphar till rätt tillstånd", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    try {
        await page.goto(site + "galleri/referenser/resurser/");
        const search = page.getByRole("searchbox", { name: "Sök i resurser" });
        await search.waitFor({ timeout: 8000 });
        const searchMark = page.locator('.search-clear svg');
        const outline = searchMark.locator("path").first();
        const searchPose = await outline.getAttribute("d");
        const fieldAlignment = await outline.evaluate(el => {
            const slot = el.closest(".search-clear").getBoundingClientRect();
            const field = el.closest(".search-input").querySelector("input").getBoundingClientRect();
            return Math.abs(slot.left - field.right);
        });
        assert.ok(fieldAlignment <= 1, "Ikonens plats ska ligga direkt efter sökfältet.");
        await search.fill("Färgguide");
        const clear = page.getByRole("button", { name: "Rensa sökfältet" });
        assert.equal(await clear.isEnabled(), true);
        await page.waitForFunction(() => document.querySelector('.search-clear svg')?.hasAttribute("data-essens-morphing"));
        const moving = await outline.evaluate(async el => {
            const nextFrame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            await nextFrame();
            const first = el.getAttribute("d");
            await nextFrame();
            return first !== el.getAttribute("d");
        });
        assert.equal(moving, true);
        await clear.press("Enter");
        assert.equal(await search.inputValue(), "");
        assert.equal(await search.evaluate(el => el === document.activeElement), true);
        await page.waitForFunction(() => !document.querySelector('.search-clear svg')?.hasAttribute("data-essens-morphing"));
        const coordinates = path => path.match(/-?\d+(?:\.\d+)?/g).map(Number);
        assert.deepEqual(coordinates(await outline.getAttribute("d")), coordinates(searchPose));

        await page.getByRole("link", { name: "Inställningar", exact: true }).click();
        const save = page.getByRole("button", { name: "Spara inställningar" });
        const saveMark = save.locator("svg");
        await save.press("Enter");
        await page.getByRole("status").filter({ hasText: "Inställningarna sparades." }).waitFor();
        assert.equal(await saveMark.getAttribute("data-essens-morph-state"), "Saved");
        await page.waitForFunction(() => document.querySelector('svg[data-essens-morph-state=Saved]')?.hasAttribute("data-essens-morphing"));
        assert.equal(await saveMark.getAttribute("data-essens-morph-via"), null);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.waitForFunction(() => !document.querySelector('svg[data-essens-morph-state=Saved]')?.hasAttribute("data-essens-morphing"));
        assert.deepEqual(coordinates(await saveMark.locator("path").first().getAttribute("d")),
            coordinates((await saveMark.getAttribute("data-essens-morph")).split("|")[0]));

        await page.emulateMedia({ reducedMotion: "no-preference" });
        await page.getByRole("link", { name: "Läsvy" }).click();
        const summary = page.locator("summary").filter({ hasText: "När ska något röra sig?" });
        await summary.press("Space");
        const stroke = summary.locator(".disclosure-stroke-vertical");
        async function expectStroke(atRest) {
            assert.equal(await stroke.evaluate(async el => {
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                await Promise.allSettled(el.getAnimations().map(animation => animation.finished));
                return getComputedStyle(el).opacity;
            }), atRest);
        }
        await expectStroke("0");
        assert.equal(await summary.evaluate(el => el.parentElement.open), true);
        await summary.press("Space");
        await expectStroke("1");
        await summary.press("Space");
        await page.emulateMedia({ reducedMotion: "reduce" });
        assert.equal(await stroke.evaluate(el => getComputedStyle(el).opacity), "0");
        assert.equal(await stroke.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m22), 0);
    } finally {
        await page.close();
    }
});

function luminance(hex) {
    const channels = hex.slice(1, 7).match(/../g).map(channel => Number.parseInt(channel, 16) / 255);
    const linear = channels.map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);

    return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
}

function assertContrast(foreground, background, minimum, description) {
    assert.match(foreground, /^#[0-9a-f]{6}(?:ff)?$/i);
    assert.match(background, /^#[0-9a-f]{6}(?:ff)?$/i);
    const [dark, light] = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
    const ratio = (light + .05) / (dark + .05);
    assert.ok(ratio >= minimum, `${description}: ${ratio.toFixed(2)}:1, väntat minst ${minimum}:1`);
}

test("korallpaletten bevarar kontrasten genom båda teman", async () => {
    // Arrange
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    try {
        await page.goto(site + "galleri/");
        const gallery = page.locator("main");
        const roles = [
            "canvas", "surface", "surface-soft", "ink", "muted", "control", "focus",
            "action", "on-action", "hover", "pressed", "accent", "on-accent", "error", "success"
        ];

        // Act
        async function readTheme(theme) {
            await page.waitForFunction(value => document.querySelector("main")?.dataset.theme === value, theme);

            return gallery.evaluate((element, properties) => {
                const style = getComputedStyle(element);

                return Object.fromEntries(properties.map(role => [role, style.getPropertyValue(`--essens-${role}`).trim()]));
            }, roles);
        }

        const light = await readTheme("light");
        await page.getByRole("button", { name: "Byt till mörkt tema" }).click();
        const dark = await readTheme("dark");

        // Assert
        assert.deepEqual([light.canvas, light.action, light.accent], ["#ffffffff", "#2d3142ff", "#ef8354ff"]);
        assert.deepEqual([dark.canvas, dark.action, dark.accent], ["#2d3142ff", "#ffffffff", "#ef8354ff"]);
        assert.equal(light["surface-soft"], "#e4e2dfff");
        assert.equal(dark.muted, "#bfc0c0ff");
        assert.equal(dark.hover, "#bfc0c0ff");
        assert.equal(light.control, "#4f5d75ff");
        assert.equal(dark.focus, "#ef8354ff");

        for (const [mode, colors] of Object.entries({ light, dark })) {
            for (const surface of ["canvas", "surface", "surface-soft"]) {
                for (const text of ["ink", "muted", "action", "error", "success"]) {
                    assertContrast(colors[text], colors[surface], 4.5, `${mode} ${text} på ${surface}`);
                }

                for (const control of ["control", "focus"]) {
                    assertContrast(colors[control], colors[surface], 3, `${mode} ${control} på ${surface}`);
                }
            }

            for (const button of ["action", "hover", "pressed"]) {
                assertContrast(colors["on-action"], colors[button], 4.5, `${mode} knapp ${button}`);
            }

            assertContrast(colors["on-accent"], colors.accent, 4.5, `${mode} accenttext`);
        }
    } finally {
        await page.close();
    }
});
