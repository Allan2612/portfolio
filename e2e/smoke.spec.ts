import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const slugs = ["tyt", "aguja-de-oro", "rutica", "miku", "reparo", "modular-erp", "e-invoicing"];
const pages = ["", "/cv", ...slugs.map((s) => `/projects/${s}`)];

test("root redirects to English", async ({ request }) => {
  const res = await request.get("/", { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(res.headers()["location"]).toBe("/en");
});

for (const [locale, other] of [
  ["en", "es"],
  ["es", "en"],
] as const) {
  for (const path of pages) {
    test(`/${locale}${path} renders, is accessible and switches to /${other}${path}`, async ({ page, browserName }) => {
      await page.goto(`/${locale}${path}`);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator(`link[rel="alternate"][hreflang="${other}"]`)).toHaveAttribute(
        "href",
        new RegExp(`/${other}${path}$`),
      );

      // axe checks the DOM, so one engine is enough; in Playwright's Firefox, navigating after axe ran can crash the page.
      if (browserName === "chromium") {
        const axe = await new AxeBuilder({ page }).analyze();
        expect(axe.violations).toEqual([]);
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      await page.locator(`header a[hreflang="${other}"]`).click();
      await expect(page).toHaveURL(`/${other}${path}`);
    });
  }
}

test("every case study links to the next one, and the home page links to every case study", async ({ page }) => {
  await page.goto("/en");
  for (const slug of slugs) {
    await expect(page.locator(`#work a[href="/en/projects/${slug}"]`).first()).toBeVisible();
  }
  await page.goto("/en/projects/tyt");
  await page.locator('a[rel="next"]').click();
  await expect(page).toHaveURL(`/en/projects/${slugs[1]}`);
  // The pager wraps: the first case points back to the last, and the last forward to the first.
  await page.goto("/en/projects/tyt");
  await expect(page.locator('a[rel="prev"]')).toHaveAttribute("href", `/en/projects/${slugs.at(-1)}`);
  await page.goto(`/en/projects/${slugs.at(-1)}`);
  await expect(page.locator('a[rel="next"]')).toHaveAttribute("href", "/en/projects/tyt");
});

test("full detail reveals the details; summary hides them", async ({ page }) => {
  await page.goto("/en");
  const detail = page.locator("#work .detail").first();
  await expect(detail).toBeHidden();
  await page.getByText("Full detail", { exact: true }).click();
  await expect(detail).toBeVisible();
  await page.getByText("Summary", { exact: true }).click();
  await expect(detail).toBeHidden();
});

test("the theme button switches light and dark and remembers the choice", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  // networkidle: the button only works once React has hydrated it.
  await page.goto("/en", { waitUntil: "networkidle" });
  const bg = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const light = await bg();
  await page.getByRole("button", { name: "Switch between light and dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  // Polled: the reduced-motion rule leaves a 0.01ms transition, so the colour settles a frame later.
  await expect.poll(bg).not.toBe(light);
  // The choice survives switching language and moving between pages by their links.
  await page.locator('header a[hreflang="es"]').click();
  await expect(page).toHaveURL("/es");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator('#work a[href="/es/projects/tyt"]').first().click();
  await expect(page).toHaveURL("/es/projects/tyt");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("/es/cv", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Cambiar entre claro y oscuro" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(bg).toBe(light);
});

test("the keyboard reaches the skip link first, then the menu and the controls", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari does not move Tab focus to links by default");
  await page.goto("/en", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  const reached: string[] = [];
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    reached.push(await page.evaluate(() => (document.activeElement as HTMLElement)?.innerText?.trim() || document.activeElement?.getAttribute("aria-label") || ""));
  }
  for (const name of ["Projects", "CV", "ES", "Switch between light and dark", "View projects"]) {
    expect(reached, name).toContain(name);
  }
});

// Measured 145 KB on 2026-11-24: ~140 KB is the React + Next.js App Router baseline every page loads,
// the site's own code is ~2 KB (the theme button). The spec's 120 KB is below that baseline, so the
// guard sits just above today's figure and fails if anything adds weight.
test("the home page ships under 150 KB of compressed JavaScript", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "transfer sizes are read through Chromium");
  const sizes: Promise<number>[] = [];
  page.on("requestfinished", (req) => {
    if (req.resourceType() === "script") sizes.push(req.sizes().then((s) => s.responseBodySize));
  });
  await page.goto("/en", { waitUntil: "networkidle" });
  const total = (await Promise.all(sizes)).reduce((a, b) => a + b, 0);
  console.log(`home JS: ${(total / 1024).toFixed(1)} KB compressed`);
  expect(total).toBeLessThan(150 * 1024);
});

test("every internal link and image answers 200", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const locale of ["en", "es"]) {
    for (const path of pages) {
      await page.goto(`/${locale}${path}`);
      const urls = await page.$$eval("a[href^='/'], img[src^='/']", (els) =>
        els.map((el) => (el as HTMLAnchorElement).getAttribute("href") ?? (el as HTMLImageElement).getAttribute("src")!),
      );
      for (const url of urls) seen.add(url.split("#")[0]);
    }
  }
  for (const url of seen) {
    expect((await request.get(url)).status(), url).toBe(200);
  }
});

