import { useState, useEffect } from 'react';
import { useStyle } from '../../context/StyleContext';
import {
    THEME_REGISTRY,
    FONT_OPTIONS,
    getFontCssFamily,
    getMergedThemeConfig,
    getThemeDefinition,
    getContrastTextForHex
} from '../../config/themeRegistry';
import './ThemeManager.css';

const ThemeManager = ({ onNotifySuccess, onNotifyError }) => {
    const {
        style: activeStyle,
        themeConfigs,
        updatingStyle,
        updateSiteStyle,
        updateThemeConfig,
        resetThemeConfig
    } = useStyle();

    const [editingThemeId, setEditingThemeId] = useState(null);
    const [draftConfig, setDraftConfig] = useState({});
    const [hexInputs, setHexInputs] = useState({});
    const [previewMode, setPreviewMode] = useState('dark');

    useEffect(() => {
        if (!editingThemeId) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') setEditingThemeId(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [editingThemeId]);

    const openCustomize = (themeId) => {
        const merged = getMergedThemeConfig(themeId, themeConfigs);
        setDraftConfig(merged);
        setHexInputs({});
        setEditingThemeId(themeId);
    };

    const handleHexTextChange = (key, rawVal) => {
        const val = rawVal.startsWith('#') ? rawVal : `#${rawVal}`;
        setHexInputs((prev) => ({ ...prev, [key]: val }));
        if (/^#[0-9a-fA-F]{6}$/.test(val)) {
            setDraftConfig((prev) => ({ ...prev, [key]: val.toLowerCase() }));
        }
    };

    const handleHexBlur = (key) => {
        setHexInputs((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
        });
    };

    const handleActivate = async (themeId) => {
        if (themeId === activeStyle || updatingStyle) return;
        try {
            const saved = await updateSiteStyle(themeId);
            const def = getThemeDefinition(saved);
            onNotifySuccess?.(`🎨 Đã kích hoạt theme "${def.name}" cho toàn website.`);
        } catch (err) {
            const msg = err.response?.status === 404
                ? 'Backend chưa nạp route /api/settings — vui lòng restart server backend.'
                : (err.response?.data?.message || 'Không thể đổi theme');
            onNotifyError?.(msg);
        }
    };

    const handleSaveCustom = async (e) => {
        e.preventDefault();
        if (!editingThemeId || updatingStyle) return;
        try {
            await updateThemeConfig(editingThemeId, draftConfig);
            const def = getThemeDefinition(editingThemeId);
            setEditingThemeId(null);
            onNotifySuccess?.(`✨ Đã lưu tùy chỉnh cho theme "${def.name}".`);
        } catch (err) {
            onNotifyError?.(err.response?.data?.message || 'Không thể lưu tùy chỉnh theme');
        }
    };

    const handleResetDefault = async () => {
        if (!editingThemeId || updatingStyle) return;
        const def = getThemeDefinition(editingThemeId);
        if (!window.confirm(`Khôi phục cài đặt mặc định cho theme "${def.name}"?`)) return;
        try {
            await resetThemeConfig(editingThemeId);
            setDraftConfig({ ...def.defaultConfig });
            onNotifySuccess?.(`↺ Đã khôi phục mặc định cho theme "${def.name}".`);
        } catch (err) {
            onNotifyError?.(err.response?.data?.message || 'Không thể khôi phục mặc định');
        }
    };

    const editingDef = editingThemeId ? getThemeDefinition(editingThemeId) : null;
    const previewBg = previewMode === 'dark' ? draftConfig.bgDark : draftConfig.bgLight;
    const previewSurface = previewMode === 'dark' ? draftConfig.surfaceDark : draftConfig.surfaceLight;
    const previewAccent = previewMode === 'dark' ? draftConfig.accentDark : draftConfig.accentLight;
    const previewText = previewMode === 'dark' ? '#f8fafc' : '#111115';
    const previewMuted = previewMode === 'dark' ? '#a1a1aa' : '#52525b';
    const previewRadius = editingThemeId === 'bento' ? `${draftConfig.borderRadius ?? 16}px` : '0px';

    return (
        <section className="admin-section-card theme-manager">
            <div className="admin-section-header">
                <div>
                    <h2>🎨 Themes</h2>
                    <p>Chọn theme đang hiển thị trên website hoặc tùy chỉnh màu sắc, bo góc và font chữ riêng cho từng theme</p>
                </div>
            </div>

            <div className="theme-cards-grid">
                {THEME_REGISTRY.map((themeDef) => {
                    const isActive = activeStyle === themeDef.id;
                    const cfg = getMergedThemeConfig(themeDef.id, themeConfigs);
                    const swatches = [
                        cfg.bgDark,
                        cfg.surfaceDark,
                        cfg.accentDark,
                        cfg.bgLight,
                        cfg.accentLight
                    ].filter(Boolean);

                    return (
                        <div key={themeDef.id} className={`theme-card ${isActive ? 'active' : ''}`}>
                            <div className="theme-card-top">
                                <div className="theme-card-title-row">
                                    <h3>{themeDef.name}</h3>
                                    {isActive && <span className="theme-active-badge">Active</span>}
                                </div>
                                <p className="theme-card-desc">{themeDef.description}</p>
                            </div>

                            <div className="theme-meta-row">
                                <div className="theme-swatches" aria-label="Color swatches">
                                    {swatches.map((color, i) => (
                                        <span
                                            key={i}
                                            className="theme-swatch"
                                            style={{ backgroundColor: color }}
                                            title={color}
                                        />
                                    ))}
                                </div>
                                <span className="theme-fonts-chip">
                                    {cfg.headingFont} / {cfg.bodyFont}
                                </span>
                            </div>

                            <div className="theme-card-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => openCustomize(themeDef.id)}
                                    disabled={updatingStyle}
                                >
                                    Customize
                                </button>
                                {!isActive && (
                                    <button
                                        type="button"
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleActivate(themeDef.id)}
                                        disabled={updatingStyle}
                                    >
                                        Set Active
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Customize Theme Modal */}
            {editingDef && (
                <div
                    className="modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Customize ${editingDef.name}`}
                    onClick={() => setEditingThemeId(null)}
                >
                    <div className="modal-card theme-customize-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>🎨 Customize: {editingDef.name}</h3>
                            <button
                                type="button"
                                className="modal-close"
                                onClick={() => setEditingThemeId(null)}
                                aria-label="Close"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSaveCustom} className="theme-customize-form">
                            <div className="theme-customize-layout">
                                {/* Left: Controls */}
                                <div className="theme-fields-grid">
                                    {editingDef.customizableFields.map((field) => {
                                        if (field.type === 'color') {
                                            const currentColor = draftConfig[field.key] || '#000000';
                                            const displayedHex = hexInputs[field.key] ?? currentColor;
                                            return (
                                                <label key={field.key} className="theme-color-field">
                                                    <span>{field.label}</span>
                                                    <div className="color-picker-wrap">
                                                        <input
                                                            type="color"
                                                            value={currentColor}
                                                            onChange={(e) => {
                                                                const nextHex = e.target.value;
                                                                setDraftConfig((prev) => ({
                                                                    ...prev,
                                                                    [field.key]: nextHex
                                                                }));
                                                                handleHexBlur(field.key);
                                                            }}
                                                        />
                                                        <input
                                                            type="text"
                                                            className="hex-text-input"
                                                            maxLength={7}
                                                            value={displayedHex}
                                                            aria-label={`${field.label} hex`}
                                                            onChange={(e) => handleHexTextChange(field.key, e.target.value)}
                                                            onBlur={() => handleHexBlur(field.key)}
                                                        />
                                                    </div>
                                                </label>
                                            );
                                        }

                                        if (field.type === 'range') {
                                            return (
                                                <label key={field.key} className="theme-range-field">
                                                    <div className="range-label-row">
                                                        <span>{field.label}</span>
                                                        <strong>{draftConfig[field.key] ?? 16}px</strong>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min={field.min}
                                                        max={field.max}
                                                        step={field.step}
                                                        value={draftConfig[field.key] ?? 16}
                                                        onChange={(e) =>
                                                            setDraftConfig((prev) => ({
                                                                ...prev,
                                                                [field.key]: Number(e.target.value)
                                                            }))
                                                        }
                                                    />
                                                </label>
                                            );
                                        }

                                        if (field.type === 'font') {
                                            return (
                                                <label key={field.key} className="theme-font-field">
                                                    <span>{field.label}</span>
                                                    <select
                                                        className="form-input"
                                                        value={draftConfig[field.key] || FONT_OPTIONS[0].id}
                                                        onChange={(e) =>
                                                            setDraftConfig((prev) => ({
                                                                ...prev,
                                                                [field.key]: e.target.value
                                                            }))
                                                        }
                                                    >
                                                        {FONT_OPTIONS.map((font) => (
                                                            <option key={font.id} value={font.id}>
                                                                {font.label} — {font.category}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </label>
                                            );
                                        }

                                        return null;
                                    })}
                                </div>

                                {/* Right: Live Preview */}
                                <div className="theme-preview-column">
                                    <div className="theme-preview-toolbar">
                                        <span>Live Preview</span>
                                        <div className="preview-mode-toggle">
                                            <button
                                                type="button"
                                                className={previewMode === 'dark' ? 'active' : ''}
                                                onClick={() => setPreviewMode('dark')}
                                            >
                                                Dark
                                            </button>
                                            <button
                                                type="button"
                                                className={previewMode === 'light' ? 'active' : ''}
                                                onClick={() => setPreviewMode('light')}
                                            >
                                                Light
                                            </button>
                                        </div>
                                    </div>

                                    <div
                                        className="theme-live-preview-box"
                                        style={{
                                            backgroundColor: previewBg,
                                            color: previewText,
                                            borderRadius: previewRadius,
                                            fontFamily: getFontCssFamily(draftConfig.bodyFont)
                                        }}
                                    >
                                        <div
                                            className="preview-surface-card"
                                            style={{
                                                backgroundColor: previewSurface,
                                                borderRadius: previewRadius,
                                                borderColor: previewMode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'
                                            }}
                                        >
                                            <span
                                                className="preview-badge"
                                                style={{
                                                    backgroundColor: `${previewAccent}24`,
                                                    color: previewAccent
                                                }}
                                            >
                                                Hà Nội • Studio
                                            </span>
                                            <h4
                                                style={{
                                                    fontFamily: getFontCssFamily(draftConfig.headingFont),
                                                    color: previewText
                                                }}
                                            >
                                                Jack Jack Photography
                                            </h4>
                                            <p style={{ color: previewMuted }}>
                                                Chuyên chụp fes &amp; cosplay, ảnh nét căng trả đúng hẹn. Tiếng Việt có dấu: Ă Â Đ Ê Ô Ơ Ư.
                                            </p>
                                            <div className="preview-actions">
                                                <span
                                                    className="preview-btn"
                                                    style={{
                                                        backgroundColor: previewAccent,
                                                        color: getContrastTextForHex(previewAccent),
                                                        borderRadius: editingThemeId === 'bento' ? '10px' : '0px'
                                                    }}
                                                >
                                                    Book lịch ngay
                                                </span>
                                                {editingThemeId === 'bento' && (
                                                    <span
                                                        className="preview-slot-chip"
                                                        style={{
                                                            color:
                                                                previewMode === 'dark'
                                                                    ? draftConfig.availableColorDark
                                                                    : draftConfig.availableColorLight
                                                        }}
                                                    >
                                                        ● 10:00 AM • Available
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-actions theme-modal-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    onClick={handleResetDefault}
                                    disabled={updatingStyle}
                                >
                                    Reset mặc định
                                </button>
                                <div className="modal-actions-right">
                                    <button
                                        type="button"
                                        className="btn btn-secondary btn-sm"
                                        onClick={() => setEditingThemeId(null)}
                                    >
                                        Hủy
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-sm"
                                        disabled={updatingStyle}
                                    >
                                        {updatingStyle ? 'Đang lưu...' : 'Lưu tùy chỉnh'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
};

export default ThemeManager;
