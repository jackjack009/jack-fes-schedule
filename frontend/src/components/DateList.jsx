import './DateList.css';

const DateList = ({ dates, selectedDate, onSelectDate }) => {
    return (
        <div className="date-list">
            <div className="date-list-header">
                <h3>📆 Dates</h3>
            </div>

            <div className="date-list-items">
                {dates.length === 0 ? (
                    <div className="date-list-empty">
                        <p>No dates available</p>
                        <span>Contact admin to add dates</span>
                    </div>
                ) : (
                    dates.map((date, index) => (
                        <div
                            key={date._id}
                            role="button"
                            tabIndex={0}
                            className={`date-item ${selectedDate?._id === date._id ? 'active' : ''}`}
                            onClick={() => onSelectDate(date)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    onSelectDate(date);
                                }
                            }}
                            style={{ animationDelay: `${index * 50}ms` }}
                        >
                            <div className="date-item-content">
                                <div className="date-item-info">
                                    <span className="date-item-name">{date.name}</span>
                                    {date.location && (
                                        <span className="date-item-location">{date.location}</span>
                                    )}
                                </div>
                                <span className="date-item-slots">
                                    {date.slots.filter(s => s.available).length} / {date.slots.length}
                                </span>
                            </div>
                            <div className="date-item-indicator"></div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default DateList;
