import React from 'react';
import { Leaf } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="content-container navbar-content">
        <div className="navbar-brand">
          <Leaf className="brand-icon" size={28} />
          <span className="brand-name">plant-disease-ai</span>
        </div>
        <div className="navbar-links">
          <a href="#home" className="nav-link">Home</a>
          <a href="#about" className="nav-link">About</a>
          <a href="#how-it-works" className="nav-link">How it Works</a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
