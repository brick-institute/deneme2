import { ScraperBase, type ScraperConfig } from "./scraper-base";
import { GenericScraper } from "./scrapers/generic-scraper";
import { MobbinScraper } from "./scrapers/mobbin-scraper";
import { DribbbleScraper } from "./scrapers/dribbble-scraper";
import { DribbbleApiScraper } from "./scrapers/dribbble-api-scraper";
import { LandingfolioScraper } from "./scrapers/landingfolio-scraper";

const scraperMap: Record<string, new (config: ScraperConfig) => ScraperBase> = {
  generic: GenericScraper,
  mobbin: MobbinScraper,
  dribbble: DribbbleScraper,
  "dribbble-api": DribbbleApiScraper,
  landingfolio: LandingfolioScraper,
};

export function getScraper(site: string, config: ScraperConfig): ScraperBase {
  const ScraperClass = scraperMap[site] || GenericScraper;
  return new ScraperClass(config);
}

export function getSupportedSites(): string[] {
  return Object.keys(scraperMap);
}
