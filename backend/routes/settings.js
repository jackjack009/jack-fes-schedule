import express from 'express';
import Setting from '../models/Setting.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

const ALLOWED_STYLES = new Set(['bento', 'editorial']);
const ALLOWED_FONTS = new Set([
    'Plus Jakarta Sans',
    'Inter',
    'Be Vietnam Pro',
    'Space Grotesk',
    'Playfair Display',
    'Cormorant Garamond',
    'Lora',
    'JetBrains Mono'
]);
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;
const COLOR_KEYS = new Set([
    'accentDark',
    'accentLight',
    'bgDark',
    'surfaceDark',
    'bgLight',
    'surfaceLight',
    'availableColorDark',
    'availableColorLight'
]);

const sanitizeString = (val, maxLen = 500) => {
    if (typeof val !== 'string') return '';
    return val.trim().slice(0, maxLen);
};

export const sanitizeUrl = (val, fallback = '/') => {
    const str = sanitizeString(val, 300);
    if (!str) return fallback;
    if (str.startsWith('/') && !str.startsWith('//') && !str.includes('\\')) {
        return str;
    }
    try {
        const parsed = new URL(str);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return str;
        }
    } catch {
        // invalid URL
    }
    return fallback;
};

export const validateThemeConfigs = (themeConfigs) => {
    if (!themeConfigs || typeof themeConfigs !== 'object' || Array.isArray(themeConfigs)) {
        return { error: 'themeConfigs must be an object' };
    }
    const cleaned = {};
    for (const [themeId, cfg] of Object.entries(themeConfigs)) {
        if (!ALLOWED_STYLES.has(themeId)) {
            return { error: `Unknown theme "${themeId}"` };
        }
        if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) {
            return { error: `Invalid config for theme "${themeId}"` };
        }
        const themeOut = {};
        for (const [k, v] of Object.entries(cfg)) {
            if (COLOR_KEYS.has(k)) {
                if (typeof v !== 'string' || !HEX_COLOR_REGEX.test(v)) {
                    return { error: `Invalid hex color for ${themeId}.${k}` };
                }
                themeOut[k] = v;
            } else if (k === 'headingFont' || k === 'bodyFont') {
                if (typeof v !== 'string' || !ALLOWED_FONTS.has(v)) {
                    return { error: `Invalid font "${v}" for ${themeId}.${k}` };
                }
                themeOut[k] = v;
            } else if (k === 'borderRadius') {
                const num = Number(v);
                if (!Number.isFinite(num) || num < 0 || num > 28) {
                    return { error: `borderRadius must be between 0 and 28` };
                }
                themeOut[k] = Math.round(num);
            }
        }
        cleaned[themeId] = themeOut;
    }
    return { cleaned };
};

const sanitizePackages = (packages) => {
    if (!Array.isArray(packages)) return [];
    return packages.slice(0, 12).map((pkg, idx) => {
        const rawFeatures = Array.isArray(pkg?.features) ? pkg.features : [];
        return {
            id: sanitizeString(pkg?.id, 60) || `pkg-${idx + 1}`,
            name: sanitizeString(pkg?.name, 80) || 'Gói mới',
            badge: sanitizeString(pkg?.badge, 40),
            featured: Boolean(pkg?.featured),
            icon: sanitizeString(pkg?.icon, 30) || 'camera',
            price: sanitizeString(pkg?.price, 40) || 'Liên hệ',
            per: sanitizeString(pkg?.per, 30),
            features: rawFeatures
                .map((f) => sanitizeString(f, 160))
                .filter(Boolean)
                .slice(0, 15),
            ctaLabel: sanitizeString(pkg?.ctaLabel, 50) || 'Book ngay',
            ctaUrl: sanitizeUrl(pkg?.ctaUrl, '/calendar')
        };
    });
};

