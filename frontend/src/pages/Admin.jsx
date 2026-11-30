import { useState, useEffect } from 'react';
import { authAPI, datesAPI } from '../services/api';
import { useData } from '../context/DataContext';
import SortableList from '../components/SortableList';
import ThemeManager from '../components/admin/ThemeManager';
import ContentManager from '../components/admin/ContentManager';
import './Admin.css';

const Admin = () => {
    const { dates, refreshDates, syncDates } = useData();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [selectedDate, setSelectedDate] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [syncing, setSyncing] = useState(false);
    const [syncMessage, setSyncMessage] = useState('');

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
    const [modalDateId, setModalDateId] = useState(null);
    const [modalTitle, setModalTitle] = useState('');
    const [modalLocation, setModalLocation] = useState('');
    const [modalNote, setModalNote] = useState('');
    const [modalLoading, setModalLoading] = useState(false);

    // Full Slot message modal state
    const [showFsModal, setShowFsModal] = useState(false);
    const [fsModalDateId, setFsModalDateId] = useState(null);
    const [fsMessage, setFsMessage] = useState('');
    const [fsModalLoading, setFsModalLoading] = useState(false);

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (isAuthenticated && dates.length === 0) {
            refreshDates();
        }
    }, [isAuthenticated]);

    useEffect(() => {
        if (dates.length === 0) {
            setSelectedDate(null);
            return;
        }
        if (selectedDate) {
            const updatedSelected = dates.find((d) => d._id === selectedDate._id);
            setSelectedDate(updatedSelected || dates[0]);
        } else {
            setSelectedDate(dates[0]);
        }
    }, [dates]);

    useEffect(() => {
        if (!showModal && !showFsModal) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                if (showModal) closeModal();
                if (showFsModal) setShowFsModal(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [showModal, showFsModal]);

    const checkAuth = async () => {
        try {
            const response = await authAPI.checkAuth();
            setIsAuthenticated(response.data.authenticated);
        } catch (err) {
            console.error('Auth check error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await authAPI.login({ username, password });
            setIsAuthenticated(true);
            setUsername('');
            setPassword('');
        } catch (err) {
            const errorMessage = err.response?.data?.message ||
                err.response?.data ||
                err.message ||
                'Login failed';
            setError(errorMessage);
        }
    };

    const handleLogout = async () => {
        try {
            await authAPI.logout();
            setIsAuthenticated(false);
            setSelectedDate(null);
        } catch (err) {
            console.error('Logout error:', err);
        }
    };

    // Open modal for creating a new date
    const openCreateModal = () => {
        setModalMode('create');
        setModalDateId(null);
        setModalTitle('');
        setModalLocation('');
        setModalNote('');
        setShowModal(true);
    };

    // Open modal for editing an existing date
    const openEditModal = (date, e) => {
        if (e) { e.stopPropagation(); }
        setModalMode('edit');
        setModalDateId(date._id);
        setModalTitle(date.name);
        setModalLocation(date.location || '');
        setModalNote(date.note || '');
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setModalTitle('');
        setModalLocation('');
        setModalNote('');
        setModalDateId(null);
    };

    const handleModalSubmit = async (e) => {
        e.preventDefault();
        if (!modalTitle.trim()) return;
        setModalLoading(true);
        try {
            if (modalMode === 'create') {
                const res = await datesAPI.create({
                    name: modalTitle.trim(),
                    location: modalLocation.trim(),
                    note: modalNote.trim()
                });
                syncDates([...dates, res.data]);
                setSelectedDate(res.data);
            } else {
                const res = await datesAPI.update(modalDateId, {
                    name: modalTitle.trim(),
                    location: modalLocation.trim(),
                    note: modalNote.trim()
                });
                syncDates(dates.map((d) => (d._id === res.data._id ? res.data : d)));
            }
            closeModal();
        } catch (err) {
            console.error('Error saving date:', err);
            setError('Failed to save date');
        } finally {
            setModalLoading(false);
        }
    };

    const handleDeleteDate = async (date, e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        if (!window.confirm(`Bạn có chắc muốn xóa ngày "${date.name}" không? Hành động này không thể hoàn tác.`)) {
            return;
        }
        try {
            await datesAPI.delete(date._id);
            syncDates(dates.filter((d) => d._id !== date._id));
        } catch (err) {
            console.error('Error deleting date:', err);
            setError('Failed to delete date');
        }
    };

    const handleSyncSheets = async () => {
        setSyncing(true);
        setError('');
        setSyncMessage('');
        try {
            const res = await datesAPI.sync();
            await refreshDates();
            const { createdCount = 0, updatedCount = 0 } = res.data || {};
            setSyncMessage(`✨ Đồng bộ Google Sheets thành công! Tạo mới ${createdCount}, cập nhật ${updatedCount} ngày.`);
            setTimeout(() => setSyncMessage(''), 5000);
        } catch (err) {
            console.error('Error syncing Google Sheets:', err);
            const errorMsg = err.response?.data?.message || err.message || 'Failed to sync with Google Sheets';
            setError(errorMsg);
        } finally {
            setSyncing(false);
        }
    };

    const notifySuccess = (msg) => {
        setError('');
        setSyncMessage(msg);
        setTimeout(() => setSyncMessage(''), 4500);
    };

    const notifyError = (msg) => {
        setSyncMessage('');
        setError(msg);
    };

    const handleToggleSlot = async (dateId, slotId) => {
        try {
            setError('');
            const res = await datesAPI.toggleSlot(dateId, slotId);
            syncDates(dates.map((d) => (d._id === res.data._id ? res.data : d)));
        } catch (err) {
            console.error('Error toggling slot:', err);
            const errorMsg = err.response?.data?.message || 'Failed to toggle slot';
            setError(errorMsg);
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleToggleFullSlot = async (date) => {
        // Turning OFF — no modal needed
        if (date.fullSlot) {
            try {
                setError('');
                const res = await datesAPI.toggleFullSlot(date._id, '');
                syncDates(dates.map((d) => (d._id === res.data._id ? res.data : d)));
            } catch (err) {
                console.error('Error toggling fullSlot:', err);
                setError('Failed to toggle full slot');
                setTimeout(() => setError(''), 3000);
            }
            return;
        }
        // Turning ON — open message modal
        setFsModalDateId(date._id);
        setFsMessage(date.fullSlotMessage || '');
        setShowFsModal(true);
    };

    const handleFsModalSubmit = async (e) => {
        e.preventDefault();
        setFsModalLoading(true);
        try {
            const res = await datesAPI.toggleFullSlot(fsModalDateId, fsMessage.trim());
            setShowFsModal(false);
            setFsMessage('');
            setFsModalDateId(null);
            syncDates(dates.map((d) => (d._id === res.data._id ? res.data : d)));
        } catch (err) {
            console.error('Error toggling fullSlot:', err);
            setError('Failed to toggle full slot');
            setTimeout(() => setError(''), 3000);
        } finally {
            setFsModalLoading(false);
        }
    };

    const handleReorderDates = async (reorderedItems) => {
        syncDates(reorderedItems);
        try {
            const res = await datesAPI.reorder(reorderedItems.map((d) => d._id));
            syncDates(res.data);
        } catch (err) {
            console.error('Error reordering dates:', err);
            refreshDates();
        }
    };

    if (loading) {
        return (
            <div className="admin-page">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <div className="admin-page">
                <div className="login-container">
                    <div className="login-card">
                        <div className="login-header">
                            <h2>🔐 Admin Login</h2>
                            <p>Cái này dành cho Dách Dách thôi</p>
                        </div>
                        <form onSubmit={handleLogin} className="login-form">
                            {error && (
                                <div className="alert alert-error">{error}</div>
                            )}
                            <div className="form-group">
                                <label className="form-label">Username</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter username"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter password"
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                                Login
                            </button>
                            <div className="login-hint">
                                <small>Hoi đừng có cố login làm chi</small>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-page">
            {/* Date Modal */}
            {showModal && (
                <div className="modal-overlay" role="dialog" aria-modal="true" onClick={closeModal}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{modalMode === 'create' ? '+ Add Date' : '✏️ Edit Date'}</h3>
                            <button className="modal-close" onClick={closeModal}>×</button>
                        </div>
                        <form onSubmit={handleModalSubmit} className="modal-form">
                            <div className="form-group">
                                <label className="form-label">Title</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={modalTitle}
                                    onChange={(e) => setModalTitle(e.target.value)}
                                    placeholder="e.g., Artist Day 29/3"
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Location</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={modalLocation}
                                    onChange={(e) => setModalLocation(e.target.value)}
                                    placeholder="e.g., Hall A, Floor 2"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Note</label>
                                <textarea
                                    className="form-input note-input"
                                    value={modalNote}
                                    onChange={(e) => setModalNote(e.target.value)}
                                    placeholder="e.g., Note for users..."
                                    rows={3}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-success" disabled={modalLoading}>
                                    {modalLoading ? 'Saving...' : (modalMode === 'create' ? 'Add Date' : 'Save Changes')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Full Slot Message Modal */}
            {showFsModal && (
                <div className="modal-overlay" role="dialog" aria-modal="true" onClick={() => setShowFsModal(false)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>🔴 Enable Full Slot</h3>
                            <button className="modal-close" onClick={() => setShowFsModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleFsModalSubmit} className="modal-form">
                            <div className="form-group">
                                <label className="form-label">Custom message <span style={{fontWeight:400,opacity:0.6}}>(optional)</span></label>
                                <textarea
                                    className="form-input fs-message-input"
                                    value={fsMessage}
                                    onChange={(e) => setFsMessage(e.target.value)}
                                    placeholder={`Đủ KPI slot rồi,\ntạm dừng cho đỡ mệt`}
                                    rows={3}
                                />
                                <small className="form-hint">Leave empty to use the default message.</small>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowFsModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-danger" disabled={fsModalLoading}>
                                    {fsModalLoading ? 'Saving...' : 'Enable Full Slot'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="admin-header">
                <div>
                    <h1>⚙️ Admin Panel</h1>
                    <p>Manage dates, slot availability, themes, and website content</p>
                </div>
                <div className="admin-header-actions">
                    <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                    >
                        Xem trang chủ ↗
                    </a>
                    <a
                        href="/contact"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                    >
                        Xem Giá / Rules ↗
                    </a>
                    <button onClick={handleLogout} className="btn btn-danger btn-sm">
                        Logout
                    </button>
                </div>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError('')} className="alert-close">×</button>
                </div>
            )}

            {syncMessage && (
                <div className="alert alert-success">
                    {syncMessage}
                    <button onClick={() => setSyncMessage('')} className="alert-close">×</button>
                </div>
            )}

            <div className="admin-content">
                {/* Left Sidebar */}
                <div className="admin-sidebar">
                    <div className="admin-controls">
                        <div className="admin-controls-grid">
                            <button className="btn btn-success" onClick={openCreateModal}>
                                + Add Date
                            </button>
                            <button 
                                className={`btn btn-secondary sync-btn ${syncing ? 'syncing' : ''}`}
                                onClick={handleSyncSheets}
                                disabled={syncing}
                            >
                                <span className="sync-icon">🔄</span>
                                {syncing ? 'Syncing...' : 'Sync'}
                            </button>
                        </div>
                    </div>

                    <SortableList
                        items={dates}
                        getId={(date) => date._id}
                        onReorder={handleReorderDates}
                        className="draggable-date-list"
                        renderItem={(date, _idx, { setNodeRef, style, isDragging, dragHandleProps }) => (
                            <div
                                ref={setNodeRef}
                                style={style}
                                className={`draggable-date-item ${selectedDate?._id === date._id ? 'active' : ''} ${isDragging ? 'dragging' : ''}`}
                            >
                                <span
                                    {...dragHandleProps}
                                    className="drag-handle"
                                    title="Kéo để sắp xếp thứ tự"
                                >
                                    ⋮⋮
                                </span>

                                <div
                                    className="date-content"
                                    onClick={() => setSelectedDate(date)}
                                >
                                    <span className="date-name">{date.name}</span>
                                    {date.location && (
                                        <span className="date-location-admin">{date.location}</span>
                                    )}
                                </div>

                                <div className="date-actions">
                                    <button
                                        onClick={(e) => openEditModal(date, e)}
                                        className="action-btn edit-btn"
                                        title="Edit"
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={(e) => handleDeleteDate(date, e)}
                                        className="action-btn delete-btn"
                                        title="Delete"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        )}
                    />
                </div>

                {/* Right Panel - Slot Grid */}
                <div className="admin-main">
                    {!selectedDate ? (
                        <div className="empty-state">
                            <span className="empty-icon">📅</span>
                            <h3>Select a Date</h3>
                            <p>Choose a date from the list to manage its slots</p>
                        </div>
                    ) : (
                        <div className="slot-management">
                            <div className="slot-management-header">
                                <div>
                                    <h3>🕐 Manage Slots for {selectedDate.name}</h3>
                                    <p>Click on any slot to toggle its availability</p>
                                </div>
                                <button
                                    onClick={() => handleToggleFullSlot(selectedDate)}
                                    className={`btn-full-slot ${selectedDate.fullSlot ? 'active' : ''}`}
                                >
                                    {selectedDate.fullSlot ? '🔴 Full Slot: ON' : '⚪ Full Slot: OFF'}
                                </button>
                            </div>

                            <div className="slots-grid-wrapper">
                                {selectedDate.fullSlot && (
                                    <div className="admin-full-slot-banner" aria-label="Full Slot active">
                                        🔴 Full Slot mode is ON — viewers see an overlay
                                    </div>
                                )}
                                <div className={`slots-grid-admin${selectedDate.fullSlot ? ' full-slot-active' : ''}`}>
                                    {selectedDate.slots.map((slot) => (
                                        <button
                                            key={slot._id}
                                            onClick={() => handleToggleSlot(selectedDate._id, slot._id)}
                                            className={`admin-slot-item ${slot.available ? 'available' : 'unavailable'}`}
                                        >
                                            <div className="slot-time">{slot.time}</div>
                                            <div className="slot-status-badge">
                                                {slot.available ? (
                                                    <span className="badge-available">✓ Available</span>
                                                ) : (
                                                    <span className="badge-unavailable">✗ Booked</span>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ThemeManager onNotifySuccess={notifySuccess} onNotifyError={notifyError} />
            <ContentManager onNotifySuccess={notifySuccess} onNotifyError={notifyError} />
        </div>
    );
};

export default Admin;
