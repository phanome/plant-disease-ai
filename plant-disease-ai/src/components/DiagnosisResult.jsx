import React from 'react';
import { Activity, ShieldCheck, AlertTriangle, ScanLine, SearchX } from 'lucide-react';
import './DiagnosisResult.css';

// ── Out-of-scope card ──────────────────────────────────────────────────────
const OutOfScopeCard = ({ confidence, message }) => (
  <section className="result-section animate-fade-in">
    <div className="content-container">
      <h2 className="section-title text-center">Analysis Result</h2>
      <div className="out-of-scope-card card">
        <div className="oos-icon-wrapper">
          <SearchX size={52} />
        </div>
        <h3 className="oos-title">Image Not Recognised</h3>
        <p className="oos-message">{message}</p>
        {confidence > 0 && (
          <span className="oos-confidence-badge">
            Best guess confidence: {confidence}%
          </span>
        )}
        <p className="oos-hint">
          Please upload a clear, close-up photo of a <strong>Kalanchoe</strong>,{' '}
          <strong>Neem</strong>, or <strong>Tulsi</strong> leaf.
        </p>
      </div>
    </div>
  </section>
);

// ── Main diagnosis card ────────────────────────────────────────────────────
const DiagnosisResult = ({ result, originalImage }) => {
  if (!result) return null;

  // Delegate to out-of-scope view
  if (result.isOutOfScope) {
    return <OutOfScopeCard confidence={result.confidence} message={result.message} />;
  }

  const isHealthy = result.diseaseName?.toLowerCase() === 'healthy';

  return (
    <section className="result-section animate-fade-in">
      <div className="content-container">
        <h2 className="section-title text-center">Analysis Result</h2>

        <div className="result-grid">
          {/* ── Grad-CAM / AI Focus Area ── */}
          <div className="card visualization-card">
            <div className="card-header">
              <ScanLine className="header-icon" />
              <h3>AI Focus Area</h3>
              {result.gradcamHeatmap && (
                <span className="gradcam-badge">Grad-CAM</span>
              )}
            </div>

            <div className="heatmap-container">
              {/* Base image */}
              <img src={originalImage} alt="Original Leaf" className="base-image" />

              {/* Real Grad-CAM heatmap returned by the backend */}
              {result.gradcamHeatmap && !isHealthy && (
                <img
                  src={result.gradcamHeatmap}
                  alt="Grad-CAM saliency heatmap"
                  className="gradcam-overlay"
                />
              )}
            </div>

            <p className="viz-caption">
              {isHealthy
                ? 'No disease patterns detected by the AI.'
                : result.gradcamHeatmap
                  ? 'Grad-CAM highlights the exact regions the model used to make this diagnosis.'
                  : 'Heatmap unavailable for this model architecture.'}
            </p>
          </div>

          {/* ── Diagnosis metrics ── */}
          <div className="card diagnosis-card">
            <div className="diagnosis-header">
              <span className="plant-badge">{result.plantName}</span>
              <div className={`confidence-score ${result.confidence >= 80 ? 'conf-high' : 'conf-medium'}`}>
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
                  ? 'Your plant appears to be in great condition. Keep up the good work!'
                  : `${result.confidence}% confidence of ${result.diseaseName} detected. Immediate attention recommended.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DiagnosisResult;
