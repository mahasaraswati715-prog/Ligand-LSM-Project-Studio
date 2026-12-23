
import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {

    const workflowSteps = [
        {
            number: '01',
            title: 'Explore',
            description: 'Browse projects assigned to your academic batch.'
        },
        {
            number: '02',
            title: 'Understand',
            description: 'Review the problem, solution, technologies and modules.'
        },
        {
            number: '03',
            title: 'Book',
            description: 'Reserve one project and manage your booking history.'
        }
    ];

    const features = [
        {
            icon: '📚',
            title: 'Project Catalogue',
            description: 'Explore academic projects with detailed descriptions and technology information.'
        },
        {
            icon: '🎯',
            title: 'Batch-Based Projects',
            description: 'View projects specifically assigned to your academic batch.'
        },
        {
            icon: '🔒',
            title: 'Secure Booking',
            description: 'Book an available project using a secure booking system.'
        },
        {
            icon: '📋',
            title: 'Booking History',
            description: 'Track your current booking and previous project selections.'
        }
    ];

    return (
        <>
            <style>{`

                * {
                    box-sizing: border-box;
                }

                .landing {
                    font-family: Arial, sans-serif;
                    color: #172033;
                    background: #ffffff;
                }

                /* HERO SECTION */

                .hero {
                    min-height: 590px;
                    padding: 90px 8%;
                    display: grid;
                    grid-template-columns: 1.1fr 0.9fr;
                    align-items: center;
                    gap: 60px;
                    background: linear-gradient(135deg, #f7faff, #edf4ff);
                }

                .hero-copy {
                    max-width: 650px;
                }

                .pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 9px;
                    padding: 10px 16px;
                    border-radius: 30px;
                    background: #e1ebff;
                    color: #2456b5;
                    font-size: 12px;
                    font-weight: bold;
                    letter-spacing: 1px;
                }

                .live-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: #2563eb;
                }

                .hero h1 {
                    margin: 25px 0;
                    font-size: clamp(38px, 5vw, 60px);
                    line-height: 1.15;
                    font-weight: 800;
                    color: #14213d;
                }

                .hero h1 span,
                .section-heading h2 span {
                    color: #2563eb;
                }

                .hero-description {
                    max-width: 570px;
                    font-size: 16px;
                    line-height: 1.8;
                    color: #64748b;
                }

                .hero-actions {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 15px;
                    margin-top: 30px;
                }

                .landing .btn {
                    display: inline-block;
                    text-decoration: none;
                    padding: 14px 25px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: bold;
                    transition: 0.3s;
                }

                .landing .btn-primary {
                    background: #2563eb;
                    color: white;
                }

                .landing .btn-primary:hover {
                    background: #1d4ed8;
                    transform: translateY(-3px);
                }

                .landing .btn-outline {
                    border: 1px solid #2563eb;
                    color: #2563eb;
                    background: white;
                }

                .landing .btn-outline:hover {
                    background: #2563eb;
                    color: white;
                }

                .hero-note {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 15px;
                    margin-top: 28px;
                    font-size: 12px;
                    color: #64748b;
                }

                .hero-note span {
                    color: #16a34a;
                    font-weight: bold;
                }

                /* HERO VISUAL */

                .hero-visual {
                    position: relative;
                    padding: 20px;
                }

                .visual-card {
                    padding: 28px;
                    background: white;
                    border-radius: 18px;
                    box-shadow: 0 20px 60px rgba(30,64,175,0.12);
                }

                .visual-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 25px;
                }

                .visual-label {
                    color: #2563eb;
                    font-size: 10px;
                    font-weight: bold;
                    letter-spacing: 1.5px;
                }

                .visual-header h3 {
                    margin-top: 8px;
                    font-size: 20px;
                }

                .visual-icon {
                    font-size: 28px;
                    color: #2563eb;
                }

                .project-preview {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 15px 0;
                    border-bottom: 1px solid #edf0f5;
                }

                .project-icon {
                    width: 42px;
                    height: 42px;
                    display: grid;
                    place-items: center;
                    background: #eff4ff;
                    border-radius: 10px;
                    font-size: 20px;
                }

                .project-info {
                    flex: 1;
                }

                .project-info h4 {
                    font-size: 13px;
                    margin: 0;
                }

                .project-info p {
                    margin: 5px 0 0;
                    font-size: 11px;
                    color: #94a3b8;
                }

                .status {
                    font-size: 10px;
                    padding: 6px 9px;
                    border-radius: 20px;
                    font-weight: bold;
                }

                .available {
                    color: #15803d;
                    background: #dcfce7;
                }

                .booked {
                    color: #b45309;
                    background: #fef3c7;
                }

                .visual-footer {
                    display: flex;
                    justify-content: space-between;
                    margin-top: 22px;
                    color: #94a3b8;
                    font-size: 10px;
                }

                .floating-card {
                    position: absolute;
                    right: -10px;
                    bottom: 0;
                    display: flex;
                    gap: 12px;
                    align-items: center;
                    padding: 15px 20px;
                    background: white;
                    border-radius: 12px;
                    box-shadow: 0 10px 35px rgba(15,23,42,0.12);
                }

                .floating-card > span {
                    display: grid;
                    place-items: center;
                    width: 35px;
                    height: 35px;
                    border-radius: 50%;
                    color: white;
                    background: #16a34a;
                }

                .floating-card strong,
                .floating-card small {
                    display: block;
                }

                .floating-card strong {
                    font-size: 12px;
                }

                .floating-card small {
                    margin-top: 4px;
                    color: #94a3b8;
                    font-size: 10px;
                }

                /* COMMON SECTIONS */

                .section-padding {
                    padding: 90px 8%;
                }

                .section-heading {
                    text-align: center;
                    max-width: 650px;
                    margin: 0 auto 50px;
                }

                .section-label {
                    color: #2563eb;
                    font-size: 12px;
                    font-weight: bold;
                    letter-spacing: 1.5px;
                }

                .section-heading h2 {
                    margin: 15px 0;
                    font-size: clamp(27px, 4vw, 40px);
                    color: #14213d;
                }

                .section-heading p {
                    color: #64748b;
                    line-height: 1.8;
                    font-size: 14px;
                }

                /* WORKFLOW */

                .workflow-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 25px;
                }

                .workflow-card {
                    padding: 30px;
                    border: 1px solid #e2e8f0;
                    border-radius: 14px;
                    transition: 0.3s;
                }

                .workflow-card:hover {
                    transform: translateY(-6px);
                    border-color: #2563eb;
                    box-shadow: 0 12px 30px rgba(37,99,235,0.08);
                }

                .step-number {
                    color: #2563eb;
                    font-size: 30px;
                    font-weight: bold;
                }

                .workflow-card h3 {
                    margin: 20px 0 10px;
                    font-size: 21px;
                }

                .workflow-card p {
                    color: #64748b;
                    font-size: 14px;
                    line-height: 1.8;
                }

                /* FEATURES */

                .features {
                    background: #f8faff;
                }

                .features-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 20px;
                }

                .feature-card {
                    padding: 28px 22px;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 14px;
                    transition: 0.3s;
                }

                .feature-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 12px 30px rgba(15,23,42,0.06);
                }

                .feature-icon {
                    font-size: 30px;
                    margin-bottom: 20px;
                }

                .feature-card h3 {
                    font-size: 17px;
                    margin-bottom: 12px;
                }

                .feature-card p {
                    color: #64748b;
                    font-size: 13px;
                    line-height: 1.8;
                }

                /* CTA */

                .cta-section {
                    margin: 70px 8%;
                    padding: 65px 30px;
                    text-align: center;
                    border-radius: 20px;
                    background: linear-gradient(120deg, #172554, #2563eb);
                    color: white;
                }

                .cta-content h2 {
                    margin: 18px 0;
                    font-size: clamp(27px, 4vw, 40px);
                }

                .cta-content h2 span {
                    color: #bfdbfe;
                }

                .cta-content p {
                    max-width: 550px;
                    margin: 0 auto 25px;
                    line-height: 1.8;
                    color: #dbeafe;
                    font-size: 14px;
                }

                .landing .btn-white {
                    background: white;
                    color: #1d4ed8;
                }

                .landing .btn-white:hover {
                    background: #dbeafe;
                }

                /* FOOTER */

                .home-footer {
                    padding: 45px 8% 20px;
                    background: #0f172a;
                    color: white;
                }

                .footer-content {
                    display: flex;
                    justify-content: space-between;
                    flex-wrap: wrap;
                    gap: 30px;
                }

                .footer-content h3 {
                    font-size: 20px;
                }

                .footer-content p {
                    max-width: 350px;
                    color: #94a3b8;
                    font-size: 13px;
                    line-height: 1.8;
                }

                .footer-links {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 20px;
                    align-items: center;
                }

                .footer-links a {
                    text-decoration: none;
                    color: #cbd5e1;
                    font-size: 13px;
                }

                .footer-links a:hover {
                    color: white;
                }

                .footer-bottom {
                    margin-top: 35px;
                    padding-top: 20px;
                    border-top: 1px solid #334155;
                    text-align: center;
                    color: #94a3b8;
                    font-size: 12px;
                }

                /* RESPONSIVE */

                @media (max-width: 1000px) {
                    .hero {
                        grid-template-columns: 1fr;
                        gap: 40px;
                    }

                    .hero-visual {
                        max-width: 600px;
                        width: 100%;
                        margin: auto;
                    }

                    .features-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }

                @media (max-width: 650px) {
                    .hero {
                        padding: 65px 6%;
                    }

                    .section-padding {
                        padding: 65px 6%;
                    }

                    .workflow-grid,
                    .features-grid {
                        grid-template-columns: 1fr;
                    }

                    .hero-note {
                        flex-direction: column;
                        gap: 8px;
                    }

                    .hero-visual {
                        padding: 5px;
                    }

                    .visual-card {
                        padding: 18px;
                    }

                    .floating-card {
                        right: 0;
                        bottom: -35px;
                    }

                    .cta-section {
                        margin: 50px 5%;
                        padding: 50px 20px;
                    }

                    .footer-content {
                        flex-direction: column;
                    }
                }

            `}</style>

            <main className="landing">

                {/* HERO SECTION */}

                <section className="hero">

                    <div className="hero-copy">

                        <span className="pill">
                            <span className="live-dot"></span>
                            THE ACADEMIC PROJECT WORKSPACE
                        </span>

                        <h1>
                            Choose Your Project.
                            <br />
                            <span>Build Your Future.</span>
                        </h1>

                        <p className="hero-description">
                            Welcome to Ligand Project Studio, a smart
                            platform designed to help students explore
                            academic projects, understand project
                            requirements and book their preferred
                            projects easily.
                        </p>

                        <div className="hero-actions">

                            <Link to="/register" className="btn btn-primary">
                                Get Started →
                            </Link>

                            <Link to="/login" className="btn btn-outline">
                                Student Login
                            </Link>

                        </div>

                        <div className="hero-note">
                            <span>✓</span> Simple project selection
                            <span>✓</span> Batch-based allocation
                            <span>✓</span> Secure booking
                        </div>

                    </div>

                    <div className="hero-visual">

                        <div className="visual-card">

                            <div className="visual-header">
                                <div>
                                    <span className="visual-label">
                                        PROJECT WORKSPACE
                                    </span>
                                    <h3>Find Your Next Project</h3>
                                </div>
                                <span className="visual-icon">✦</span>
                            </div>

                            {[
                                {
                                    icon: '💻',
                                    title: 'Full Stack Development',
                                    status: 'Available'
                                },
                                {
                                    icon: '🤖',
                                    title: 'Artificial Intelligence',
                                    status: 'Available'
                                },
                                {
                                    icon: '🌐',
                                    title: 'Web Application',
                                    status: 'Booked'
                                }
                            ].map((project, index) => (
                                <div className="project-preview" key={index}>

                                    <div className="project-icon">
                                        {project.icon}
                                    </div>

                                    <div className="project-info">
                                        <h4>{project.title}</h4>
                                        <p>Academic Project</p>
                                    </div>

                                    <span className={`status ${
                                        project.status === 'Available'
                                            ? 'available'
                                            : 'booked'
                                    }`}>
                                        {project.status}
                                    </span>

                                </div>
                            ))}

                            <div className="visual-footer">
                                <span>Ligand Project Studio</span>
                                <span>Smart Selection Platform</span>
                            </div>

                        </div>

                        <div className="floating-card">
                            <span>✓</span>
                            <div>
                                <strong>Easy Booking</strong>
                                <small>Choose your project</small>
                            </div>
                        </div>

                    </div>

                </section>

                {/* WORKFLOW */}

                <section className="workflow section-padding">

                    <div className="section-heading">

                        <span className="section-label">
                            HOW IT WORKS
                        </span>

                        <h2>
                            Start Your Project in
                            <span> Three Simple Steps</span>
                        </h2>

                        <p>
                            Our simple workflow helps students select
                            and manage academic projects without confusion.
                        </p>

                    </div>

                    <div className="workflow-grid">

                        {workflowSteps.map((step) => (

                            <div className="workflow-card" key={step.number}>

                                <span className="step-number">
                                    {step.number}
                                </span>

                                <h3>{step.title}</h3>

                                <p>{step.description}</p>

                            </div>

                        ))}

                    </div>

                </section>

                {/* FEATURES */}

                <section className="features section-padding">

                    <div className="section-heading">

                        <span className="section-label">
                            PLATFORM FEATURES
                        </span>

                        <h2>
                            Everything You Need
                            <span> in One Place</span>
                        </h2>

                        <p>
                            A centralized platform for academic project
                            selection and booking management.
                        </p>

                    </div>

                    <div className="features-grid">

                        {features.map((feature, index) => (

                            <div className="feature-card" key={index}>

                                <div className="feature-icon">
                                    {feature.icon}
                                </div>

                                <h3>{feature.title}</h3>

                                <p>{feature.description}</p>

                            </div>

                        ))}

                    </div>

                </section>

                {/* CALL TO ACTION */}

                <section className="cta-section">

                    <div className="cta-content">

                        <span className="section-label">
                            YOUR PROJECT JOURNEY STARTS HERE
                        </span>

                        <h2>
                            Ready to Find Your
                            <span> Perfect Project?</span>
                        </h2>

                        <p>
                            Login to your student account and explore
                            projects assigned to your academic batch.
                        </p>

                        <Link to="/login" className="btn btn-white">
                            Explore Projects →
                        </Link>

                    </div>

                </section>

                {/* FOOTER */}

                <footer className="home-footer">

                    <div className="footer-content">

                        <div>
                            <h3>Ligand Project Studio</h3>

                            <p>
                                A smarter way to explore, select and
                                manage academic projects.
                            </p>
                        </div>

                        <div className="footer-links">
                            <Link to="/">Home</Link>
                            <Link to="/about">About</Link>
                            <Link to="/services">Services</Link>
                            <Link to="/contact">Contact</Link>
                            <Link to="/login">Login</Link>
                        </div>

                    </div>

                    <div className="footer-bottom">
                        © {new Date().getFullYear()} Ligand Project Studio.
                        All rights reserved.
                    </div>

                </footer>

            </main>
        </>
    );
}
