# 🌿 Plant Disease AI 

A full-stack application that leverages Machine Learning to predict plant diseases from leaf imagery. It features a React/Vite frontend and a FastAPI backend with integrated Explainable AI (Grad-CAM heatmaps).

## Features
- **Disease Prediction:** Classifies diseases across species like Kalanchoe, Neem, and Tulsi.
- **Explainable AI (Grad-CAM):** Visually highlights the exact leaf regions the AI focused on.
- **Out-of-Scope Detection:** Rejects unrecognizable images via a tuneable confidence threshold.
- **Rate Limiting & Security:** Per-IP rate limiting and restrictive CORS policies.

---

## 🚀 Setup Instructions

### 1. Backend Setup

The backend requires Python 3.10+ and uses FastAPI and TensorFlow.

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Configuration:**
Copy the environment template and edit `.env`:
```bash
cp .env.example .env
```
Ensure that `MODEL_PATH` in `.env` points to your trained `.h5` model file.

**Run the server:**
```bash
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend Setup

The frontend is built with React and Vite.

```bash
cd plant-disease-ai
npm install
```

**Configuration:**
Copy the environment template and ensure the backend URL is correct:
```bash
cp .env.example .env
```

**Run the development server:**
```bash
npm run dev
```

Visit `http://localhost:5173` in your browser.
