import React from "react";
import Navbar from '../features/navigation/components/Navbar';

import { About } from "../features/About/About";
import { Footer } from "../features/footer/Footer";
import "../features/About/About.css";

const AboutPage = () => {
  return (
    <>
      <Navbar />
      <About />
      <Footer />
    </>
  );
};
export default AboutPage;  // Default export
