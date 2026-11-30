import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    timeStringToMinutes,
    parseDateFromName,
    generateStandardSlots
} from '../services/sheetSync.js';
import {
    sanitizeUrl,
    validateThemeConfigs,
    sanitizeSiteContent
} from '../routes/settings.js';
import DateModel from '../models/Date.js';

describe('sheetSync helpers', () => {
    it('normalizes 24h, colon, and AM/PM time strings to minutes', () => {
        assert.equal(timeStringToMinutes('10h'), 600);
        assert.equal(timeStringToMinutes('13h30'), 810);
        assert.equal(timeStringToMinutes('13:30'), 810);
        assert.equal(timeStringToMinutes('1:30 PM'), 810);
        assert.equal(timeStringToMinutes('12:00 PM'), 720);
        assert.equal(timeStringToMinutes('12:00 AM'), 0);
    });

    it('parses DD/MM and DD/MM/YYYY dates and falls back cleanly', () => {
        const d1 = parseDateFromName('Artist Day 26/7/2026');
        assert.equal(d1.getFullYear(), 2026);
        assert.equal(d1.getMonth(), 6);
        assert.equal(d1.getDate(), 26);

        const d2 = parseDateFromName('Fes 15/3');
        assert.equal(d2.getFullYear(), new Date().getFullYear());
        assert.equal(d2.getMonth(), 2);
        assert.equal(d2.getDate(), 15);

        const d3 = parseDateFromName('No date here');
        assert.equal(d3.getFullYear(), 2999);
    });

    it('generates 32 standard slots by default and respects custom hour bounds', () => {
        const defaultSlots = generateStandardSlots();
        assert.equal(defaultSlots.length, 32);
        assert.equal(defaultSlots[0].time, '10:00 AM');
        assert.equal(defaultSlots[31].time, '5:45 PM');

        const customSlots = generateStandardSlots(9, 11);
        assert.equal(customSlots.length, 8);
        assert.equal(customSlots[0].time, '9:00 AM');
        assert.equal(customSlots[7].time, '10:45 AM');
    });
});

describe('Date model slot generation', () => {
    it('generates 32 available slots on Date instance', () => {
        const doc = new DateModel({ name: 'Test Day', order: 0 });
        doc.generateSlots();
        assert.equal(doc.slots.length, 32);
        assert.equal(doc.slots.every((s) => s.available === true), true);
    });
});

describe('settings validation helpers', () => {
    it('allows safe internal/http/https URLs and rejects unsafe schemes', () => {
        assert.equal(sanitizeUrl('/calendar', '/'), '/calendar');
        assert.equal(sanitizeUrl('https://facebook.com/jack', '/'), 'https://facebook.com/jack');
        assert.equal(sanitizeUrl('javascript:alert(1)', '/calendar'), '/calendar');
        assert.equal(sanitizeUrl('//evil.com', '/calendar'), '/calendar');
        assert.equal(sanitizeUrl('data:text/html,<script>', '/'), '/');
    });

    it('validates themeConfigs colors, fonts, and borderRadius', () => {
        const valid = validateThemeConfigs({
            bento: {
                accentDark: '#f59e0b',
                headingFont: 'Plus Jakarta Sans',
                borderRadius: 16
            }
        });
        assert.equal(valid.error, undefined);
        assert.deepEqual(valid.cleaned, {
            bento: {
                accentDark: '#f59e0b',
                headingFont: 'Plus Jakarta Sans',
                borderRadius: 16
            }
        });

        const badColor = validateThemeConfigs({ bento: { accentDark: 'red' } });
        assert.ok(badColor.error);

        const badFont = validateThemeConfigs({ bento: { headingFont: 'Comic Sans' } });
        assert.ok(badFont.error);

        const badRadius = validateThemeConfigs({ bento: { borderRadius: 99 } });
        assert.ok(badRadius.error);
    });

    it('sanitizes siteContent including long rules and safe package URLs', () => {
        const longRule = 'a'.repeat(1200);
        const sanitized = sanitizeSiteContent({
            rules: {
                title: 'Rules',
                subtitle: 'Sub',
                items: [{ id: 'r1', title: 'R1', description: longRule }]
            },
            pricing: {
                title: 'Giá',
                subtitle: 'Sub',
                packages: [
                    {
                        id: 'p1',
                        name: 'Solo',
                        price: '247k',
                        features: ['A', 'B'],
                        ctaLabel: 'Book',
                        ctaUrl: 'javascript:void(0)'
                    }
                ]
            }
        });
        assert.equal(sanitized.rules.items[0].description.length, 1200);
        assert.equal(sanitized.pricing.packages[0].ctaUrl, '/calendar');
    });
});
