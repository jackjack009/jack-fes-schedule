import { useState, useEffect } from 'react';
import { useStyle } from '../../context/StyleContext';
import { DEFAULT_SITE_CONTENT, PACKAGE_ICON_OPTIONS } from '../../config/defaultContent';
import SortableList from '../SortableList';
import './ContentManager.css';

const TABS = [
    { id: 'landing', label: 'Landing Page' },
    { id: 'calendar', label: 'Lịch & Slot' },
    { id: 'pricing', label: 'Bảng Giá & Gói chụp' },
    { id: 'rulesFaq', label: 'Rules & FAQ' },
    { id: 'contact', label: 'Liên hệ & Footer' }
];

const ContentManager = ({ onNotifySuccess, onNotifyError }) => {
    const { siteContent, updatingStyle, updateSiteContent } = useStyle();
    const [activeTab, setActiveTab] = useState('landing');
    const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(siteContent)));
    const [isDirty, setIsDirty] = useState(false);
    const [expandedItemIds, setExpandedItemIds] = useState({});

    useEffect(() => {
        if (!isDirty) {
            setDraft(JSON.parse(JSON.stringify(siteContent)));
        }
    }, [siteContent, isDirty]);

    useEffect(() => {
        if (!isDirty) return;
        const handleBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isDirty]);

    const updateField = (section, key, value) => {
        setIsDirty(true);
        setDraft((prev) => ({
            ...prev,
            [section]: {
                ...prev[section],
                [key]: value
            }
        }));
    };

    const updatePackageField = (index, key, value) => {
        setIsDirty(true);
        setDraft((prev) => {
            const nextPackages = [...(prev.pricing?.packages || [])];
            nextPackages[index] = {
                ...nextPackages[index],
                [key]: value
            };
            return {
                ...prev,
                pricing: {
                    ...prev.pricing,
                    packages: nextPackages
                }
            };
        });
    };

    const handleAddPackage = () => {
        setIsDirty(true);
        setDraft((prev) => ({
            ...prev,
            pricing: {
                ...prev.pricing,
                packages: [
                    ...(prev.pricing?.packages || []),
                    {
                        id: `pkg-${Date.now()}`,
                        name: 'Gói mới',
                        badge: '',
                        featured: false,
                        icon: 'camera',
                        price: 'Liên hệ',
                        per: '',
                        features: ['📸 Quyền lợi 1', '✨ Quyền lợi 2'],
                        ctaLabel: 'Book ngay',
                        ctaUrl: '/calendar'
                    }
                ]
            }
        }));
    };

    const handleRemovePackage = (index) => {
        const pkgName = draft.pricing?.packages?.[index]?.name || 'gói này';
        if (!window.confirm(`Bạn có chắc muốn xóa gói "${pkgName}" không?`)) return;
        setIsDirty(true);
        setDraft((prev) => ({
            ...prev,
            pricing: {
                ...prev.pricing,
                packages: (prev.pricing?.packages || []).filter((_, i) => i !== index)
            }
        }));
    };

    const updateSectionListItem = (section, index, key, value) => {
        setIsDirty(true);
        setDraft((prev) => {
            const nextItems = [...(prev[section]?.items || [])];
            nextItems[index] = { ...nextItems[index], [key]: value };
            return {
                ...prev,
                [section]: { ...prev[section], items: nextItems }
            };
        });
    };

    const addSectionListItem = (section, template) => {
        const newId = `${section}-${Date.now()}`;
        setIsDirty(true);
        setDraft((prev) => ({
            ...prev,
            [section]: {
                ...prev[section],
                items: [
                    ...(prev[section]?.items || []),
                    { id: newId, ...template }
                ]
            }
        }));
        setExpandedItemIds((prev) => ({ ...prev, [newId]: true }));
    };

    const toggleSortableItem = (itemId) => {
        setExpandedItemIds((prev) => ({
            ...prev,
            [itemId]: !prev[itemId]
        }));
    };

    const setAllSectionExpanded = (section, expanded) => {
        const items = draft[section]?.items || [];
        setExpandedItemIds((prev) => {
            const next = { ...prev };
            items.forEach((item, idx) => {
                next[item.id || `${section}-${idx}`] = expanded;
            });
            return next;
        });
    };

    const removeSectionListItem = (section, index, label) => {
        if (!window.confirm(`Bạn có chắc muốn xóa ${label} này không?`)) return;
        setIsDirty(true);
        setDraft((prev) => ({
            ...prev,
            [section]: {
                ...prev[section],
                items: (prev[section]?.items || []).filter((_, i) => i !== index)
            }
        }));
    };

    const handleReorderPackages = (reorderedPackages) => {
        setIsDirty(true);
        setDraft((prev) => ({
            ...prev,
            pricing: {
                ...prev.pricing,
                packages: reorderedPackages
            }
        }));
    };

    const handleReorderSection = (section, reorderedItems) => {
        setIsDirty(true);
        setDraft((prev) => ({
            ...prev,
            [section]: {
                ...prev[section],
                items: reorderedItems
            }
        }));
    };

    const renderSortableSection = ({ section, labelPrefix, primaryField, primaryLabel, secondaryField, secondaryLabel }) => {
        const items = draft[section]?.items || [];
        return (
            <SortableList
                items={items}
                getId={(item, idx) => item.id || `${section}-${idx}`}
                onReorder={(reordered) => handleReorderSection(section, reordered)}
                className="sortable-editor-list"
                renderItem={(item, idx, { setNodeRef, style, isDragging, dragHandleProps }) => {
                    const itemId = item.id || `${section}-${idx}`;
                    const isExpanded = Boolean(expandedItemIds[itemId]);
                    const previewText = (item[primaryField] || '').trim() || '(Chưa có tiêu đề)';

                    return (
                        <div
                            ref={setNodeRef}
                            style={style}
                            className={`package-editor-card sortable-item-card ${isExpanded ? 'expanded' : 'collapsed'} ${isDragging ? 'dragging' : ''}`}
                        >
                            <div className="package-editor-top sortable-card-top">
                                <div className="sortable-card-heading">
                                    <span
                                        {...dragHandleProps}
                                        className="cms-drag-handle"
                                        title="Kéo để sắp xếp thứ tự"
                                    >
                                        ⋮⋮
                                    </span>
                                    <button
                                        type="button"
                                        className="sortable-collapse-toggle"
                                        onClick={() => toggleSortableItem(itemId)}
                                        aria-expanded={isExpanded}
                                    >
                                        <strong className="sortable-item-index">{labelPrefix} #{idx + 1}</strong>
                                        <span className="sortable-card-preview">{previewText}</span>
                                    </button>
                                </div>
                                <div className="sortable-card-actions">
                                    <button
                                        type="button"
                                        className="sortable-chevron-btn"
                                        onClick={() => toggleSortableItem(itemId)}
                                        aria-expanded={isExpanded}
                                        aria-label={isExpanded ? `Thu gọn ${labelPrefix} #${idx + 1}` : `Mở rộng ${labelPrefix} #${idx + 1}`}
                                        title={isExpanded ? 'Thu gọn' : 'Mở rộng'}
                                    >
                                        {isExpanded ? '▾' : '▸'}
                                    </button>
                                    <button
                                        type="button"
                                        className="pkg-delete-btn"
                                        onClick={() => removeSectionListItem(section, idx, `${labelPrefix} #${idx + 1}`)}
                                    >
                                        🗑️ Xóa
                                    </button>
                                </div>
                            </div>
                            {isExpanded && (
                                <div className="sortable-card-fields">
                                    <label className="content-field">
                                        <span>{primaryLabel}</span>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={item[primaryField] || ''}
                                            onChange={(e) => updateSectionListItem(section, idx, primaryField, e.target.value)}
                                        />
                                    </label>
                                    <label className="content-field">
                                        <span>{secondaryLabel}</span>
                                        <textarea
                                            className="form-input"
                                            rows={3}
                                            value={item[secondaryField] || ''}
                                            onChange={(e) => updateSectionListItem(section, idx, secondaryField, e.target.value)}
                                        />
                                    </label>
                                </div>
                            )}
                        </div>
                    );
                }}
            />
        );
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (updatingStyle) return;
        try {
            await updateSiteContent(draft);
            setIsDirty(false);
            onNotifySuccess?.('📝 Đã lưu nội dung website thành công!');
        } catch (err) {
            const msg = err.response?.status === 404
                ? 'Backend chưa nạp route /api/settings — vui lòng restart server backend.'
                : (err.response?.data?.message || 'Không thể lưu nội dung website');
            onNotifyError?.(msg);
        }
    };

    const handleResetDefaults = () => {
        if (!window.confirm('Khôi phục toàn bộ nội dung chữ & gói giá về mặc định ban đầu?')) return;
        setDraft(JSON.parse(JSON.stringify(DEFAULT_SITE_CONTENT)));
        setIsDirty(true);
    };

    return (
        <section className="admin-section-card content-manager">
            <form onSubmit={handleSave}>
                <div className="admin-section-header">
                    <div>
                        <h2>📝 Website Content</h2>
                        <p>Chỉnh sửa nội dung dùng chung cho tất cả các theme (và thêm/xóa gói giá)</p>
                    </div>
                    <div className="content-header-actions">
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={handleResetDefaults}
                            disabled={updatingStyle}
                        >
                            Khôi phục mặc định
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary btn-sm"
                            disabled={updatingStyle}
                        >
                            {updatingStyle ? 'Đang lưu...' : (isDirty ? 'Lưu thay đổi *' : 'Lưu Content')}
                        </button>
                    </div>
                </div>

                <div className="content-tabs" role="tablist">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            className={`content-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Tab 1: Landing */}
                {activeTab === 'landing' && (
                    <div className="content-fields-grid">
                        <div className="content-group-title">Hero Section</div>
                        <label className="content-field">
                            <span>Badge nhỏ (Bento Hero)</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.heroBadge}
                                onChange={(e) => updateField('landing', 'heroBadge', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Subtitle nhỏ (Editorial Hero)</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.editorialSubtitle}
                                onChange={(e) => updateField('landing', 'editorialSubtitle', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Tiêu đề Bento dòng 1</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.heroTitleLine1}
                                onChange={(e) => updateField('landing', 'heroTitleLine1', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Tiêu đề Bento dòng 2 (màu nhấn)</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.heroTitleLine2}
                                onChange={(e) => updateField('landing', 'heroTitleLine2', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Tiêu đề Editorial dòng 1</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.editorialTitle1}
                                onChange={(e) => updateField('landing', 'editorialTitle1', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Tiêu đề Editorial dòng 2 (nghiêng)</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.editorialTitle2}
                                onChange={(e) => updateField('landing', 'editorialTitle2', e.target.value)}
                            />
                        </label>
                        <label className="content-field full-span">
                            <span>Mô tả dưới Hero</span>
                            <textarea
                                className="form-input"
                                rows={2}
                                value={draft.landing.heroDescription}
                                onChange={(e) => updateField('landing', 'heroDescription', e.target.value)}
                            />
                        </label>

                        <div className="content-group-title">About Me &amp; Thống kê</div>
                        <label className="content-field full-span">
                            <span>Lời chào About Me</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.aboutGreeting}
                                onChange={(e) => updateField('landing', 'aboutGreeting', e.target.value)}
                            />
                        </label>
                        <label className="content-field full-span">
                            <span>Giới thiệu đoạn 1</span>
                            <textarea
                                className="form-input"
                                rows={3}
                                value={draft.landing.aboutBio1}
                                onChange={(e) => updateField('landing', 'aboutBio1', e.target.value)}
                            />
                        </label>
                        <label className="content-field full-span">
                            <span>Giới thiệu đoạn 2</span>
                            <textarea
                                className="form-input"
                                rows={2}
                                value={draft.landing.aboutBio2}
                                onChange={(e) => updateField('landing', 'aboutBio2', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Số liệu 1</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.stat1Num}
                                onChange={(e) => updateField('landing', 'stat1Num', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Nhãn số liệu 1</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.stat1Label}
                                onChange={(e) => updateField('landing', 'stat1Label', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Số liệu 2</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.stat2Num}
                                onChange={(e) => updateField('landing', 'stat2Num', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Nhãn số liệu 2</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.stat2Label}
                                onChange={(e) => updateField('landing', 'stat2Label', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Số liệu 3</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.stat3Num}
                                onChange={(e) => updateField('landing', 'stat3Num', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Nhãn số liệu 3</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.stat3Label}
                                onChange={(e) => updateField('landing', 'stat3Label', e.target.value)}
                            />
                        </label>

                        <div className="content-group-title">Dịch vụ &amp; CTA cuối trang</div>
                        <label className="content-field full-span">
                            <span>Tiêu đề khối Dịch vụ</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.servicesTitle}
                                onChange={(e) => updateField('landing', 'servicesTitle', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Mô tả Chụp fes</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.serviceFesDesc}
                                onChange={(e) => updateField('landing', 'serviceFesDesc', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Mô tả Design poster</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.serviceDesignDesc}
                                onChange={(e) => updateField('landing', 'serviceDesignDesc', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Mô tả Shoot ngoài</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.serviceShootDesc}
                                onChange={(e) => updateField('landing', 'serviceShootDesc', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Mô tả Kỷ yếu</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.serviceKyYeuDesc}
                                onChange={(e) => updateField('landing', 'serviceKyYeuDesc', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Tiêu đề CTA cuối trang</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.ctaTitle}
                                onChange={(e) => updateField('landing', 'ctaTitle', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Mô tả CTA cuối trang</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.landing.ctaSubtitle}
                                onChange={(e) => updateField('landing', 'ctaSubtitle', e.target.value)}
                            />
                        </label>
                    </div>
                )}

                {/* Tab 2: Calendar & Slot */}
                {activeTab === 'calendar' && (
                    <div className="content-fields-grid">
                        <label className="content-field">
                            <span>Tiêu đề trang Lịch</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.calendar.title}
                                onChange={(e) => updateField('calendar', 'title', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Tiêu đề khu vực Mini-Game</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.calendar.gamesTitle}
                                onChange={(e) => updateField('calendar', 'gamesTitle', e.target.value)}
                            />
                        </label>
                        <label className="content-field full-span">
                            <span>Mô tả trang Lịch</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.calendar.subtitle}
                                onChange={(e) => updateField('calendar', 'subtitle', e.target.value)}
                            />
                        </label>
                        <label className="content-field full-span">
                            <span>Lời nhắn Popup khi click Slot còn trống</span>
                            <textarea
                                className="form-input"
                                rows={2}
                                value={draft.calendar.slotPopupMessage}
                                onChange={(e) => updateField('calendar', 'slotPopupMessage', e.target.value)}
                            />
                        </label>
                        <label className="content-field full-span">
                            <span>Thông báo Full Slot mặc định (khi không nhập message riêng)</span>
                            <textarea
                                className="form-input"
                                rows={2}
                                value={draft.calendar.defaultFullSlotMessage}
                                onChange={(e) => updateField('calendar', 'defaultFullSlotMessage', e.target.value)}
                            />
                        </label>
                    </div>
                )}

                {/* Tab 3: Pricing & Packages */}
                {activeTab === 'pricing' && (
                    <div className="pricing-editor">
                        <div className="content-fields-grid">
                            <label className="content-field">
                                <span>Tiêu đề Bảng Giá</span>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={draft.pricing.title}
                                    onChange={(e) => updateField('pricing', 'title', e.target.value)}
                                />
                            </label>
                            <label className="content-field">
                                <span>Ghi chú dưới tiêu đề</span>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={draft.pricing.subtitle}
                                    onChange={(e) => updateField('pricing', 'subtitle', e.target.value)}
                                />
                            </label>
                        </div>

                        <div className="packages-toolbar">
                            <div>
                                <h3>Danh sách gói ({draft.pricing.packages.length})</h3>
                                <small className="sortable-hint">Kéo biểu tượng ⋮⋮ để sắp xếp thứ tự hiển thị trên bảng giá</small>
                            </div>
                            <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={handleAddPackage}
                                disabled={draft.pricing.packages.length >= 12}
                            >
                                + Thêm gói mới
                            </button>
                        </div>

                        <SortableList
                            items={draft.pricing.packages}
                            getId={(pkg, idx) => pkg.id || `pkg-${idx}`}
                            onReorder={handleReorderPackages}
                            className="sortable-editor-list"
                            renderItem={(pkg, idx, { setNodeRef, style, isDragging, dragHandleProps }) => (
                                <div
                                    ref={setNodeRef}
                                    style={style}
                                    className={`package-editor-card sortable-item-card ${isDragging ? 'dragging' : ''}`}
                                >
                                    <div className="package-editor-top">
                                        <div className="sortable-card-heading">
                                            <span
                                                {...dragHandleProps}
                                                className="cms-drag-handle"
                                                title="Kéo để sắp xếp thứ tự"
                                            >
                                                ⋮⋮
                                            </span>
                                            <strong>Gói #{idx + 1}: {pkg.name || 'Chưa đặt tên'}</strong>
                                        </div>
                                        <button
                                            type="button"
                                            className="pkg-delete-btn"
                                            onClick={() => handleRemovePackage(idx)}
                                            title="Xóa gói này"
                                        >
                                            🗑️ Xóa
                                        </button>
                                    </div>

                                    <div className="package-editor-fields">
                                        <label className="content-field">
                                            <span>Tên gói</span>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={pkg.name}
                                                onChange={(e) => updatePackageField(idx, 'name', e.target.value)}
                                            />
                                        </label>

                                        <label className="content-field">
                                            <span>Icon</span>
                                            <select
                                                className="form-input"
                                                value={pkg.icon || 'camera'}
                                                onChange={(e) => updatePackageField(idx, 'icon', e.target.value)}
                                            >
                                                {PACKAGE_ICON_OPTIONS.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>

                                        <label className="content-field">
                                            <span>Giá hiển thị</span>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={pkg.price}
                                                placeholder="vd: 247k hoặc Liên hệ"
                                                onChange={(e) => updatePackageField(idx, 'price', e.target.value)}
                                            />
                                        </label>

                                        <label className="content-field">
                                            <span>Đơn vị (tùy chọn)</span>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={pkg.per || ''}
                                                placeholder="vd: /người"
                                                onChange={(e) => updatePackageField(idx, 'per', e.target.value)}
                                            />
                                        </label>

                                        <label className="content-field">
                                            <span>Badge nổi bật (tùy chọn)</span>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={pkg.badge || ''}
                                                placeholder="vd: Phổ biến"
                                                onChange={(e) => updatePackageField(idx, 'badge', e.target.value)}
                                            />
                                        </label>

                                        <label className="content-field pkg-checkbox-field">
                                            <input
                                                type="checkbox"
                                                checked={Boolean(pkg.featured)}
                                                onChange={(e) => updatePackageField(idx, 'featured', e.target.checked)}
                                            />
                                            <span>Đánh dấu gói nổi bật (viền màu nhấn)</span>
                                        </label>

                                        <label className="content-field full-span">
                                            <span>Danh sách quyền lợi (mỗi dòng 1 ý)</span>
                                            <textarea
                                                className="form-input"
                                                rows={4}
                                                value={(pkg.features || []).join('\n')}
                                                onChange={(e) =>
                                                    updatePackageField(
                                                        idx,
                                                        'features',
                                                        e.target.value.split('\n')
                                                    )
                                                }
                                            />
                                        </label>

                                        <label className="content-field">
                                            <span>Chữ nút CTA</span>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={pkg.ctaLabel || ''}
                                                onChange={(e) => updatePackageField(idx, 'ctaLabel', e.target.value)}
                                            />
                                        </label>

                                        <label className="content-field">
                                            <span>Link nút CTA (/calendar hoặc https://...)</span>
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={pkg.ctaUrl || ''}
                                                onChange={(e) => updatePackageField(idx, 'ctaUrl', e.target.value)}
                                            />
                                        </label>
                                    </div>
                                </div>
                            )}
                        />
                    </div>
                )}

                {/* Tab 4: Rules & FAQ */}
                {activeTab === 'rulesFaq' && (
                    <div className="pricing-editor">
                        <div className="content-fields-grid">
                            <div className="content-group-title">Rules (Quy định chụp ảnh)</div>
                            <label className="content-field">
                                <span>Tiêu đề mục Rules</span>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={draft.rules?.title || ''}
                                    onChange={(e) => updateField('rules', 'title', e.target.value)}
                                />
                            </label>
                            <label className="content-field">
                                <span>Mô tả mục Rules</span>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={draft.rules?.subtitle || ''}
                                    onChange={(e) => updateField('rules', 'subtitle', e.target.value)}
                                />
                            </label>
                        </div>

                        <div className="packages-toolbar">
                            <div>
                                <h3>Danh sách Rules ({draft.rules?.items?.length || 0})</h3>
                                <small className="sortable-hint">Kéo biểu tượng ⋮⋮ để sắp xếp • Nhấn vào từng mục để mở/thu gọn</small>
                            </div>
                            <div className="sortable-toolbar-actions">
                                {(draft.rules?.items?.length || 0) > 0 && (() => {
                                    const rulesItems = draft.rules?.items || [];
                                    const allExpanded = rulesItems.every((it, i) => expandedItemIds[it.id || `rules-${i}`]);
                                    return (
                                        <button
                                            type="button"
                                            className="btn-collapse-toggle"
                                            onClick={() => setAllSectionExpanded('rules', !allExpanded)}
                                        >
                                            {allExpanded ? 'Thu gọn tất cả' : 'Mở tất cả'}
                                        </button>
                                    );
                                })()}
                                <button
                                    type="button"
                                    className="btn btn-success btn-sm"
                                    onClick={() => addSectionListItem('rules', { title: 'Quy định mới', description: '' })}
                                    disabled={(draft.rules?.items?.length || 0) >= 20}
                                >
                                    + Thêm Rule
                                </button>
                            </div>
                        </div>

                        {renderSortableSection({
                            section: 'rules',
                            labelPrefix: 'Rule',
                            primaryField: 'title',
                            primaryLabel: 'Tiêu đề Rule',
                            secondaryField: 'description',
                            secondaryLabel: 'Chi tiết'
                        })}

                        <div className="content-fields-grid">
                            <div className="content-group-title">FAQ (Câu hỏi thường gặp)</div>
                            <label className="content-field">
                                <span>Tiêu đề mục FAQ</span>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={draft.faq?.title || ''}
                                    onChange={(e) => updateField('faq', 'title', e.target.value)}
                                />
                            </label>
                            <label className="content-field">
                                <span>Mô tả mục FAQ</span>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={draft.faq?.subtitle || ''}
                                    onChange={(e) => updateField('faq', 'subtitle', e.target.value)}
                                />
                            </label>
                        </div>

                        <div className="packages-toolbar">
                            <div>
                                <h3>Danh sách FAQ ({draft.faq?.items?.length || 0})</h3>
                                <small className="sortable-hint">Kéo biểu tượng ⋮⋮ để sắp xếp • Nhấn vào từng mục để mở/thu gọn</small>
                            </div>
                            <div className="sortable-toolbar-actions">
                                {(draft.faq?.items?.length || 0) > 0 && (() => {
                                    const faqItems = draft.faq?.items || [];
                                    const allExpanded = faqItems.every((it, i) => expandedItemIds[it.id || `faq-${i}`]);
                                    return (
                                        <button
                                            type="button"
                                            className="btn-collapse-toggle"
                                            onClick={() => setAllSectionExpanded('faq', !allExpanded)}
                                        >
                                            {allExpanded ? 'Thu gọn tất cả' : 'Mở tất cả'}
                                        </button>
                                    );
                                })()}
                                <button
                                    type="button"
                                    className="btn btn-success btn-sm"
                                    onClick={() => addSectionListItem('faq', { question: 'Câu hỏi mới?', answer: '' })}
                                    disabled={(draft.faq?.items?.length || 0) >= 20}
                                >
                                    + Thêm FAQ
                                </button>
                            </div>
                        </div>

                        {renderSortableSection({
                            section: 'faq',
                            labelPrefix: 'FAQ',
                            primaryField: 'question',
                            primaryLabel: 'Câu hỏi',
                            secondaryField: 'answer',
                            secondaryLabel: 'Câu trả lời'
                        })}
                    </div>
                )}

                {/* Tab 5: Contact & Footer */}
                {activeTab === 'contact' && (
                    <div className="content-fields-grid">
                        <label className="content-field">
                            <span>Tiêu đề mục Liên hệ</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.contact.title}
                                onChange={(e) => updateField('contact', 'title', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Tiêu đề cột Thông tin</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.contact.infoTitle}
                                onChange={(e) => updateField('contact', 'infoTitle', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Email</span>
                            <input
                                type="email"
                                className="form-input"
                                value={draft.contact.email}
                                onChange={(e) => updateField('contact', 'email', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Số điện thoại</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.contact.phone}
                                onChange={(e) => updateField('contact', 'phone', e.target.value)}
                            />
                        </label>
                        <label className="content-field full-span">
                            <span>Địa điểm</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.contact.location}
                                onChange={(e) => updateField('contact', 'location', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Tiêu đề cột Social</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.contact.socialTitle}
                                onChange={(e) => updateField('contact', 'socialTitle', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Link Facebook</span>
                            <input
                                type="url"
                                className="form-input"
                                value={draft.contact.facebookUrl}
                                onChange={(e) => updateField('contact', 'facebookUrl', e.target.value)}
                            />
                        </label>
                        <label className="content-field full-span">
                            <span>Mô tả cột Social</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.contact.socialSubtitle}
                                onChange={(e) => updateField('contact', 'socialSubtitle', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Link TikTok</span>
                            <input
                                type="url"
                                className="form-input"
                                value={draft.contact.tiktokUrl}
                                onChange={(e) => updateField('contact', 'tiktokUrl', e.target.value)}
                            />
                        </label>
                        <label className="content-field">
                            <span>Footer Copyright</span>
                            <input
                                type="text"
                                className="form-input"
                                value={draft.footer.copyright}
                                onChange={(e) => updateField('footer', 'copyright', e.target.value)}
                            />
                        </label>
                    </div>
                )}
            </form>
        </section>
    );
};

export default ContentManager;
