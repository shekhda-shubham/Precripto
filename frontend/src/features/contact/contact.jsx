// src/features/contact/contact.jsx
import React from "react";
import './contact.css';
import flagIndia from "../../assets/images/flag3.jpg";
import flagBangladesh from "../../assets/images/flag2.jpg";
import flagUSA from "../../assets/images/flag1.jpg";

export const Contact = () => {
    return (
        <main className="contact-page">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="container">
                    <div className="section-header">
                        <h5 className="sub-title">WE GROW FOR YOU</h5>
                        <h2 className="main-title">Some Best Nature’s Basket In <span>World</span></h2>
                    </div>
                </div>
            </section>

            {/* Office Locations */}
            <section className="office-section">
                <div className="container">
                    <div className="office-grid">
                        {/* India Office */}
                        <div className="office-card">
                            <img src={flagIndia} alt="India Flag" className="flag-img" />
                            <h3>India Office</h3>
                            <p><strong>Location:</strong> 153 Crysta Vista New Delhi, India-395006</p>
                            <p><strong>Email:</strong> fruite9@gmail.com</p>
                            <p><strong>Telephone:</strong> +91 987 765 875</p>
                        </div>

                        {/* Bangladesh Office */}
                        <div className="office-card">
                            <img src={flagBangladesh} alt="Bangladesh Flag" className="flag-img" />
                            <h3>Bangladesh Office</h3>
                            <p><strong>Location:</strong> 9 Crysta Vista New Bangla, BY 09897</p>
                            <p><strong>Email:</strong> vegetable@gmail.com</p>
                            <p><strong>Telephone:</strong> +880 987 765 875</p>
                        </div>

                        {/* America Office */}
                        <div className="office-card">
                            <img src={flagUSA} alt="USA Flag" className="flag-img" />
                            <h3>Canada Office</h3>
                            <p><strong>Location:</strong> 1 lamba Vista New Jersey, NY 11334</p>
                            <p><strong>Email:</strong> Precripto@gmail.com</p>
                            <p><strong>Telephone:</strong> +880 987 765 875</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Company Info + Map */}
            <section className="company-info-map">
                <div className="container">
                    <div className="info-map-grid">
                        {/* Company Info */}
                        <div className="company-info">
                            <h3 className="info-title">Company Info</h3>

                            <div className="info-item">
                                <h4>Our Location</h4>
                                <a href="https://maps.app.goo.gl/jAQbusSdJXEuSLxS6" target="_blank" rel="noreferrer">
                                    403, MBH Simada Road
                                </a>
                            </div>

                            <div className="info-item">
                                <h4>Quick Contact</h4>
                                <a href="mailto:example@gmail.com">
                                    example@gmail.com
                                </a>
                            </div>

                            <div className="info-item">
                                <h4>Call Us</h4>
                                <a href="tel:+880987675434">+880 987 675 434</a>
                            </div>

                            <p className="response-time">We will answer you within 24 hours via email, or you can call us directly.</p>
                        </div>

                        {/* Google Map */}
                        <div className="map-container">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d52914395.551108696!2d-161.66682312048917!3d35.95581471346889!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x54eab584e432360b%3A0x1c3bb99243deb742!2sUnited%20States!5e0!3m2!1sen!2sin!4v1739189105149!5m2!1sen!2sin"
                                width="100%"
                                height="100%"
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Google Map"
                            />
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
};