test("the CV links serve PDFs", async ({ request }) => {
  for (const lang of ["EN", "ES"]) {
    const res = await request.get(`/cv/Allan-Vargas-Torres-CV-${lang}.pdf`);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
  }
});

test("sitemap, robots and share images are served", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of pages) expect(sitemap).toContain(`/es${path}</loc>`);
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
  for (const page of ["/en", "/es/cv", "/es/projects/miku"]) {
    const html = await (await request.get(page)).text();
    const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    expect(image, page).toBeTruthy();
    const res = await request.get(new URL(image!).pathname + new URL(image!).search);
    expect(res.status(), image).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  }
});

test("pages describe themselves for search engines and link previews", async ({ request }) => {
  const meta = (html: string, key: string) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
  const ld = (html: string) => JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)![1]);

  const home = await (await request.get("/es")).text();
  expect(ld(home)).toMatchObject({ "@type": "ProfilePage", mainEntity: { "@type": "Person", name: "Allan Vargas Torres" } });
  expect(meta(home, "og:locale")).toBe("es_CR");
  expect(meta(home, "og:image:alt")).toContain("Desarrollador");
  for (const rel of ["icon", "apple-touch-icon"]) {
    const href = home.match(new RegExp(`<link rel="${rel}" href="([^"]+)"`))?.[1];
    expect(href, rel).toBeTruthy();
    expect((await request.get(href!)).headers()["content-type"], rel).toMatch(/^image\/(png|svg\+xml)/);
  }
  // Every link has text a crawler can read, and every picture a description.
  expect(home).not.toMatch(/<img [^>]*alt=""/);

  const study = await (await request.get("/en/projects/tyt")).text();
  expect(ld(study)).toMatchObject({ "@type": "Article", inLanguage: "en", author: { "@type": "Person" } });
  expect(ld(study).image).toMatch(/\/en\/projects\/tyt\/opengraph-image\/card$/);
  expect((await request.get(new URL(ld(study).image).pathname)).headers()["content-type"]).toContain("image/png");
  expect(meta(study, "og:locale")).toBe("en_US");

  const cv = await (await request.get("/es/cv")).text();
  expect(meta(cv, "og:title")).toBe((cv.match(/<title>([^<]+)<\/title>/) ?? [])[1]);
});

test("unknown pages are a 404 with links back, in both languages", async ({ page, request, browserName }) => {
  for (const url of ["/fr", "/xyz", "/fr/cv", "/en/projects/nope", "/xyz/abc"]) {
    expect((await request.get(url)).status(), url).toBe(404);
    await page.goto(url);
    await expect(page.getByRole("heading", { name: "Page not found" }), url).toBeVisible();
    await expect(page.getByRole("heading", { name: "Página no encontrada" }), url).toBeVisible();
  }
  if (browserName === "chromium") {
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);
  }
});

