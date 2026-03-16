import { Command } from 'commander';
import { scrapeAction } from '../commands/scrape.js';
import { config } from '../config/config.js';

const program = new Command();

program
  .name('auto-dev-apply')
  .description('CLI tool to help junior developers find and apply for IT jobs')
  .version('1.0.0');

program
  .command('scrape')
  .description('Scrape job offers from portals')
  .option('-p, --portal <portal>', 'Portal to scrape (justjoin)', 'justjoin')
  .option('-k, --keywords <keywords>', 'Keywords separated by comma', config.keywords.join(','))
  .option('-l, --location <location>', 'Job location', config.location)
  .option('-m, --min-salary <salary>', 'Minimum salary', config.minSalary.toString())
  .option('--level <level>', 'Experience level (junior,trainee)', config.level.join(','))
  .action(scrapeAction);

program.parse();
