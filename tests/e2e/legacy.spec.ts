import { test, expect } from "@playwright/test";

// Pre-rename snippets: vocadesk.min.js + data-vocadesk-* attributes + window.Vocadesk +
// vocadesk:* events. They must keep working with the CallCat bundle.
test.describe("legacy (pre-rename) snippets", () => {
  test.beforeEach(async ({ request }) => {
    await request.get("http://127.0.0.1:8799/__reset");
  });

  test("voice: data-vocadesk-embed mounts, window.Vocadesk === window.CallCat", async ({ page }) => {
    await page.goto("http://127.0.0.1:8799/examples/legacy.html");
    // The widget swaps a <button> host for a <div> once it has mounted.
    await expect(page.locator("div[data-vocadesk-embed]")).toBeAttached();
    const same = await page.evaluate(() => {
      const w = window as unknown as { Vocadesk: object; CallCat: object };
      return w.Vocadesk === w.CallCat && typeof (w.Vocadesk as { mount?: unknown }).mount === "function";
    });
    expect(same).toBe(true);
  });

  test("chat: data-vocadesk-chat mounts and fires both event names", async ({ page }) => {
    await page.goto("http://127.0.0.1:8799/examples/legacy-chat.html");
    await page.evaluate(() => {
      const w = window as unknown as { __ev: string[] };
      w.__ev = [];
      for (const n of ["vocadesk:chat-start", "callcat:chat-start"]) {
        document.addEventListener(n, () => w.__ev.push(n));
      }
    });
    await page.locator("[data-vocadesk-chat]").click();
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __ev: string[] }).__ev.sort()))
      .toEqual(["callcat:chat-start", "vocadesk:chat-start"]);
  });

  // The widget's shadow root is closed; force it open so computed styles can be read.
  const openShadows = () => {
    const orig = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (init: ShadowRootInit) {
      return orig.call(this, { ...init, mode: "open" });
    };
  };

  for (const [style, expected] of [
    ["", "rgb(11, 29, 54)"], // built-in default
    ["--vocadesk-bg:#ff0000", "rgb(255, 0, 0)"], // legacy variable still applies
    ["--callcat-bg:#00ff00", "rgb(0, 255, 0)"], // new variable
    ["--vocadesk-bg:#ff0000;--callcat-bg:#00ff00", "rgb(0, 255, 0)"], // new wins
  ] as const) {
    test(`css: "${style}" -> ${expected}`, async ({ page }) => {
      await page.addInitScript(openShadows);
      await page.goto("http://127.0.0.1:8799/examples/legacy.html");
      await page.evaluate((st) => {
        document.querySelector("div[data-vocadesk-embed]")!.setAttribute("style", st);
      }, style);
      await page.waitForTimeout(400); // .btn has a 120ms background transition
      const bg = await page.evaluate(() => {
        const host = document.querySelector("div[data-vocadesk-embed]") as HTMLElement;
        return getComputedStyle(host.shadowRoot!.querySelector(".btn")!).backgroundColor;
      });
      expect(bg).toBe(expected);
    });
  }
});
