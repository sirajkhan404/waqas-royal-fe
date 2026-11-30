import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/Auth';
import {
    PhoneFilled,
    MailFilled,
    EnvironmentFilled,
    ClockCircleFilled,
    WhatsAppOutlined,
    FacebookFilled,
    InstagramFilled,
    SendOutlined,
    MessageFilled,
    UserOutlined,
    MailOutlined,
    FormOutlined,
    MessageOutlined,
    TikTokFilled
} from '@ant-design/icons';

const Contact = () => {
    const { user } = useAuth();
    const [state, setState] = useState({ name: '', email: '', subject: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            setState(prev => ({
                ...prev,
                name: prev.name || user.fullName || '',
                email: prev.email || user.email || ''
            }));
        }
    }, [user]);

    const handleChange = e => setState(s => ({ ...s, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const payload = {
                ...state,
                uid: user?._id || user?.uid || ""
            };
            const apiUrl = window.api || 'http://localhost:5000';
            const { data } = await axios.post(`${apiUrl}/api/contact/send`, payload);
            window.toastify(data.message || 'Message sent successfully!', 'success');
            setState({ name: user?.fullName || '', email: user?.email || '', subject: '', message: '' });
        } catch (error) {
            console.error(error);
            window.toastify(error?.response?.data?.message || 'Failed to send message. Please try again.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const socialLinks = [
        {
            icon: <WhatsAppOutlined style={{ fontSize: '18px' }} />,
            href: 'https://wa.me/92 370 5326459',
            label: 'WhatsApp',
            hoverColor: '#25D366'
        },
        {
            icon: <FacebookFilled style={{ fontSize: '18px' }} />,
            href: 'https://www.facebook.com/share/1AXHT7QuuV/?mibextid=wwXIfr',
            label: 'Facebook',
            hoverColor: '#1877F2'
        },
        {
            icon: <InstagramFilled style={{ fontSize: '18px' }} />,
            href: 'https://www.instagram.com/waqasroyal08?evlk=MW1rcGt0NXF2bnk3OQ%3D%3D&utm_source=qr',
            label: 'Instagram',
            hoverColor: '#E4405F'
        },
        {
            icon: <TikTokFilled style={{ fontSize: '18px' }} />,
            href: 'www.tiktok.com/@waqasroyal08',
            label: 'tiktok',
            hoverColor: '#0d9488'
        }
    ];

    return (
        <main className="d-flex flex-column flex-grow-1" style={{ fontFamily: "'Inter', sans-serif", background: '#F7F7F5' }}>

            {/* ── Hero ── */}
            <section className="text-white text-center position-relative overflow-hidden py-5"
                style={{ background: 'linear-gradient(135deg, #525E46 0%, #6E7D60 100%)' }}>

                <div className="container position-relative py-4" style={{ zIndex: 1 }}>
                    <span className="badge rounded-pill px-3 py-2 mb-3 fw-bold d-inline-flex align-items-center gap-2"
                        style={{ background: 'rgba(255,255,255,0.16)', border: '1px solid rgba(255,255,255,0.25)', fontSize: '12px' }}>
                        <MessageFilled style={{ color: '#FFFFFF' }} /> Waqas Royal Export Desk
                    </span>
                    <h1 className="fw-extrabold display-5 display-md-4 mb-3" style={{ letterSpacing: '-0.5px' }}>Get in Touch</h1>
                    <p className="opacity-85 mx-auto mb-0 lead fs-6 fs-md-5" style={{ maxWidth: '560px' }}>
                        Have questions about our Sport Wear, Fashion Wear, Gym Wear, or bulk export orders? Reach out and we'll respond within 24 hours.
                    </p>
                </div>
            </section>

            {/* ── Main Content ── */}
            <section className="container pb-5 mb-4 position-relative" style={{ marginTop: '-40px', zIndex: 10 }}>
                <div className="card bg-white border border-light-subtle rounded-4 shadow-sm overflow-hidden">
                    <div className="row g-0">

                        {/* ── Left: Info Panel ── */}
                        <div className="col-12 col-lg-5 text-white p-4 p-md-5 d-flex flex-column justify-content-between position-relative overflow-hidden"
                            style={{ background: '#141414' }}>

                            <div className="mb-4 mb-lg-5 position-relative" style={{ zIndex: 1 }}>
                                <h3 className="fw-bold fs-4 mb-2">Contact Information</h3>
                                <p className="small opacity-75 mb-0 lh-base">
                                    Fill up the form and our team will get back to you within 24 hours.
                                </p>
                            </div>

                            <div className="d-flex flex-column gap-4 position-relative" style={{ zIndex: 1 }}>
                                <div className="d-flex align-items-start gap-3">
                                    <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 border border-light border-opacity-25"
                                        style={{ width: '46px', height: '46px', background: 'rgba(255,255,255,0.15)', fontSize: '20px' }}>
                                        <PhoneFilled style={{ color: '#5eead4' }} />
                                    </div>
                                    <div>
                                        <h6 className="fw-bold small opacity-85 mb-1">Phone Number</h6>
                                        <a href="tel:+92 370 5326459" className="small opacity-75 mb-0 text-white text-decoration-none d-block">+92 370 5326459</a>
                                    </div>
                                </div>

                                <div className="d-flex align-items-start gap-3">
                                    <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 border border-light border-opacity-25"
                                        style={{ width: '46px', height: '46px', background: 'rgba(255,255,255,0.15)', fontSize: '20px' }}>
                                        <MailFilled style={{ color: '#5eead4' }} />
                                    </div>
                                    <div>
                                        <h6 className="fw-bold small opacity-85 mb-1">Email </h6>
                                        <a href="mailto:waqasroyal08@gmail.com" className="small opacity-75 mb-0 text-white text-decoration-none d-block">waqasroyal08@gmail.com</a>
                                    </div>
                                </div>

                                <div className="d-flex align-items-start gap-3">
                                    <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 border border-light border-opacity-25"
                                        style={{ width: '46px', height: '46px', background: 'rgba(255,255,255,0.15)', fontSize: '20px' }}>
                                        <EnvironmentFilled style={{ color: '#5eead4' }} />
                                    </div>
                                    <div>
                                        <h6 className="fw-bold small opacity-85 mb-1">Location</h6>
                                        <p className="small opacity-75 mb-0 lh-sm">Sialkot,Panjab, Pakistan</p>
                                    </div>
                                </div>

                                <div className="d-flex align-items-start gap-3">
                                    <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 border border-light border-opacity-25"
                                        style={{ width: '46px', height: '46px', background: 'rgba(255,255,255,0.15)', fontSize: '20px' }}>
                                        <ClockCircleFilled style={{ color: '#5eead4' }} />
                                    </div>
                                    <div>
                                        <h6 className="fw-bold small opacity-85 mb-1">Business Hours</h6>
                                        <p className="small opacity-75 mb-0 lh-sm">Mon – Sat: 9am – 6pm<br />Sun: Closed</p>
                                    </div>
                                </div>
                            </div>

                            <div className="d-flex gap-2 mt-5 pt-4 border-top border-light border-opacity-25 position-relative" style={{ zIndex: 1 }}>
                                {socialLinks.map((item, idx) => (
                                    <a
                                        key={idx}
                                        href={item.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        title={item.label}
                                        className="d-inline-flex align-items-center justify-content-center text-white text-decoration-none rounded-3 border border-light border-opacity-25 transition-all"
                                        style={{
                                            width: '42px',
                                            height: '42px',
                                            background: 'rgba(255,255,255,0.12)',
                                            transition: 'all 0.25s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.transform = 'translateY(-3px)';
                                            e.currentTarget.style.background = item.hoverColor;
                                            e.currentTarget.style.borderColor = item.hoverColor;
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
                                            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)';
                                        }}
                                    >
                                        {item.icon}
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* ── Right: Form Panel ── */}
                        <div className="col-12 col-lg-7 p-4 p-md-5 bg-white">
                            <div className="d-flex align-items-center gap-2 mb-1">
                                <MessageFilled style={{ color: '#525E46', fontSize: '20px' }} />
                                <h3 className="fw-bold fs-4 text-dark mb-0">Send us a Message</h3>
                            </div>
                            <p className="text-muted small mb-4">We typically reply within a few hours.</p>

                            <form onSubmit={handleSubmit}>
                                <div className="row g-3 mb-3">
                                    <div className="col-12 col-md-6">
                                        <label className="form-label fw-bold text-secondary text-uppercase d-flex align-items-center gap-1" style={{ fontSize: '11px', letterSpacing: '0.8px' }}>
                                            <UserOutlined className="text-muted" /> Your Name
                                        </label>
                                        <input
                                            className="form-control rounded-3 bg-light border-light-subtle px-3 py-2 shadow-sm"
                                            type="text"
                                            name="name"
                                            placeholder="John Doe"
                                            value={state.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                    <div className="col-12 col-md-6">
                                        <label className="form-label fw-bold text-secondary text-uppercase d-flex align-items-center gap-1" style={{ fontSize: '11px', letterSpacing: '0.8px' }}>
                                            <MailOutlined className="text-muted" /> Email Address
                                        </label>
                                        <input
                                            className="form-control rounded-3 bg-light border-light-subtle px-3 py-2 shadow-sm"
                                            type="email"
                                            name="email"
                                            placeholder="hello@example.com"
                                            value={state.email}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-bold text-secondary text-uppercase d-flex align-items-center gap-1" style={{ fontSize: '11px', letterSpacing: '0.8px' }}>
                                        <FormOutlined className="text-muted" /> Subject
                                    </label>
                                    <input
                                        className="form-control rounded-3 bg-light border-light-subtle px-3 py-2 shadow-sm"
                                        type="text"
                                        name="subject"
                                        placeholder="How can we help you?"
                                        value={state.subject}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-bold text-secondary text-uppercase d-flex align-items-center gap-1" style={{ fontSize: '11px', letterSpacing: '0.8px' }}>
                                        <MessageOutlined className="text-muted" /> Message
                                    </label>
                                    <textarea
                                        className="form-control rounded-3 bg-light border-light-subtle px-3 py-2 shadow-sm"
                                        name="message"
                                        rows={5}
                                        placeholder="Write your message here..."
                                        value={state.message}
                                        onChange={handleChange}
                                        required
                                        style={{ resize: 'vertical', minHeight: '120px' }}
                                    />
                                </div>

                                <button type="submit"
                                    className="btn w-100 rounded-pill py-3 fw-semibold d-flex align-items-center justify-content-center gap-2 text-white"
                                    style={{ background: '#141414', border: 'none' }}
                                    disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                            <span>Sending...</span>
                                        </>
                                    ) : (
                                        <>
                                            <SendOutlined style={{ fontSize: '16px' }} />
                                            <span>Send Message</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                    </div>
                </div>
            </section>
        </main>
    );
};

export default Contact;