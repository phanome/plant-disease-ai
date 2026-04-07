import React from 'react';
import './Hero.css';

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-background"></div>
      <div className="content-container hero-content">
        <h1 className="hero-title animate-fade-in">
          Smart Medicinal Plant <br />
          <span className="text-gradient">Disease Detection</span>
        </h1>
        <p className="hero-subtitle animate-fade-in" style={{ animationDelay: '0.1s' }}>
          Upload a leaf image and get instant disease diagnosis with explainable AI insights. Fast, accurate, and easy to use.
        </p>
      </div>
    </section>
  );
};

export default Hero;