export const sanitizeSiteContent = (content) => {
    if (!content || typeof content !== 'object' || Array.isArray(content)) {
        return null;
    }
    const out = {};

    if (content.landing && typeof content.landing === 'object') {
        const l = content.landing;
        out.landing = {
            heroBadge: sanitizeString(l.heroBadge, 80),
            heroTitleLine1: sanitizeString(l.heroTitleLine1, 60),
            heroTitleLine2: sanitizeString(l.heroTitleLine2, 60),
            editorialSubtitle: sanitizeString(l.editorialSubtitle, 60),
            editorialTitle1: sanitizeString(l.editorialTitle1, 60),
            editorialTitle2: sanitizeString(l.editorialTitle2, 60),
            heroDescription: sanitizeString(l.heroDescription, 500),
            aboutGreeting: sanitizeString(l.aboutGreeting, 100),
            aboutBio1: sanitizeString(l.aboutBio1, 1500),
            aboutBio2: sanitizeString(l.aboutBio2, 1000),
            stat1Num: sanitizeString(l.stat1Num, 20),
            stat1Label: sanitizeString(l.stat1Label, 60),
            stat2Num: sanitizeString(l.stat2Num, 20),
            stat2Label: sanitizeString(l.stat2Label, 60),
            stat3Num: sanitizeString(l.stat3Num, 20),
            stat3Label: sanitizeString(l.stat3Label, 60),
            servicesTitle: sanitizeString(l.servicesTitle, 80),
            serviceFesDesc: sanitizeString(l.serviceFesDesc, 240),
            serviceDesignDesc: sanitizeString(l.serviceDesignDesc, 240),
            serviceShootDesc: sanitizeString(l.serviceShootDesc, 240),
            serviceKyYeuDesc: sanitizeString(l.serviceKyYeuDesc, 240),
            ctaTitle: sanitizeString(l.ctaTitle, 140),
            ctaSubtitle: sanitizeString(l.ctaSubtitle, 300)
        };
    }

    if (content.calendar && typeof content.calendar === 'object') {
        const c = content.calendar;
        out.calendar = {
            title: sanitizeString(c.title, 100),
            subtitle: sanitizeString(c.subtitle, 260),
            slotPopupMessage: sanitizeString(c.slotPopupMessage, 400),
            defaultFullSlotMessage: sanitizeString(c.defaultFullSlotMessage, 500),
            gamesTitle: sanitizeString(c.gamesTitle, 100)
        };
    }

    if (content.pricing && typeof content.pricing === 'object') {
        const p = content.pricing;
        out.pricing = {
            title: sanitizeString(p.title, 100),
            subtitle: sanitizeString(p.subtitle, 200),
            packages: sanitizePackages(p.packages)
        };
    }

    if (content.contact && typeof content.contact === 'object') {
        const ct = content.contact;
        out.contact = {
            title: sanitizeString(ct.title, 100),
            infoTitle: sanitizeString(ct.infoTitle, 80),
            email: sanitizeString(ct.email, 120),
            phone: sanitizeString(ct.phone, 40),
            location: sanitizeString(ct.location, 120),
            socialTitle: sanitizeString(ct.socialTitle, 80),
            socialSubtitle: sanitizeString(ct.socialSubtitle, 220),
            facebookUrl: sanitizeUrl(ct.facebookUrl, 'https://www.facebook.com/jackjack00900/'),
            tiktokUrl: sanitizeUrl(ct.tiktokUrl, 'https://www.tiktok.com/@jackjackocschos')
        };
    }

    if (content.footer && typeof content.footer === 'object') {
        out.footer = {
            copyright: sanitizeString(content.footer.copyright, 160)
        };
    }

    if (content.rules && typeof content.rules === 'object') {
        const rawItems = Array.isArray(content.rules.items) ? content.rules.items : [];
        out.rules = {
            title: sanitizeString(content.rules.title, 120),
            subtitle: sanitizeString(content.rules.subtitle, 300),
            items: rawItems.slice(0, 20).map((item, idx) => ({
                id: sanitizeString(item?.id, 60) || `rule-${idx + 1}`,
                title: sanitizeString(item?.title, 200) || 'Quy định',
                description: sanitizeString(item?.description, 2000)
            })).filter((item) => item.title || item.description)
        };
    }

    if (content.faq && typeof content.faq === 'object') {
        const rawItems = Array.isArray(content.faq.items) ? content.faq.items : [];
        out.faq = {
            title: sanitizeString(content.faq.title, 120),
            subtitle: sanitizeString(content.faq.subtitle, 300),
            items: rawItems.slice(0, 20).map((item, idx) => ({
                id: sanitizeString(item?.id, 60) || `faq-${idx + 1}`,
                question: sanitizeString(item?.question, 300) || 'Câu hỏi',
                answer: sanitizeString(item?.answer, 2000)
            })).filter((item) => item.question || item.answer)
        };
    }

    return out;
};

// Get public site settings
router.get('/', async (req, res) => {
    try {
        let setting = await Setting.findOne({ key: 'site' });
        if (!setting) {
            setting = await Setting.create({
                key: 'site',
                designStyle: 'bento',
                themeConfigs: {},
                siteContent: {}
            });
        }
        res.json({
            designStyle: setting.designStyle || 'bento',
            themeConfigs: setting.themeConfigs || {},
            siteContent: setting.siteContent || {}
        });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update site design style, theme configs, and/or shared content (admin only)
router.put('/', requireAuth, async (req, res) => {
    try {
        const { designStyle, themeConfigs, siteContent } = req.body;
        const updateFields = {};

        if (designStyle !== undefined) {
            if (typeof designStyle !== 'string' || !ALLOWED_STYLES.has(designStyle)) {
                return res.status(400).json({ message: 'Invalid designStyle. Must be "bento" or "editorial".' });
            }
            updateFields.designStyle = designStyle;
        }

        if (themeConfigs !== undefined) {
            const { cleaned, error } = validateThemeConfigs(themeConfigs);
            if (error) {
                return res.status(400).json({ message: error });
            }
            updateFields.themeConfigs = cleaned;
        }

        if (siteContent !== undefined) {
            const sanitized = sanitizeSiteContent(siteContent);
            if (!sanitized) {
                return res.status(400).json({ message: 'Invalid siteContent payload' });
            }
            updateFields.siteContent = sanitized;
        }

        if (Object.keys(updateFields).length === 0) {
            return res.status(400).json({ message: 'No valid fields provided to update' });
        }

        const setting = await Setting.findOneAndUpdate(
            { key: 'site' },
            { $set: { key: 'site', ...updateFields } },
            { upsert: true, new: true, runValidators: true }
        );

        res.json({
            designStyle: setting.designStyle,
            themeConfigs: setting.themeConfigs || {},
            siteContent: setting.siteContent || {}
        });
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
