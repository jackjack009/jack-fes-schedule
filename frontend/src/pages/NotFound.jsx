import { Link } from 'react-router-dom';
import './NotFound.css';

const NotFound = () => {
    return (
        <div className="not-found-page">
            <div className="not-found-card">
                <span className="not-found-code">404</span>
                <h1>Ủa alo, đi lạc rồi fen ơi!</h1>
                <p>Trang bạn tìm không tồn tại hoặc đã bị dọn đi rồi.</p>
                <div className="not-found-actions">
                    <Link to="/" className="btn btn-primary">
                        Về trang chủ
                    </Link>
                    <Link to="/calendar" className="btn btn-secondary">
                        Xem lịch đi fes
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
