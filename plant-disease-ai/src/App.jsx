import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import UploadSection from './components/UploadSection';
import DiagnosisResult from './components/DiagnosisResult';
import InsightsPanel from './components/InsightsPanel';
import Footer from './components/Footer';
import './App.css';

function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);

  const handleAnalyze = async (file, previewUrl) => {
    setIsAnalyzing(true);
    setUploadedImage(previewUrl);
    setResult(null); // Reset previous result during analysis
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `API error: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Parse the output class, e.g. "Tulsi_Downy_Mildew" -> "Tulsi", "Downy Mildew"
      const parts = data.prediction.split('_');
      const plant = parts[0] === 'Tulsi' ? 'Tulsi (Holy Basil)' : parts[0];
      const disease = parts.slice(1).join(' ');
      
      setResult({
        plantName: plant,
        diseaseName: disease,
        confidence: Math.round(data.confidence * 100)
      });
      
      // Scroll down slightly to make results visible
      setTimeout(() => {
        window.scrollBy({
          top: window.innerHeight * 0.6,
          behavior: 'smooth'
        });
      }, 100);
      
    } catch (error) {
      console.error('Error analyzing image:', error);
      alert('Error connecting to backend: ' + error.message);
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
            <InsightsPanel diseaseName={result.diseaseName} />
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
}

export default App;
