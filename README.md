# jb-gather

A simple and efficient CLI tool to scrape job offers from JustJoin.it, specifically tailored for junior developers and those seeking entry-level positions.

## Features

- **Fast Scraping**: Extracts job offers quickly using Playwright.
- **Smart Filtering**: Filter by keywords, location, and experience level.
- **No-Experience Detection**: Automatically identifies roles that don't require prior commercial experience.
- **Clean Reports**: Generates a clear console report and saves detailed data to JSON.

## Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Configure filters in a `.env` file based on `.env.example`.

## Usage

Run the scraper with default settings:
```bash
npm run scrape
```

Or with custom options:
```bash
npm run scrape -- --location krakow --keywords react,node
```

## Testing

Run unit tests to verify core logic:
```bash
npm test
```
