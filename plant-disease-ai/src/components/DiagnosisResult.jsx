import React from 'react';
import { Activity, ShieldCheck, AlertTriangle, ScanLine } from 'lucide-react';
import './DiagnosisResult.css';

const DiagnosisResult = ({ result, originalImage }) => {
  if (!result) return null;

  const isHealthy = result.diseaseName.toLowerCase() === 'healthy';

  return (
    <section className="result-section animate-fade-in">
      <div className="content-container">
        <h2 className="section-title text-center">Analysis Result</h2>
        
        <div className="result-grid">
          {/* Explainable AI Visualization */}
          <div className="card visualization-card">
            <div className="card-header">
              <ScanLine className="header-icon" />
              <h3>AI Focus Area</h3>
            </div>
            <div className="heatmap-container">
              <img src={originalImage} alt="Original Leaf" className="base-image" />
              {!isHealthy && (
                <div className="heatmap-overlay"></div>
              )}
            </div>
            <p className="viz-caption">
              {isHealthy 
                ? "No disease patterns detected by the AI." 
                : "Heatmap highlights the regions the AI used to identify the disease."}
            </p>
          </div>

          {/* Diagnosis Metrics */}
          <div className="card diagnosis-card">
            <div className="diagnosis-header">
              <span className="plant-badge">{result.plantName}</span>
              <div className="confidence-score">
                <Activity size={18} />
                <span>{result.confidence}% Match</span>
              </div>
            </div>

            <div className="diagnosis-body">
              <div className={`status-icon ${isHealthy ? 'status-healthy' : 'status-disease'}`}>
                {isHealthy ? <ShieldCheck size={48} /> : <AlertTriangle size={48} />}
              </div>
              <h3 className="disease-name">{result.diseaseName}</h3>
              <p className="diagnosis-summary">
                {isHealthy
                  ? "Your plant appears to be in great condition. Keep up the good work!"
                  : `High confidence of ${result.diseaseName} detected. Immediate attention recommended.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DiagnosisResult;
