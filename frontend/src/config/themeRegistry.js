export const FONT_OPTIONS = [
    {
        id: 'Plus Jakarta Sans',
        label: 'Plus Jakarta Sans',
        category: 'Geometric Sans (Hiện đại)',
        cssFamily: "'Plus Jakarta Sans', 'Inter', sans-serif"
    },
    {
        id: 'Inter',
        label: 'Inter',
        category: 'Clean Sans (Tối giản)',
        cssFamily: "'Inter', sans-serif"
    },
    {
        id: 'Be Vietnam Pro',
        label: 'Be Vietnam Pro',
        category: 'Vietnamese UI Sans (Sắc nét)',
        cssFamily: "'Be Vietnam Pro', 'Inter', sans-serif"
    },
    {
        id: 'Space Grotesk',
        label: 'Space Grotesk',
        category: 'Tech / Brutal Sans (Cá tính)',
        cssFamily: "'Space Grotesk', 'Inter', sans-serif"
    },
    {
        id: 'Playfair Display',
        label: 'Playfair Display',
        category: 'Editorial Serif (Nghệ thuật)',
        cssFamily: "'Playfair Display', serif"
    },
    {
        id: 'Cormorant Garamond',
        label: 'Cormorant Garamond',
        category: 'Luxury Serif (Tạp chí)',
        cssFamily: "'Cormorant Garamond', serif"
    },
    {
        id: 'Lora',
        label: 'Lora',
        category: 'Warm Serif (Mềm mại)',
        cssFamily: "'Lora', serif"
    },
    {
        id: 'JetBrains Mono',
        label: 'JetBrains Mono',
        category: 'Monospace (Studio/Tech)',
        cssFamily: "'JetBrains Mono', monospace"
    }
];

export const getFontCssFamily = (fontId, fallback = "'Inter', sans-serif") => {
    const found = FONT_OPTIONS.find((f) => f.id === fontId);
    return found ? found.cssFamily : fallback;
};

export const THEME_REGISTRY = [
    {
        id: 'bento',
        name: 'Sleek Bento Studio',
        description: 'Phong cách Bento hiện đại lấy cảm hứng từ Apple/Linear với card phân tầng, bo góc đồng bộ và điểm nhấn ấm.',
        previewSwatches: ['#0a0a0c', '#141418', '#f59e0b', '#10b981'],
        defaultConfig: {
            accentDark: '#f59e0b',
            accentLight: '#d97706',
            bgDark: '#0a0a0c',
            surfaceDark: '#141418',
            bgLight: '#f4f4f6',
            surfaceLight: '#ffffff',
            availableColorDark: '#10b981',
            availableColorLight: '#059669',
            headingFont: 'Plus Jakarta Sans',
            bodyFont: 'Plus Jakarta Sans',
            borderRadius: 16
        },
        customizableFields: [
            { key: 'accentDark', label: 'Màu nhấn (Dark Mode)', type: 'color' },
            { key: 'accentLight', label: 'Màu nhấn (Light Mode)', type: 'color' },
            { key: 'bgDark', label: 'Màu nền chính (Dark)', type: 'color' },
            { key: 'surfaceDark', label: 'Màu nền Card (Dark)', type: 'color' },
            { key: 'bgLight', label: 'Màu nền chính (Light)', type: 'color' },
            { key: 'surfaceLight', label: 'Màu nền Card (Light)', type: 'color' },
            { key: 'availableColorDark', label: 'Màu Slot trống (Dark)', type: 'color' },
            { key: 'availableColorLight', label: 'Màu Slot trống (Light)', type: 'color' },
            { key: 'borderRadius', label: 'Độ bo góc Bento (px)', type: 'range', min: 0, max: 28, step: 2 },
            { key: 'headingFont', label: 'Font Tiêu đề', type: 'font' },
            { key: 'bodyFont', label: 'Font Nội dung', type: 'font' }
        ]
    },
    {
        id: 'editorial',
        name: 'Classic Editorial',
        description: 'Phong cách tạp chí đơn sắc (Monochrome) góc vuông sắc cạnh, viền mảnh và tiêu đề Serif cổ điển.',
        previewSwatches: ['#1f1f1f', '#262626', '#ffffff', '#a3b1ff'],
        defaultConfig: {
            accentDark: '#a3b1ff',
            accentLight: '#4353c9',
            bgDark: '#262626',
            surfaceDark: '#1f1f1f',
            bgLight: '#fafafa',
            surfaceLight: '#ffffff',
            headingFont: 'Playfair Display',
            bodyFont: 'Inter'
        },
        customizableFields: [
            { key: 'accentDark', label: 'Màu nhấn (Dark Mode)', type: 'color' },
            { key: 'accentLight', label: 'Màu nhấn (Light Mode)', type: 'color' },
            { key: 'bgDark', label: 'Màu nền phụ (Dark)', type: 'color' },
            { key: 'surfaceDark', label: 'Màu nền chính (Dark)', type: 'color' },
            { key: 'bgLight', label: 'Màu nền phụ (Light)', type: 'color' },
            { key: 'surfaceLight', label: 'Màu nền chính (Light)', type: 'color' },
            { key: 'headingFont', label: 'Font Tiêu đề', type: 'font' },
            { key: 'bodyFont', label: 'Font Nội dung', type: 'font' }
        ]
    }
];