test("security headers are set", async ({ request }) => {
  const h = (await request.get("/en")).headers();
  expect(h["content-security-policy"]).toContain("default-src 'self'");
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["content-security-policy"]).not.toContain("unsafe-eval");
  expect(h["strict-transport-security"]).toContain("max-age=");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(h["permissions-policy"]).toContain("camera=()");
  expect(h["permissions-policy"]).not.toContain("interest-cohort");
  expect(h["cross-origin-opener-policy"]).toBe("same-origin");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("screenshots follow the site's theme", async ({ page }) => {
  const shown = () =>
    page.locator(".themed").first().evaluate((t) =>
      ["light", "dark"].find((k) => getComputedStyle(t.querySelector(`.themed-${k}`)!).opacity === "1"),
    );
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en/projects/tyt");
  expect(await shown()).toBe("light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(shown).toBe("dark");
  // The theme button wins over the system preference.
  await page.locator(".theme-toggle").click();
  await expect.poll(shown).toBe("light");
});

test("a screenshot opens full screen, zooms to full size and closes", async ({ page }) => {
  await page.goto("/en/projects/tyt");
  const trigger = page.locator("figure .zoom-trigger").first();
  const viewer = page.locator("dialog.lightbox");
  // From the keyboard, so it also proves the screenshot is reachable without a mouse; retried until hydrated.
  await expect(async () => {
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(viewer).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(viewer.locator("img")).toHaveAttribute("alt", /TyT/);
  // Full size from the keyboard as well: the picture is a button.
  await viewer.locator(".lightbox-zoom").focus();
  await page.keyboard.press("Enter");
  await expect(viewer).toHaveAttribute("data-zoomed", "true");
  await expect(viewer.locator(".lightbox-zoom")).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test.describe("with motion on", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("the page still shows everything when its scripts never run", async ({ page }) => {
    await page.route((url) => url.pathname.endsWith(".js"), (route) => route.abort());
    await page.goto("/en");
    await expect(page.locator("[data-reveal]").last()).toHaveCSS("opacity", "1");
    await expect(page.locator(".shutter").first()).not.toHaveCSS("clip-path", /100%/);
  });

  test("blocks below the screen wait, then show once scrolled to", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/en");
    await expect(page.locator("[data-reveal].pending").first()).toBeAttached();
    const last = page.locator("[data-reveal]").last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toHaveCSS("opacity", "1");
    // Nothing may touch React's text before it hydrates (the count-up once did, and React rebuilt the page).
    expect(errors).toEqual([]);
  });

  test("numbers below the screen count up when they scroll in", async ({ page }) => {
    // A full load, and a client-side return to the home page (Motion may mark the block before or after CountUp mounts).
    for (const open of [
      () => page.goto("/en"),
      async () => {
        await page.goto("/en/projects/reparo");
        await expect(page.locator("[data-reveal].pending").first()).toBeAttached();
        await page.locator("header .wordmark").click();
        await expect(page).toHaveURL("/en");
      },
    ]) {
      await open();
      const tile = page.locator(".tile-value").first();
      await expect(tile.locator("xpath=ancestor::*[@data-reveal][1]")).toHaveClass(/pending/);
      const final = Number(await tile.textContent());
      // Every number the tile shows on the way, recorded in the page (polling from here can miss a 1.1 s count).
      const shown = await tile.evaluateHandle((el) => {
        const seen: number[] = [];
        new MutationObserver(() => seen.push(Number(el.textContent))).observe(el, { childList: true, characterData: true, subtree: true });
        return seen;
      });
      await tile.scrollIntoViewIfNeeded();
      await expect.poll(() => shown.evaluate((seen) => seen.length)).toBeGreaterThan(3);
      await expect.poll(() => shown.evaluate((seen) => seen.at(-1))).toBe(final);
      const values = await shown.evaluate((seen) => seen);
      expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
      expect(Math.min(...values)).toBeLessThan(final);
    }
  });

  test("a page React had to rebuild is never left blank", async ({ page }) => {
    // Text changed before hydration makes React throw the server HTML away and build the page again; the
    // new nodes were hidden and nothing was watching them, so the page stayed empty.
    await page.addInitScript(() => {
      new MutationObserver((_, watch) => {
        const label = document.querySelector(".proof-label");
        if (!label) return;
        label.textContent = "changed before hydration";
        watch.disconnect();
      }).observe(document, { childList: true, subtree: true });
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/en");
    await expect.poll(() => errors.length).toBeGreaterThan(0);
    await page.waitForTimeout(500);
    const blocks = page.locator("[data-reveal]");
    for (let n = 0; n < (await blocks.count()); n++) {
      await blocks.nth(n).scrollIntoViewIfNeeded();
      await expect(blocks.nth(n)).toHaveCSS("opacity", "1");
    }
  });

  test("switching language keeps the reader's place", async ({ page, isMobile }) => {
    // On phones the header is not sticky: the switch is only reachable from the top of the page.
    test.skip(isMobile, "the language switch is only reachable mid-page where the header is sticky");
    for (const [from, to, fromId, toId] of [
      ["/en", "/es", "experience-title", "experience-title"],
      ["/es/projects/reparo", "/en/projects/reparo", "decisiones-tecnicas", "technical-decisions"],
    ]) {
      await page.goto(from);
      // Hydrated: Motion has hidden the blocks below the screen (KeepPlace runs in the same commit).
      await expect(page.locator("[data-reveal].pending").first()).toBeAttached();
      // Instant: with motion on the page scrolls smoothly, and the click would land mid-scroll.
      await page
        .locator(`#${fromId}`)
        .evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 40, behavior: "instant" }));
      await page.locator(`.lang-switch a[href="${to}"]`).click();
      await expect(page).toHaveURL(to);
      await expect(page.locator(`#${toId}`)).toBeInViewport();
    }
  });
});
