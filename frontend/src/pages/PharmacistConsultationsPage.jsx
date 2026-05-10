import React from 'react';
import Navbar from '../features/navigation/components/Navbar';
import { PharmacistConsultations } from '../features/consultation/components/PharmacistConsultations';
import { Footer } from '../features/footer/Footer';

export const PharmacistConsultationsPage = () => {
    return (
        <div style={{ backgroundColor: '#FDFDFD', minHeight: '100vh' }}>
            <Navbar />
            <PharmacistConsultations />
            <Footer />
        </div>
    );
};
