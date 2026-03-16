import fs from 'fs/promises';
import path from 'path';
import { logger } from '../utils/logger.js';
import { JustJoinScraper } from '../scrapers/justjoin.js';
import { ExperienceLevel, ScrapeFilters } from '../models/job-offer.js';
import chalk from 'chalk';

export const scrapeAction = async (options: any) => {
  const { portal, keywords, location, minSalary, level } = options;

  const filters: ScrapeFilters = {
    keywords: keywords.split(','),
    location: location,
    minSalary: parseInt(minSalary, 10),
    levels: level.split(',') as ExperienceLevel[],
  };

  logger.info(`Starting scrape for portal: ${portal}`);
  logger.info(`Filters: ${JSON.stringify(filters)}`);

  let scraper;
  if (portal === 'justjoin') {
    scraper = new JustJoinScraper();
  } else {
    logger.error(`Portal ${portal} is not supported yet.`);
    return;
  }

  try {
    await scraper.init();
    const offers = await scraper.scrape(filters);

    if (offers.length === 0) {
      logger.warn('No offers found with specified filters.');
    } else {
      const dataDir = path.join(process.cwd(), 'data');
      const filePath = path.join(dataDir, `offers-${portal}.json`);

      await fs.writeFile(filePath, JSON.stringify(offers, null, 2));
      logger.success(`Saved ${offers.length} offers to ${filePath}`);

      // Show simple report
      console.log('\n--- Scrape Report ---');
      const tableData = offers.slice(0, 10).map((o, i) => ({
        '#': i + 1,
        Title: o.title.substring(0, 30),
        Company: o.company.substring(0, 20),
        'No Exp': o.noExperienceRequired ? 'YES' : 'no',
        Salary: typeof o.salary === 'object' ? `${o.salary.from}-${o.salary.to} ${o.salary.currency}` : o.salary,
        Tech: o.technologies.slice(0, 3).join(', ')
      }));
      logger.table(tableData);
      if (offers.length > 10) {
        logger.info(`... and ${offers.length - 10} more.`);
      }
    }
  } catch (err: any) {
    logger.error(`Scraping failed: ${err.message}`);
  } finally {
    await scraper.close();
  }
};
