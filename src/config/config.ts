import 'dotenv/config';

export const config = {
  keywords: (process.env.KEYWORDS || 'javascript,typescript,react,junior,intern,staż').split(','),
  location: process.env.LOCATION || 'zdalnie',
  level: (process.env.LEVEL || 'junior,trainee').split(','),
  minSalary: parseInt(process.env.MIN_SALARY || '5000', 10),
  maxPages: parseInt(process.env.MAX_PAGES || '3', 10),
  headless: process.env.HEADLESS !== 'true',
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
};
