import type { ScrapedItem } from "@/types/scraping";

export interface ScraperConfig {
  maxItems: number;
  category?: string;
  autoScore?: boolean;
}

export abstract class ScraperBase {
  protected config: ScraperConfig;

  constructor(config: ScraperConfig) {
    this.config = config;
  }

  abstract scrape(url: string): AsyncGenerator<ScrapedItem>;

  protected async captureScreenshot(url: string): Promise<Buffer> {
    // Dynamic import to avoid bundling Playwright in the client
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
      await page.waitForTimeout(2000); // Wait for animations

      const screenshot = await page.screenshot({
        type: "png",
        fullPage: false,
      });

      return Buffer.from(screenshot);
    } finally {
      await browser.close();
    }
  }

  protected async captureFullPageScreenshot(url: string): Promise<Buffer> {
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

      const screenshot = await page.screenshot({
        type: "png",
        fullPage: true,
      });

      return Buffer.from(screenshot);
    } finally {
      await browser.close();
    }
  }

  protected delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