export const getThemeDefinition = (themeId) =>
    THEME_REGISTRY.find((t) => t.id === themeId) || THEME_REGISTRY[0];

export const getMergedThemeConfig = (themeId, themeConfigs = {}) => {
    const def = getThemeDefinition(themeId);
    const custom = themeConfigs?.[def.id] || {};
    return { ...def.defaultConfig, ...custom };
};

const MANAGED_CSS_VARS = [
    '--theme-heading-font',
    '--theme-body-font',
    '--bento-accent',
    '--bento-accent-hover',
    '--bento-accent-soft',
    '--bento-accent-text',
    '--bento-bg',
    '--bento-surface',
    '--bento-surface-elevated',
    '--bento-emerald',
    '--bento-emerald-soft',
    '--radius-bento',
    '--color-primary',
    '--color-primary-hover',
    '--color-success',
    '--color-success-light',
    '--color-bg-primary',
    '--color-bg-secondary',
    '--bg-primary',
    '--bg-secondary',
    '--accent-color'
];

const hexToRgba = (hex, alpha) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return undefined;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const adjustHexLuminance = (hex, delta) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
    const clamp = (n) => Math.max(0, Math.min(255, n));
    const r = clamp(parseInt(hex.slice(1, 3), 16) + delta);
    const g = clamp(parseInt(hex.slice(3, 5), 16) + delta);
    const b = clamp(parseInt(hex.slice(5, 7), 16) + delta);
    return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
};

export const getContrastTextForHex = (hex) => {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return '#ffffff';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.58 ? '#0a0a0c' : '#ffffff';
};

export const applyThemeCssVariables = (styleId, themeConfigs, colorMode) => {
    const root = document.documentElement;
    MANAGED_CSS_VARS.forEach((v) => root.style.removeProperty(v));

    const cfg = getMergedThemeConfig(styleId, themeConfigs);
    const isDark = colorMode === 'dark';

    root.style.setProperty('--theme-heading-font', getFontCssFamily(cfg.headingFont));
    root.style.setProperty('--theme-body-font', getFontCssFamily(cfg.bodyFont));

    const accent = isDark ? cfg.accentDark : cfg.accentLight;
    const bg = isDark ? cfg.bgDark : cfg.bgLight;
    const surface = isDark ? cfg.surfaceDark : cfg.surfaceLight;

    if (styleId === 'bento') {
        const emerald = isDark ? cfg.availableColorDark : cfg.availableColorLight;
        const elevated = adjustHexLuminance(surface, isDark ? 10 : -14);
        root.style.setProperty('--bento-accent', accent);
        root.style.setProperty('--bento-accent-hover', accent);
        root.style.setProperty('--bento-accent-soft', hexToRgba(accent, isDark ? 0.15 : 0.12));
        root.style.setProperty('--bento-accent-text', getContrastTextForHex(accent));
        root.style.setProperty('--bento-bg', bg);
        root.style.setProperty('--bento-surface', surface);
        root.style.setProperty('--bento-surface-elevated', elevated);
        root.style.setProperty('--bento-emerald', emerald);
        root.style.setProperty('--bento-emerald-soft', hexToRgba(emerald, isDark ? 0.15 : 0.12));
        root.style.setProperty('--radius-bento', `${cfg.borderRadius ?? 16}px`);

        root.style.setProperty('--color-primary', accent);
        root.style.setProperty('--color-primary-hover', accent);
        root.style.setProperty('--color-success', emerald);
        root.style.setProperty('--color-success-light', hexToRgba(emerald, isDark ? 0.15 : 0.12));
        root.style.setProperty('--color-bg-primary', surface);
        root.style.setProperty('--color-bg-secondary', bg);
        root.style.setProperty('--bg-primary', bg);
        root.style.setProperty('--bg-secondary', surface);
        root.style.setProperty('--accent-color', accent);
    } else {
        root.style.setProperty('--accent-color', accent);
        root.style.setProperty('--color-bg-primary', surface);
        root.style.setProperty('--color-bg-secondary', bg);
        root.style.setProperty('--bg-primary', surface);
        root.style.setProperty('--bg-secondary', bg);
    }
};
