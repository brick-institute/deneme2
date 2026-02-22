import { ScraperBase } from "../scraper-base";
import type { ScrapedItem } from "@/types/scraping";

export class LandingfolioScraper extends ScraperBase {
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

      // Scroll to load more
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

      // Find landing page cards - try various selectors
      const cards = await page
        .locator("a[href*='/inspiration/'], .card, .landing-card, article")
        .all();

      let count = 0;
      for (const card of cards) {
        if (count >= this.config.maxItems) break;

        try {
          const box = await card.boundingBox();
          if (!box || box.width < 100 || box.height < 80) continue;

          const screenshot = await page.screenshot({
            type: "png",
            clip: {
              x: box.x,
              y: box.y,
              width: box.width,
              height: box.height,
            },
          });

          const text = await card.textContent();
          const title = text?.trim().slice(0, 100) || `Landing Page ${count + 1}`;

          const href = await card.getAttribute("href").catch(() => null);
          const sourceUrl = href
            ? href.startsWith("http")
              ? href
              : `https://www.landingfolio.com${href}`
            : url;

          yield {
            title: title.replace(/\s+/g, " ").trim(),
            imageBuffer: Buffer.from(screenshot),
            sourceUrl,
            metadata: {
              layoutType: "landing-page",
            },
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
