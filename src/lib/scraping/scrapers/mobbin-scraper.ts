import { ScraperBase } from "../scraper-base";
import type { ScrapedItem } from "@/types/scraping";

export class MobbinScraper extends ScraperBase {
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

      // Scroll to load more items
      let previousHeight = 0;
      let scrollAttempts = 0;
      while (scrollAttempts < 5) {
        const currentHeight = await page.evaluate(() => document.body.scrollHeight);
        if (currentHeight === previousHeight) break;
        previousHeight = currentHeight;
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(2000);
        scrollAttempts++;
      }

      // Find screen cards - Mobbin uses image cards
      const cards = await page.locator("a[href*='/screens/'], a[href*='/apps/']").all();

      let count = 0;
      for (const card of cards) {
        if (count >= this.config.maxItems) break;

        try {
          const href = await card.getAttribute("href");
          if (!href) continue;

          const cardUrl = href.startsWith("http") ? href : `https://mobbin.com${href}`;

          // Take a screenshot of just this card
          const box = await card.boundingBox();
          if (!box) continue;

          const screenshot = await page.screenshot({
            type: "png",
            clip: {
              x: box.x,
              y: box.y,
              width: box.width,
              height: box.height,
            },
          });

          // Get text content from card
          const text = await card.textContent();
          const title = text?.trim().slice(0, 100) || `Mobbin Screen ${count + 1}`;

          yield {
            title,
            imageBuffer: Buffer.from(screenshot),
            sourceUrl: cardUrl,
            metadata: {
              layoutType: "mobile-screen",
            },
          };

          count++;
          await this.delay(500);
        } catch {
          // Skip failed cards
          continue;
        }
      }
    } finally {
      await browser.close();
    }
  }
}
