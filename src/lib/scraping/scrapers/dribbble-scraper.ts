import { ScraperBase } from "../scraper-base";
import type { ScrapedItem } from "@/types/scraping";

export class DribbbleScraper extends ScraperBase {
  async *scrape(url: string): AsyncGenerator<ScrapedItem> {
    const { chromium } = await import("playwright");

    const browser = await chromium.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        userAgent:
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      });

      await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });
      await page.waitForTimeout(3000);

      // Scroll to load more shots
      let previousHeight = 0;
      let scrollAttempts = 0;
      while (scrollAttempts < 3) {
        const currentHeight = await page.evaluate(() => document.body.scrollHeight);
        if (currentHeight === previousHeight) break;
        previousHeight = currentHeight;
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(2000);
        scrollAttempts++;
      }

      // Find shot cards
      const shots = await page.locator("[data-testid='shot-thumbnail'], .shot-thumbnail, .dribbble-shot").all();

      // Fallback: look for image cards
      const items = shots.length > 0
        ? shots
        : await page.locator("li.shot-thumbnail-container, .shots-grid li, ol.dribbbles li").all();

      let count = 0;
      for (const item of items) {
        if (count >= this.config.maxItems) break;

        try {
          const box = await item.boundingBox();
          if (!box || box.width < 50 || box.height < 50) continue;

          const screenshot = await page.screenshot({
            type: "png",
            clip: {
              x: box.x,
              y: box.y,
              width: box.width,
              height: box.height,
            },
          });

          // Try to get title from alt text or link
          const img = item.locator("img").first();
          const alt = await img.getAttribute("alt").catch(() => null);
          const title = alt || `Dribbble Shot ${count + 1}`;

          // Try to get the link
          const link = item.locator("a").first();
          const href = await link.getAttribute("href").catch(() => null);
          const sourceUrl = href
            ? href.startsWith("http")
              ? href
              : `https://dribbble.com${href}`
            : url;

          yield {
            title,
            imageBuffer: Buffer.from(screenshot),
            sourceUrl,
          };

          count++;
          await this.delay(500);
        } catch {
          continue;
        }
      }
    } finally {
      await browser.close();
    }
  }
}
