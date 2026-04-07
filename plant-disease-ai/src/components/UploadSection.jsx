import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import './UploadSection.css';

const UploadSection = ({ onAnalyze, isAnalyzing }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    if (!file.type.match('image.*')) return;
    setSelectedFile(file);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const removeFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const submitAnalysis = () => {
    if (selectedFile) {
      onAnalyze(selectedFile, previewUrl);
    }
  };

  return (
    <section className="upload-section animate-fade-in">
      <div className="content-container">
        <div className="upload-wrapper">
          <div className="card glass-panel upload-card">
            
            {!selectedFile ? (
              <div 
                className={`drop-zone ${dragActive ? 'active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
              >
                <input 
                  ref={inputRef}
                  type="file" 
                  accept="image/*" 
                  onChange={handleChange}
                  className="file-input"
                />
                <div className="drop-zone-content">
                  <div className="icon-container">
                    <UploadCloud size={48} className="upload-icon" />
                  </div>
                  <h3>Drag & Drop your leaf image here</h3>
                  <p>or click to browse from your device</p>
                  <div className="supported-formats">
                    Supports: JPG, PNG, WEBP
                  </div>
                </div>
              </div>
            ) : (
              <div className="preview-container">
                <div className="preview-header">
                  <div className="file-info">
                    <ImageIcon size={20} className="file-icon" />
                    <span className="file-name">{selectedFile.name}</span>
                  </div>
                  <button 
                    className="btn-icon" 
                    onClick={removeFile}
                    disabled={isAnalyzing}
                    aria-label="Remove image"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="image-preview-wrapper">
                  <img src={previewUrl} alt="Leaf preview" className="preview-image" />
                  {isAnalyzing && (
                    <div className="analyzing-overlay">
                      <Loader2 size={48} className="animate-spin analyzing-icon" />
                      <p className="analyzing-text">AI is analyzing the leaf...</p>
                      <div className="scanning-line"></div>
                    </div>
                  )}
                </div>
                
                <div className="preview-actions">
                  <button 
                    className="btn btn-primary btn-lg analyze-btn" 
                    onClick={submitAnalysis}
                    disabled={isAnalyzing}
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      'Analyze Leaf'
                    )}
                  </button>
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </section>
  );
};

export default UploadSection;
