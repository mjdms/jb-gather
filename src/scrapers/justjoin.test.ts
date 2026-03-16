import { describe, it, expect } from 'vitest';
import { JustJoinScraper } from './justjoin.js';

describe('JustJoinScraper', () => {
    const scraper = new JustJoinScraper();

    describe('getLocationSlug', () => {
        it('should handle remote locations', () => {
            expect(scraper['getLocationSlug']('zdalnie')).toBe('remote');
            expect(scraper['getLocationSlug']('remote')).toBe('remote');
        });

        it('should normalize and slugify city names', () => {
            expect(scraper['getLocationSlug']('Warszawa')).toBe('warszawa');
            expect(scraper['getLocationSlug']('Kraków')).toBe('krakow');
            expect(scraper['getLocationSlug']('Bielsko-Biała')).toBe('bielsko-biala');
            expect(scraper['getLocationSlug']('Gdańsk')).toBe('gdansk');
            expect(scraper['getLocationSlug']('Wrocław')).toBe('wroclaw');
            expect(scraper['getLocationSlug']('Poznań')).toBe('poznan');
        });

        it('should return all-locations for empty input', () => {
            expect(scraper['getLocationSlug']()).toBe('all-locations');
            expect(scraper['getLocationSlug']('')).toBe('all-locations');
        });
    });

    describe('parseSalary', () => {
        it('should parse range salaries', () => {
            const result = scraper['parseSalary']('10 000 - 15 000 PLN') as any;
            expect(result.from).toBe(10000);
            expect(result.to).toBe(15000);
            expect(result.currency).toBe('PLN');
        });

        it('should handle single value salaries', () => {
            const result = scraper['parseSalary']('8000 PLN') as any;
            expect(result.from).toBe(8000);
            expect(result.to).toBe(8000);
        });

        it('should return Undisclosed for hidden salaries', () => {
            expect(scraper['parseSalary']('Undisclosed')).toBe('Undisclosed');
            expect(scraper['parseSalary']('Zapytaj o wynagrodzenie')).toBe('Undisclosed');
        });

        it('should detect hourly rates', () => {
            const result = scraper['parseSalary']('100-150 PLN/h') as any;
            expect(result.type).toBe('hourly');
        });
    });
});
