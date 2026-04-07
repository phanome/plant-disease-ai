import React from 'react';
import { HelpCircle, Stethoscope, Droplet, Shield } from 'lucide-react';
import './InsightsPanel.css';

const InsightsPanel = ({ diseaseName }) => {
  if (!diseaseName || diseaseName.toLowerCase() === 'healthy') return null;

  return (
    <section className="insights-section animate-fade-in" style={{ animationDelay: '0.2s' }}>
      <div className="content-container">
        <h2 className="section-title text-center">Disease Insights</h2>
        <p className="section-subtitle text-center">Actionable information to save your plant.</p>
        
        <div className="insights-grid">
          {/* Cause */}
          <div className="card insight-card">
            <div className="insight-icon-wrapper cause-icon">
              <HelpCircle size={24} />
            </div>
            <h3 className="insight-title">Cause of Disease</h3>
            <p className="insight-text">
              Often caused by fungal pathogens such as Alternaria or inadequate air circulation, especially during high humidity.
            </p>
          </div>

          {/* Symptoms */}
          <div className="card insight-card">
            <div className="insight-icon-wrapper symptoms-icon">
              <Stethoscope size={24} />
            </div>
            <h3 className="insight-title">Symptoms</h3>
            <ul className="insight-list">
              <li>Dark brown spots on older leaves</li>
              <li>Yellowing halos around spots</li>
              <li>Premature leaf drop</li>
            </ul>
          </div>

          {/* Treatment */}
          <div className="card insight-card">
            <div className="insight-icon-wrapper treatment-icon">
              <Droplet size={24} />
            </div>
            <h3 className="insight-title">Treatment Suggestions</h3>
            <ul className="insight-list">
              <li>Remove and destroy infected leaves</li>
              <li>Apply organic fungicide (e.g., Neem oil spray)</li>
              <li>Ensure soil has proper drainage</li>
            </ul>
          </div>

          {/* Prevention */}
          <div className="card insight-card">
            <div className="insight-icon-wrapper prevention-icon">
              <Shield size={24} />
            </div>
            <h3 className="insight-title">Prevention Tips</h3>
            <ul className="insight-list">
              <li>Water at the base, avoid wetting leaves</li>
              <li>Maintain adequate spacing between plants</li>
              <li>Regularly rotate crops if possible</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InsightsPanel;
