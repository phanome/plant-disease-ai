import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import UploadSection from './components/UploadSection';
import DiagnosisResult from './components/DiagnosisResult';
import InsightsPanel from './components/InsightsPanel';
import Footer from './components/Footer';
import './App.css';

function App() {
  const [isAnalyzing, setIsAnalyzing]   = useState(false);
  const [result, setResult]             = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);

  const handleAnalyze = async (file, previewUrl) => {
    setIsAnalyzing(true);
    setUploadedImage(previewUrl);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${import.meta.env.VITE_API_URL}/predict`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `API error: ${response.statusText}`);
      }

      const data = await response.json();

      // ── Out-of-scope: model wasn't confident enough ─────────────────────
      if (data.is_out_of_scope) {
        setResult({
          isOutOfScope: true,
          confidence:   data.confidence,
          message:      data.message,
        });
      } else {
        // Parse "Tulsi_Downy_Mildew" → plant="Tulsi (Holy Basil)", disease="Downy Mildew"
        const parts   = data.prediction.split('_');
        const plant   = parts[0] === 'Tulsi' ? 'Tulsi (Holy Basil)' : parts[0];
        const disease = parts.slice(1).join(' ');

        setResult({
          isOutOfScope:   false,
          plantName:      plant,
          diseaseName:    disease,
          predictionKey:  data.prediction,   // e.g. "Kalanchoe_Web_Blight"
          confidence:     data.confidence,   // already rounded (e.g. 87.3)
          gradcamHeatmap: data.gradcam_heatmap ?? null,
        });
      }

      // Scroll results into view
      setTimeout(() => {
        window.scrollBy({ top: window.innerHeight * 0.6, behavior: 'smooth' });
      }, 100);

    } catch (error) {
      console.error('Error analyzing image:', error);
      setResult({
        isOutOfScope: true,
        confidence:   0,
        message:      `Could not connect to the backend: ${error.message}`,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="app-wrapper">
      <Navbar />

      <main className="main-content">
        <Hero />

        <UploadSection
          onAnalyze={handleAnalyze}
          isAnalyzing={isAnalyzing}
        />

        {result && (
          <div className="results-container animate-fade-in">
            <DiagnosisResult
              result={result}
              originalImage={uploadedImage}
            />
            {/* Only show insights for confirmed disease predictions */}
            {!result.isOutOfScope && result.diseaseName?.toLowerCase() !== 'healthy' && (
              <InsightsPanel predictionKey={result.predictionKey} diseaseName={result.diseaseName} />
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;
