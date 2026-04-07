import React from 'react';
import { Sprout } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="content-container footer-content">
        <div className="footer-brand">
          <Sprout size={24} className="footer-icon" />
          <span className="footer-title">plant-disease-ai</span>
        </div>
        <p className="footer-description">
          Smart Medicinal Plant Disease Detection powered by Explainable AI.
        </p>
        <div className="footer-credits">
          &copy; {new Date().getFullYear()} plant-disease-ai. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
