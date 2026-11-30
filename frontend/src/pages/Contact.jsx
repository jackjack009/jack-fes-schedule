import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStyle } from '../context/StyleContext';
import { getSafeHref } from '../config/defaultContent';
import {
    UserIcon,
    UsersIcon,
    PaletteIcon,
    SparklesIcon,
    CameraIcon,
    GraduationCapIcon,
    MailIcon,
    PhoneIcon,
    MapPinIcon
} from '../components/Icons';
import './Contact.css';

const ICON_MAP = {
    user: UserIcon,
    users: UsersIcon,
    palette: PaletteIcon,
    sparkles: SparklesIcon,
    camera: CameraIcon,
    graduation: GraduationCapIcon
};

const normalizePhoneHref = (phone) => {
    const cleaned = (phone || '').replace(/[^\d+]/g, '');
    return cleaned ? `tel:${cleaned}` : 'tel:+84396794957';
};

const Contact = () => {
    const { siteContent } = useStyle();
    const { pricing, rules, faq, contact } = siteContent;
    const [openFaqIndex, setOpenFaqIndex] = useState(0);

    const toggleFaq = (idx) => {
        setOpenFaqIndex((prev) => (prev === idx ? null : idx));
    };

    return (
        <div className="contact-page">
            {/* Pricing Section */}
            <section className="pricing-section">
                <div className="pricing-container">
                    <h1>{pricing.title}</h1>
                    <p className="pricing-subtitle">{pricing.subtitle}</p>

                    <div className="pricing-grid">
                        {pricing.packages.map((pkg, idx) => {
                            const IconComp = ICON_MAP[pkg.icon] || CameraIcon;
                            const safeCtaUrl = getSafeHref(pkg.ctaUrl, '/calendar');
                            const isInternal = safeCtaUrl.startsWith('/');
                            const ctaClass = `pricing-cta ${pkg.featured ? 'primary' : 'secondary'}`;

                            return (
                                <div key={pkg.id || idx} className={`pricing-card ${pkg.featured ? 'featured' : ''}`}>
                                    {pkg.badge && <div className="pricing-badge">{pkg.badge}</div>}
                                    <div className="pricing-icon">
                                        <IconComp size={32} />
                                    </div>
                                    <h3>{pkg.name}</h3>
                                    <div className="pricing-price">
                                        <span className="price">{pkg.price}</span>
                                        {pkg.per && <span className="per">{pkg.per}</span>}
                                    </div>
                                    <ul className="pricing-features">
                                        {(pkg.features || []).map((feat, fIdx) => (
                                            <li key={fIdx}>{feat}</li>
                                        ))}
                                    </ul>
                                    {isInternal ? (
                                        <Link to={safeCtaUrl} className={ctaClass}>
                                            {pkg.ctaLabel || 'Book ngay'}
                                        </Link>
                                    ) : (
                                        <a
                                            href={safeCtaUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={ctaClass}
                                        >
                                            {pkg.ctaLabel || 'Liên hệ'}
                                        </a>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Rules Section */}
            {rules?.items?.length > 0 && (
                <section id="rules" className="rules-section">
                    <div className="rules-container">
                        <div className="section-heading-block">
                            <h2>{rules.title}</h2>
                            {rules.subtitle && <p className="section-subcopy">{rules.subtitle}</p>}
                        </div>

                        <div className="rules-grid">
                            {rules.items.map((rule, idx) => (
                                <div key={rule.id || idx} className="rule-card">
                                    <span className="rule-number">
                                        {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <div className="rule-body">
                                        <h3>{rule.title}</h3>
                                        <p>{rule.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* FAQ Section */}
            {faq?.items?.length > 0 && (
                <section className="faq-section">
                    <div className="faq-container">
                        <div className="section-heading-block">
                            <h2>{faq.title}</h2>
                            {faq.subtitle && <p className="section-subcopy">{faq.subtitle}</p>}
                        </div>

                        <div className="faq-list">
                            {faq.items.map((item, idx) => {
                                const isOpen = openFaqIndex === idx;
                                return (
                                    <div key={item.id || idx} className={`faq-item ${isOpen ? 'open' : ''}`}>
                                        <button
                                            type="button"
                                            className="faq-question-btn"
                                            aria-expanded={isOpen}
                                            onClick={() => toggleFaq(idx)}
                                        >
                                            <span>{item.question}</span>
                                            <span className="faq-toggle-icon" aria-hidden="true">
                                                {isOpen ? '−' : '+'}
                                            </span>
                                        </button>
                                        {isOpen && (
                                            <div className="faq-answer">
                                                <p>{item.answer}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* Contact Section */}
            <section className="contact-section">
                <div className="contact-container">
                    <h2>{contact.title}</h2>

                    <div className="contact-grid">
                        {/* Contact Information */}
                        <div className="contact-card contact-info-card">
                            <h3>{contact.infoTitle}</h3>
                            <div className="contact-info-list">
                                <div className="contact-info-item">
                                    <div className="info-icon"><MailIcon size={20} /></div>
                                    <div className="info-content">
                                        <span className="info-label">Email</span>
                                        <a href={`mailto:${contact.email}`}>{contact.email}</a>
                                    </div>
                                </div>
                                <div className="contact-info-item">
                                    <div className="info-icon"><PhoneIcon size={20} /></div>
                                    <div className="info-content">
                                        <span className="info-label">Phone</span>
                                        <a href={normalizePhoneHref(contact.phone)}>{contact.phone}</a>
                                    </div>
                                </div>
                                <div className="contact-info-item">
                                    <div className="info-icon"><MapPinIcon size={20} /></div>
                                    <div className="info-content">
                                        <span className="info-label">Location</span>
                                        <span>{contact.location}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Social & Message Combined */}
                        <div className="contact-card social-card">
                            <h3>{contact.socialTitle}</h3>
                            <p>{contact.socialSubtitle}</p>

                            <div className="social-actions-wrapper">
                                <div className="social-section">
                                    <h4>Đặt lịch &amp; Nhắn tin</h4>
                                    <a
                                        href={getSafeHref(contact.facebookUrl, 'https://www.facebook.com/jackjack00900/')}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="social-link facebook primary"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                        </svg>
                                        Facebook
                                    </a>
                                </div>

                                <div className="message-section">
                                    <h4>TikTok</h4>
                                    <a
                                        href={getSafeHref(contact.tiktokUrl, 'https://www.tiktok.com/@jackjackocschos')}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="messenger-link secondary"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                                            <path d="M9 0h1.98c.144.715.54 1.617 1.235 2.512C12.895 3.389 13.797 4 15 4v2c-1.753 0-3.07-.814-4-1.829V11a5 5 0 1 1-5-5v2a3 3 0 1 0 3 3z" />
                                        </svg>
                                        <span>Ngó video</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
