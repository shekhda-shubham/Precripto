import React from "react";
import { motion } from "framer-motion";
import './About.css';

export const About = () => {
    return (
        <section className="about-page-new">
            <motion.div 
                className="hero-section"
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <h1>Welcome to <span className="brand-text">Precripto</span></h1>
                <p>Trusted Medicines. Fast Delivery. Care You Can Count On.</p>
                <p className="hero-description">
                    We’re more than just an online pharmacy — we’re your reliable partner in health and wellness. Our mission is to make quality medicines accessible, affordable, and delivered safely to your doorstep with care and responsibility.
                </p>
            </motion.div>

            <div className="info-grid">
            <motion.div className="info-card" whileHover={{ scale: 1.03 }}>
    <h2>🌱 Our Purpose</h2>
    <p>
        Precripto was built with a simple yet meaningful goal — to make healthcare easy and accessible for everyone. In today’s busy world, we aim to simplify how you get your medicines, ensuring authenticity, safety, and peace of mind with every order.
    </p>
   
</motion.div>


                <motion.div className="info-card" whileHover={{ scale: 1.03 }}>
                    <h2>🚚 What We Offer</h2>
                    <ul>
                        <li>✅ <strong>Genuine Medicines Only</strong> – 100% verified and sourced from trusted suppliers</li>
                        <li>✅ <strong>Fast & Reliable Delivery</strong> – Get your medicines delivered on time, every time</li>
                        <li>✅ <strong>Prescription Support</strong> – Easy upload and verification of doctor prescriptions</li>
                        <li>✅ <strong>Wide Range of Products</strong> – From daily essentials to specialized medicines</li>
                        <li>✅ <strong>Affordable Prices</strong> – Quality healthcare that fits your budget</li>
                    </ul>
                </motion.div>

                <motion.div className="info-card" whileHover={{ scale: 1.03 }}>
                    <h2>🌟 Why Choose Us?</h2>
                    <ul>
                        <li><strong>Trusted Pharmacy Network</strong> – We partner with licensed pharmacies and suppliers</li>
                        <li><strong>No Compromise on Quality</strong> – Strict quality checks for every product</li>
                        <li><strong>Customer Care First</strong> – Friendly support for all your health needs</li>
                        <li><strong>Privacy & Security</strong> – Your medical data is safe with us</li>
                        <li><strong>Transparent Service</strong> – Know what you’re buying and where it comes from</li>
                    </ul>
                </motion.div>
            </div>

            <motion.div 
                className="contact-box" 
                whileInView={{ opacity: 1 }} 
                initial={{ opacity: 0 }} 
                transition={{ delay: 0.3 }}
                sx={{ mt: 8 }}
            >
                <h2>📞 Get in Touch</h2>
                <p>We love hearing from you — whether it's a suggestion, feedback, or just a friendly hello. Let's stay connected and grow together. 🌿</p>
            </motion.div>
        </section>
    );
};
