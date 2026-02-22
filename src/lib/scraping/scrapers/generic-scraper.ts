import { ScraperBase } from "../scraper-base";
import type { ScrapedItem } from "@/types/scraping";

export class GenericScraper extends ScraperBase {
  async *scrape(url: string): AsyncGenerator<ScrapedItem> {
    const { chromium } = await import("playwright");

    const browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
      });

      await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
      await page.waitForTimeout(2000);

      // Get page title
      const title = await page.title();

      // Get meta description
      const description = await page
        .locator('meta[name="description"]')
        .getAttribute("content")
        .catch(() => null);

      // Take screenshot
      const screenshot = await page.screenshot({
        type: "png",
        fullPage: false,
      });

      // Extract fonts from page
      const fonts = await page.evaluate(() => {
        const computedStyle = window.getComputedStyle(document.body);
        return {
          bodyFont: computedStyle.fontFamily.split(",")[0].trim().replace(/['"]/g, ""),
        };
      }).catch(() => ({}));

      yield {
        title: title || new URL(url).hostname,
        description: description || undefined,
        imageBuffer: Buffer.from(screenshot),
        sourceUrl: url,
        metadata: {
          typography: fonts as Record<string, string>,
        },
      };
    } finally {
      await browser.close();
    }
  }
}
