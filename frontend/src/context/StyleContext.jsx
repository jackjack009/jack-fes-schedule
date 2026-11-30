import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { settingsAPI } from '../services/api';
import { useTheme } from './ThemeContext';
import { applyThemeCssVariables, getThemeDefinition } from '../config/themeRegistry';
import { mergeSiteContent } from '../config/defaultContent';

const StyleContext = createContext();

export const useStyle = () => {
    const context = useContext(StyleContext);
    if (!context) {
        throw new Error('useStyle must be used within StyleProvider');
    }
    return context;
};

const VALID_STYLES = new Set(['bento', 'editorial']);

const readCachedJson = (key, fallback) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
};

export const StyleProvider = ({ children }) => {
    const { theme: colorMode } = useTheme();

    const [style, setStyle] = useState(() => {
        const saved = localStorage.getItem('designStyle');
        return VALID_STYLES.has(saved) ? saved : 'bento';
    });

    const [themeConfigs, setThemeConfigs] = useState(() => readCachedJson('themeConfigs', {}));
    const [rawSiteContent, setRawSiteContent] = useState(() => readCachedJson('siteContent', {}));
    const [updatingStyle, setUpdatingStyle] = useState(false);

    const siteContent = useMemo(() => mergeSiteContent(rawSiteContent), [rawSiteContent]);

    useEffect(() => {
        document.documentElement.setAttribute('data-style', style);
        localStorage.setItem('designStyle', style);
    }, [style]);

    useEffect(() => {
        try {
            localStorage.setItem('themeConfigs', JSON.stringify(themeConfigs));
        } catch {
            // ignore storage errors
        }
    }, [themeConfigs]);

    useEffect(() => {
        try {
            localStorage.setItem('siteContent', JSON.stringify(rawSiteContent));
        } catch {
            // ignore storage errors
        }
    }, [rawSiteContent]);

    useEffect(() => {
        applyThemeCssVariables(style, themeConfigs, colorMode);
    }, [style, themeConfigs, colorMode]);

    useEffect(() => {
        let active = true;
        const syncSettings = async () => {
            try {
                const res = await settingsAPI.get();
                if (!active) return;
                const { designStyle, themeConfigs: remoteConfigs, siteContent: remoteContent } = res.data || {};
                if (VALID_STYLES.has(designStyle)) {
                    setStyle(designStyle);
                }
                if (remoteConfigs && typeof remoteConfigs === 'object') {
                    setThemeConfigs(remoteConfigs);
                }
                if (remoteContent && typeof remoteContent === 'object') {
                    setRawSiteContent(remoteContent);
                }
            } catch (err) {
                console.warn('Could not sync settings from server:', err.message);
            }
        };
        syncSettings();
        return () => {
            active = false;
        };
    }, []);

    const updateSiteStyle = useCallback(async (nextStyle) => {
        if (!VALID_STYLES.has(nextStyle)) return;
        setUpdatingStyle(true);
        try {
            const res = await settingsAPI.update({ designStyle: nextStyle });
            const confirmed = res.data?.designStyle || nextStyle;
            setStyle(confirmed);
            return confirmed;
        } finally {
            setUpdatingStyle(false);
        }
    }, []);

    const updateThemeConfig = useCallback(async (themeId, configForTheme) => {
        if (!VALID_STYLES.has(themeId)) return;
        setUpdatingStyle(true);
        try {
            const nextConfigs = { ...themeConfigs, [themeId]: configForTheme };
            const res = await settingsAPI.update({ themeConfigs: nextConfigs });
            setThemeConfigs(res.data?.themeConfigs || nextConfigs);
            return res.data?.themeConfigs;
        } finally {
            setUpdatingStyle(false);
        }
    }, [themeConfigs]);

    const resetThemeConfig = useCallback(async (themeId) => {
        const def = getThemeDefinition(themeId);
        return updateThemeConfig(def.id, { ...def.defaultConfig });
    }, [updateThemeConfig]);

    const updateSiteContent = useCallback(async (nextContent) => {
        setUpdatingStyle(true);
        try {
            const res = await settingsAPI.update({ siteContent: nextContent });
            const saved = res.data?.siteContent || nextContent;
            setRawSiteContent(saved);
            return saved;
        } finally {
            setUpdatingStyle(false);
        }
    }, []);

    return (
        <StyleContext.Provider
            value={{
                style,
                setStyle,
                themeConfigs,
                siteContent,
                updatingStyle,
                updateSiteStyle,
                updateThemeConfig,
                resetThemeConfig,
                updateSiteContent
            }}
        >
            {children}
        </StyleContext.Provider>
    );
};
