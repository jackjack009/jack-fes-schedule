import { useState, useEffect } from 'react';
import { useStyle } from '../context/StyleContext';
import { getSafeHref } from '../config/defaultContent';
import { ClockIcon, CalendarIcon } from './Icons';
import './SlotGrid.css';

const SlotGrid = ({ selectedDate }) => {
    const { siteContent } = useStyle();
    const fbPage = getSafeHref(siteContent.contact?.facebookUrl, 'https://www.facebook.com/jackjack00900/');
    const slotPopupMsg = siteContent.calendar?.slotPopupMessage;
    const defaultFullSlotMsg = siteContent.calendar?.defaultFullSlotMessage;
    const [activeSlot, setActiveSlot] = useState(null); // slot object | null

    const openPopup  = (slot) => setActiveSlot(slot);
    const closePopup = ()     => setActiveSlot(null);

    useEffect(() => {
        if (!activeSlot) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') closePopup();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeSlot]);

    if (!selectedDate) {
        return (
            <div className="slot-grid-empty">
                <div className="slot-grid-empty-content">
                    <span className="empty-icon"><CalendarIcon size={40} /></span>
                    <h3>Chọn một ngày</h3>
                    <p>Chọn ngày từ danh sách bên cạnh để xem các khung giờ trống</p>
                </div>
            </div>
        );
    }

    return (
        <>
            {/* Slot-book popup */}
            {activeSlot && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`Đặt slot ${activeSlot.time}`}
                    className="slot-popup-overlay"
                    onClick={closePopup}
                >
                    <div className="slot-popup-card" onClick={(e) => e.stopPropagation()}>
                        <button className="slot-popup-close" onClick={closePopup} aria-label="Close">×</button>

                        <div className="slot-popup-icon"><ClockIcon size={32} /></div>
                        <p className="slot-popup-time">{activeSlot.time}</p>
                        <p className="slot-popup-msg">
                            {slotPopupMsg}
                        </p>

                        <div className="slot-popup-actions">
                            <a
                                href={fbPage}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="slot-popup-btn slot-popup-btn--fb"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                                Facebook
                            </a>
                            {/* <a
                                href={MESSENGER}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="slot-popup-btn slot-popup-btn--msg"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2C6.477 2 2 6.145 2 11.243c0 2.912 1.446 5.51 3.707 7.206V22l3.398-1.87c.907.252 1.87.387 2.895.387 5.523 0 10-4.145 10-9.243C22 6.145 17.523 2 12 2zm.993 12.616l-2.558-2.73-4.993 2.73 5.491-5.832 2.623 2.73 4.927-2.73-5.49 5.832z" />
                                </svg>
                                Message
                            </a> */}
                        </div>
                    </div>
                </div>
            )}

            <div className="slot-grid">
                <div className="slot-grid-header">
                    <div className="slot-grid-header-info">
                        <h3>
                            <ClockIcon size={20} />
                            <span>Lịch cho {selectedDate.name}</span>
                        </h3>
                        <div className="slot-grid-legend">
                            <div className="legend-item">
                                <span className="legend-dot available"></span>
                                <span>Trống, book đi</span>
                            </div>
                            <div className="legend-item">
                                <span className="legend-dot unavailable"></span>
                                <span>Đã có người giựt</span>
                            </div>
                        </div>
                    </div>

                    {selectedDate.note && selectedDate.note.trim() && (
                        <div className="slot-grid-note">
                            <div className="slot-grid-note-header">
                                <span className="slot-grid-note-icon">📌</span>
                                <span className="slot-grid-note-title">Lưu ý</span>
                            </div>
                            <div className="slot-grid-note-content">
                                {selectedDate.note}
                            </div>
                        </div>
                    )}
                </div>

                <div className={`slot-grid-body ${selectedDate.fullSlot ? 'is-full-slot' : ''}`}>
                    <div className="slot-grid-items" aria-hidden={selectedDate.fullSlot || undefined}>
                        {selectedDate.slots.map((slot, index) => (
                            <div
                                key={slot._id}
                                role={slot.available && !selectedDate.fullSlot ? 'button' : undefined}
                                tabIndex={slot.available && !selectedDate.fullSlot ? 0 : undefined}
                                aria-disabled={!slot.available || selectedDate.fullSlot}
                                className={`slot-item ${slot.available ? 'available' : 'unavailable'}`}
                                style={{ animationDelay: `${index * 20}ms` }}
                                onClick={() => slot.available && !selectedDate.fullSlot && openPopup(slot)}
                                onKeyDown={(e) => {
                                    if (slot.available && !selectedDate.fullSlot && (e.key === 'Enter' || e.key === ' ')) {
                                        e.preventDefault();
                                        openPopup(slot);
                                    }
                                }}
                            >
                                <div className="slot-time">{slot.time}</div>
                                <div className="slot-status">
                                    {slot.available ? (
                                        <span className="status-badge success">✓ Available</span>
                                    ) : (
                                        <span className="status-badge danger">✗ Booked</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {selectedDate.fullSlot && (
                        <div className="full-slot-overlay">
                            <p className="full-slot-text" style={{ whiteSpace: 'pre-line' }}>
                                {selectedDate.fullSlotMessage || defaultFullSlotMsg}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default SlotGrid;
