import { Locator } from 'playwright';
import { BaseScraper } from './base-scraper.js';
import { JobOffer, ScrapeFilters, ExperienceLevel, Salary } from '../models/job-offer.js';
import { delay, humanScroll } from '../utils/delay.js';
import { logger } from '../utils/logger.js';
import { config } from '../config/config.js';

export class JustJoinScraper extends BaseScraper {
  protected portalName = 'justjoin';

  private getLocationSlug(location?: string): string {
    if (!location) return 'all-locations';
    const loc = location.toLowerCase().trim()
      .replace(/ł/g, 'l')
      .replace(/Ł/g, 'l');
    
    if (loc === 'zdalnie' || loc === 'remote') return 'remote';
    return loc.normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/[\s-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  buildSearchUrl(filters: ScrapeFilters): string {
    const locationSlug = this.getLocationSlug(filters.location);
    const baseUrl = `https://justjoin.it/job-offers/${locationSlug}`;
    const params = new URLSearchParams();

    if (filters.keywords?.length) {
      params.append('keyword', filters.keywords.join(','));
    }

    if (filters.levels?.length) {
      params.append('experience-level', filters.levels.join(','));
    }

    params.append('orderBy', 'DESC');
    params.append('sortBy', 'published');

    return `${baseUrl}?${params.toString()}`;
  }

  async scrape(filters: ScrapeFilters): Promise<JobOffer[]> {
    if (!this.page) throw new Error('Page not initialized');

    const url = this.buildSearchUrl(filters);
    logger.info(`Navigating to: ${url}`);
    
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await delay(3000, 5000);

    const offers: Map<string, JobOffer> = new Map();
    let scrollCount = 0;
    const maxScrolls = 15;

    while (scrollCount < maxScrolls) {
      logger.info(`Scanning scroll ${scrollCount + 1}...`);
      
      const newOffers = await this.page.evaluate(() => {
        const cards = Array.from(document.querySelectorAll('a.offer-card'));
        return cards.map(element => {
          const href = element.getAttribute('href') || '';
          const id = href.split('/').pop()?.split('?')[0] || Math.random().toString(36).substring(7);
          const fullLink = `https://justjoin.it${href}`;
          
          const title = element.querySelector('h3')?.textContent?.trim() || 'Unknown Title';
          const salaryText = element.querySelector('h6')?.textContent?.trim() || 'Undisclosed';
          
          const pElements = Array.from(element.querySelectorAll('p')).map(p => p.textContent?.trim());
          const company = pElements[0] || 'Unknown Company';
          const locationText = pElements[1] || 'Unknown Location';

          const technologies = Array.from(element.querySelectorAll('div'))
            .filter(div => {
              const text = div.innerText.trim();
              return text.length > 0 && text.length < 15 && !text.includes('\n') && div.children.length === 0;
            })
            .map(div => div.innerText.trim())
            .filter((t, i, arr) => arr.indexOf(t) === i)
            .slice(0, 5);

          return {
            id,
            title,
            company,
            salaryText,
            technologies,
            location: locationText,
            link: fullLink,
            portal: 'justjoin'
          };
        });
      });

      for (const data of newOffers) {
        if (!offers.has(data.id)) {
          const blacklist = [/^\d+d left$/i, /super offer/i, /expires tomorrow/i];
          const technologies = data.technologies.filter(t => !blacklist.some(re => re.test(t)));

          const searchStr = `${data.title} ${data.technologies.join(' ')}`.toLowerCase();
          
          const noExpFound = 
            /\b(praktyka|staż|intern|trainee|junior|graduate|praktyki|juniorzy)\b/i.test(searchStr) ||
            /\b(brak|no|zero|0)\b.*(doświadczenia|exp|lat|yr|years)/i.test(searchStr) ||
            data.salaryText.toLowerCase().includes('praktyka') || 
            data.salaryText.toLowerCase().includes('staż');

          offers.set(data.id, {
            ...data,
            experienceLevel: 'junior',
            technologies,
            salary: this.parseSalary(data.salaryText),
            isRemote: data.location.toLowerCase().includes('remote') || this.getLocationSlug(filters.location) === 'remote',
            noExperienceRequired: noExpFound,
            scrapedAt: new Date().toISOString()
          } as JobOffer);
        }
      }

      logger.info(`Found ${offers.size} unique offers so far.`);
      if (offers.size >= 300) break;

      await this.page.evaluate(() => window.scrollBy(0, 2000));
      await delay(1500, 2500);
      scrollCount++;

      const atBottom = await this.page.evaluate(() => 
        (window.innerHeight + window.scrollY) >= document.body.offsetHeight - 100
      );

      if (atBottom && scrollCount > 5) break;
    }

    logger.success(`Finished scraping. Found total ${offers.size} unique offers.`);

    return Array.from(offers.values());
  }

  protected async parseCard(element: Locator): Promise<JobOffer | null> {
      return null;
  }

  private parseSalary(text: string): Salary | 'Undisclosed' {
    if (!text || text.toLowerCase().includes('undisclosed') || text.toLowerCase().includes('wynagrodzenie')) return 'Undisclosed';
    
    const clean = text.replace(/\s/g, '');
    const rangeMatch = clean.match(/(\d+)-(\d+)([a-zA-Z]+)/);
    const singleMatch = clean.match(/(\d+)([a-zA-Z]+)/);
    
    if (rangeMatch) {
      return {
        from: parseInt(rangeMatch[1], 10),
        to: parseInt(rangeMatch[2], 10),
        currency: rangeMatch[3],
        period: 'monthly',
        type: clean.includes('/h') ? 'hourly' : 'monthly'
      };
    } else if (singleMatch) {
      return {
        from: parseInt(singleMatch[1], 10),
        to: parseInt(singleMatch[1], 10),
        currency: singleMatch[2],
        period: 'monthly',
        type: clean.includes('/h') ? 'hourly' : 'monthly'
      };
    }
    return 'Undisclosed';
  }
}
