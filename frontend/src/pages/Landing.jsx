import { Link } from 'react-router-dom';
import { useStyle } from '../context/StyleContext';
import { useData } from '../context/DataContext';
import {
    CameraIcon,
    PaletteIcon,
    SparklesIcon,
    GraduationCapIcon,
    CalendarIcon,
    ArrowRightIcon
} from '../components/Icons';
import './Landing.css';

const Landing = () => {
    const { style, siteContent } = useStyle();
    const { dates } = useData();
    const l = siteContent.landing;

    const services = [
        { to: '/samples/fes', title: 'Chụp fes', description: l.serviceFesDesc, Icon: SparklesIcon },
        { to: '/samples/design', title: 'Design poster', description: l.serviceDesignDesc, Icon: PaletteIcon },
        { to: '/samples/shoot', title: 'Shoot ngoài', description: l.serviceShootDesc, Icon: CameraIcon },
        { to: '/samples/ky-yeu', title: 'Kỷ Yếu', description: l.serviceKyYeuDesc, Icon: GraduationCapIcon }
    ];

    const nextDate = dates?.[0] || null;
    const availableSlots = nextDate ? nextDate.slots.filter((s) => s.available).length : 0;
    const totalSlots = nextDate ? nextDate.slots.length : 0;
    const availabilityPercent = totalSlots > 0 ? Math.round((availableSlots / totalSlots) * 100) : 0;

    if (style === 'bento') {
        return (
            <div className="landing-page bento-landing">
                {/* Bento Hero + Highlight Strip */}
                <section className="bento-hero-section">
                    <div className="bento-hero-grid">
                        <div className="bento-card bento-hero-main">
                            <span className="bento-pill-tag">{l.heroBadge}</span>
                            <h1 className="bento-hero-title">
                                {l.heroTitleLine1} <br />
                                <span>{l.heroTitleLine2}</span>
                            </h1>
                            <p className="bento-hero-desc">{l.heroDescription}</p>
                            <div className="bento-hero-actions">
                                <Link to="/calendar" className="btn btn-primary">
                                    Book lịch ngay
                                </Link>
                                <Link to="/samples/fes" className="btn btn-secondary">
                                    Ngó samples
                                </Link>
                            </div>
                        </div>

                        <div className="bento-card bento-hero-photo">
                            <img src="/images/hero-photo.webp" alt="Jack Jack Photography" />
                        </div>
                    </div>

                    {/* 3-Card Bento Quick Strip */}
                    <div className="bento-strip-grid">
                        <Link to="/calendar" className="bento-card bento-strip-card">
                            <div className="bento-strip-head">
                                <span className="bento-strip-label">Lịch sắp tới</span>
                                <CalendarIcon size={18} className="bento-accent-icon" />
                            </div>
                            {nextDate ? (
                                <>
                                    <div className="bento-strip-value">
                                        <span className={`bento-status-dot ${nextDate.fullSlot || availableSlots === 0 ? 'full' : 'open'}`} />
                                        <span>{nextDate.name}</span>
                                    </div>
                                    <p className="bento-strip-sub">
                                        {nextDate.fullSlot
                                            ? 'Đã Full Slot — Ghé xem thông báo'
                                            : `${availableSlots} / ${totalSlots} slot đang trống`}
                                    </p>
                                    <div className="bento-progress-track">
                                        <div
                                            className="bento-progress-fill"
                                            style={{ width: `${nextDate.fullSlot ? 100 : availabilityPercent}%` }}
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="bento-strip-value">Check lịch đi Fes</div>
                                    <p className="bento-strip-sub">Cập nhật liên tục theo tuần</p>
                                </>
                            )}
                        </Link>

                        <Link to="/contact" className="bento-card bento-strip-card">
                            <div className="bento-strip-head">
                                <span className="bento-strip-label">Gói dịch vụ</span>
                                <CameraIcon size={18} className="bento-accent-icon" />
                            </div>
                            <div className="bento-strip-value">
                                {siteContent.pricing?.packages?.[0]?.price
                                    ? `Chỉ từ ${siteContent.pricing.packages[0].price} / slot`
                                    : 'Xem bảng giá'}
                            </div>
                            <p className="bento-strip-sub">Fes • Design • Shoot ngoài • Kỷ Yếu</p>
                            <span className="bento-inline-link">
                                Xem bảng giá <ArrowRightIcon size={14} />
                            </span>
                        </Link>

                        <div className="bento-card bento-strip-card">
                            <div className="bento-strip-head">
                                <span className="bento-strip-label">Album Samples</span>
                                <SparklesIcon size={18} className="bento-accent-icon" />
                            </div>
                            <div className="bento-strip-value">Ngó ảnh đã chụp</div>
                            <div className="bento-quick-pills">
                                <Link to="/samples/fes" className="bento-mini-pill">Fes</Link>
                                <Link to="/samples/design" className="bento-mini-pill">Design</Link>
                                <Link to="/samples/shoot" className="bento-mini-pill">Shoot</Link>
                                <Link to="/samples/ky-yeu" className="bento-mini-pill">Kỷ Yếu</Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Bento About Section */}
                <section id="about" className="bento-section">
                    <div className="bento-section-head">
                        <span className="bento-section-eyebrow">About Me</span>
                        <h2 className="bento-section-title">{l.aboutGreeting}</h2>
                    </div>

                    <div className="bento-about-grid">
                        <div className="bento-card bento-about-photo">
                            <img src="/images/portrait.jpg" alt="Jack Jack" />
                        </div>

                        <div className="bento-about-right">
                            <div className="bento-card bento-about-bio-card">
                                <p className="bento-bio-text">{l.aboutBio1}</p>
                                <p className="bento-bio-text">{l.aboutBio2}</p>
                            </div>

                            <div className="bento-stats-grid">
                                <div className="bento-card bento-stat-card">
                                    <span className="bento-stat-num">{l.stat1Num}</span>
                                    <span className="bento-stat-label">{l.stat1Label}</span>
                                </div>
                                <div className="bento-card bento-stat-card">
                                    <span className="bento-stat-num">{l.stat2Num}</span>
                                    <span className="bento-stat-label">{l.stat2Label}</span>
                                </div>
                                <div className="bento-card bento-stat-card">
                                    <span className="bento-stat-num">{l.stat3Num}</span>
                                    <span className="bento-stat-label">{l.stat3Label}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Bento Services Section */}
                <section className="bento-section">
                    <div className="bento-section-head">
                        <span className="bento-section-eyebrow">Services</span>
                        <h2 className="bento-section-title">{l.servicesTitle}</h2>
                    </div>

                    <div className="bento-services-grid">
                        {services.map(({ to, title, description, Icon }) => (
                            <Link key={to} to={to} className="bento-card bento-service-card">
                                <div className="bento-service-icon-box">
                                    <Icon size={22} />
                                </div>
                                <h3>{title}</h3>
                                <p>{description}</p>
                                <span className="bento-inline-link">
                                    Xem samples <ArrowRightIcon size={14} />
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Bento CTA Section */}
                <section className="bento-section">
                    <div className="bento-card bento-cta-card">
                        <h2>{l.ctaTitle}</h2>
                        <p>{l.ctaSubtitle}</p>
                        <div className="bento-cta-actions">
                            <Link to="/calendar" className="btn btn-primary">
                                Xem lịch trống
                            </Link>
                            <Link to="/contact" className="btn btn-secondary">
                                Ngó bảng giá &amp; Liên hệ
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="landing-page">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-grid">
                    <div className="hero-content">
                        <p className="hero-subtitle">{l.editorialSubtitle}</p>
                        <h1 className="hero-title">
                            {l.editorialTitle1} <br />
                            <span className="hero-title-italic">{l.editorialTitle2}</span>
                        </h1>
                        <p className="hero-description">{l.heroDescription}</p>
                        <div className="hero-buttons">
                            <Link to="/samples/fes" className="hero-btn hero-btn-primary">
                                Ngó samples
                            </Link>
                            <Link to="/contact" className="hero-btn hero-btn-secondary">
                                Ngó giá cả
                            </Link>
                        </div>
                    </div>

                    <div className="hero-image">
                        <img src="/images/hero-photo.webp" alt="Jack Jack Photography" />
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className="scroll-indicator" aria-hidden="true">
                    <svg className="scroll-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
                    </svg>
                </div>
            </section>

            {/* About Section */}
            <section id="about" className="about-section">
                <div className="about-container">
                    <div className="about-header">
                        <h2 className="section-title">About Me</h2>
                    </div>

                    <div className="about-content">
                        <div className="about-image">
                            <img src="/images/portrait.jpg" alt="Jack Jack" />
                        </div>
                        <div className="about-text">
                            <h3 className="about-greeting">{l.aboutGreeting}</h3>
                            <p className="about-bio">{l.aboutBio1}</p>
                            <p className="about-bio">{l.aboutBio2}</p>
                            <div className="about-stats">
                                <div className="stat-item">
                                    <span className="stat-number">{l.stat1Num}</span>
                                    <span className="stat-label">{l.stat1Label}</span>
                                </div>
                                <div className="stat-item">
                                    <span className="stat-number">{l.stat2Num}</span>
                                    <span className="stat-label">{l.stat2Label}</span>
                                </div>
                                <div className="stat-item">
                                    <span className="stat-number">{l.stat3Num}</span>
                                    <span className="stat-label">{l.stat3Label}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Services Section */}
            <section className="services-section">
                <div className="services-container">
                    <h2 className="section-title">{l.servicesTitle}</h2>

                    <div className="services-grid">
                        {services.map(({ to, title, description, Icon }) => (
                            <Link key={to} to={to} className="service-card">
                                <div className="service-icon">
                                    <Icon size={40} />
                                </div>
                                <h3 className="service-title">{title}</h3>
                                <p className="service-description">{description}</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="cta-container">
                    <h2 className="cta-title">{l.ctaTitle}</h2>
                    <p className="cta-subtitle">{l.ctaSubtitle}</p>
                    <div className="cta-buttons">
                        <Link to="/calendar" className="cta-button cta-button-primary">
                            Xem lịch
                        </Link>
                        <Link to="/contact" className="cta-button cta-button-secondary">
                            Xem bảng giá
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Landing;
