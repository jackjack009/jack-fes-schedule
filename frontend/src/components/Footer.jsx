import { useStyle } from '../context/StyleContext';
import './Footer.css';

const Footer = () => {
    const { siteContent } = useStyle();

    return (
        <footer className="main-footer">
            <div className="footer-content">
                <p>{siteContent.footer?.copyright || '© 2026 Jack Jack Photography. All Rights Reserved'}</p>
            </div>
        </footer>
    );
};

export default Footer;
