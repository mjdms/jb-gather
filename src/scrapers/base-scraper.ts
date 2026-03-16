import { chromium, Browser, Page, Locator } from 'playwright';
import { JobOffer, ScrapeFilters } from '../models/job-offer.js';
import { config } from '../config/config.js';
import { logger } from '../utils/logger.js';

export abstract class BaseScraper {
  protected browser: Browser | null = null;
  protected page: Page | null = null;
  protected abstract portalName: string;

  async init() {
    this.browser = await chromium.launch({
      headless: config.headless,
    });
    const context = await this.browser.newContext({
      userAgent: config.userAgent,
      viewport: { width: 1280, height: 720 },
    });
    this.page = await context.newPage();
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  abstract buildSearchUrl(filters: ScrapeFilters): string;
  abstract scrape(filters: ScrapeFilters): Promise<JobOffer[]>;
  protected abstract parseCard(element: Locator): Promise<JobOffer | null>;
}
