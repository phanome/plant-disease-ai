import React from 'react';
import { HelpCircle, Stethoscope, Droplet, Shield, AlertCircle } from 'lucide-react';
import './InsightsPanel.css';

// ── Per-disease data table ─────────────────────────────────────────────────
// Keys match the raw prediction strings from the backend CLASSES list.
const DISEASE_DATA = {
  Kalanchoe_Web_Blight: {
    cause: [
      'Caused by the soil-borne fungus Rhizoctonia solani.',
      'Thrives in warm (25–30 °C), humid conditions with poor air circulation.',
      'Spreads rapidly via infected soil, water splash, and contaminated tools.',
    ],
    symptoms: [
      'Fine white or brown spider-web-like mycelium on leaf surfaces.',
      'Irregular water-soaked, then brown, collapsing lesions.',
      'Sudden blighting of entire stems in high humidity.',
    ],
    treatment: [
      'Remove and destroy all infected plant material immediately.',
      'Apply a copper-based or thiophanate-methyl fungicide.',
      'Drench the soil with carbendazim solution to stop root spread.',
    ],
    prevention: [
      'Ensure good spacing and air circulation between plants.',
      'Avoid overhead watering — water at the base.',
      'Sterilise pots and tools before reuse.',
    ],
  },

  Kalanchoe_Yellow: {
    cause: [
      'Nitrogen or iron deficiency causing chlorosis.',
      'Overwatering leading to root rot, restricting nutrient uptake.',
      'Also triggered by insufficient light or viral infection.',
    ],
    symptoms: [
      'Uniform yellowing starting with older (lower) leaves first.',
      'Pale green to yellow coloration across the entire leaf blade.',
      'Stunted stem growth and smaller new leaves.',
    ],
    treatment: [
      'Test soil and apply a balanced fertiliser (NPK 10-10-10).',
      'If overwatered, reduce irrigation and repot with fresh well-draining mix.',
      'Apply chelated iron foliar spray if interveinal yellowing is present.',
    ],
    prevention: [
      'Follow a regular fertilisation schedule (every 3–4 weeks in the growing season).',
      'Use a well-draining cactus/succulent potting mix.',
      'Ensure the plant receives bright indirect light for at least 4 hours daily.',
    ],
  },

  Kalanchoe_Yellow_Blight: {
    cause: [
      'Combined infection by Alternaria or Cercospora fungi alongside nutrient stress.',
      'Wet, mild weather (20–25 °C) accelerates spore germination and spread.',
    ],
    symptoms: [
      'Yellow spots with distinct dark brown to black margins on leaves.',
      'Spots enlarge and merge, creating large blighted areas.',
      'Premature yellowing and leaf drop under severe infection.',
    ],
    treatment: [
      'Remove all blighted leaves and dispose of them (do not compost).',
      'Spray with mancozeb or chlorothalonil-based fungicide every 7–10 days.',
      'Supplement with a balanced foliar feed to reduce nutrient stress.',
    ],
    prevention: [
      'Keep leaves dry — water only at the base.',
      'Inspect plants regularly and remove early-stage spots promptly.',
      'Rotate display positions to avoid pathogen build-up in one spot.',
    ],
  },

  Neem_Spot: {
    cause: [
      'Caused by Cercospora or Colletotrichum species (leaf spot fungi).',
      'Spores spread via rain splash and windborne conidia during wet seasons.',
    ],
    symptoms: [
      'Small, circular to irregular dark brown or black spots on leaves.',
      'Yellow halo visible around each spot.',
      'Under heavy infection, spots merge causing large necrotic areas.',
    ],
    treatment: [
      'Apply Bordeaux mixture (copper sulphate + lime) or mancozeb spray.',
      'Prune and destroy heavily infected branches.',
      'Repeat spray at 14-day intervals through the rainy season.',
    ],
    prevention: [
      'Avoid overhead irrigation — use drip irrigation or water at the base.',
      'Rake and remove fallen infected leaves regularly.',
      'Apply a preventive protective fungicide spray at the start of the monsoon.',
    ],
  },

  Neem_Web_Blight: {
    cause: [
      'Rhizoctonia solani fungal pathogen common in tropical soils.',
      'Infection peaks during monsoon with sustained high humidity (>80%).',
    ],
    symptoms: [
      'Water-soaked lesions on leaves and stems that rapidly turn brown.',
      'Characteristic white cotton-like mycelium webs visible on leaf surfaces.',
      'Rapid blighting of entire branches during prolonged wet spells.',
    ],
    treatment: [
      'Apply carbendazim (0.1%) or copper oxychloride spray immediately.',
      'Remove and burn heavily infected branches to reduce inoculum.',
      'Improve canopy airflow by selective pruning.',
    ],
    prevention: [
      'Thin the canopy annually to reduce humidity within the tree.',
      'Ensure good soil drainage — avoid waterlogging around the base.',
      'Apply protective fungicide before and during the rainy season.',
    ],
  },

  Neem_Yellow: {
    cause: [
      'Micronutrient deficiency — particularly iron, manganese, or zinc — often in alkaline soils.',
      'Phytoplasma infection transmitted by leafhoppers also causes systemic yellowing.',
    ],
    symptoms: [
      'Interveinal chlorosis: leaf tissue turns yellow while veins stay green.',
      'Younger leaves affected first (iron deficiency pattern).',
      'Overall pale, washed-out appearance of the canopy.',
    ],
    treatment: [
      'Apply chelated iron (Fe-EDTA) or a micronutrient foliar spray.',
      'If soil pH is above 7.5, acidify with sulphur or ammonium sulphate.',
      'Apply zinc sulphate to the soil if zinc deficiency is confirmed.',
    ],
    prevention: [
      'Maintain soil pH between 5.5 and 7.0 with regular testing.',
      'Use a balanced fertiliser that includes trace elements.',
      'Control leafhopper populations with neem-based insecticide spray.',
    ],
  },

  Tulsi_Downy_Mildew: {
    cause: [
      'Caused by Peronospora belbahrii — an oomycete (water mold), not a true fungus.',
      'Thrives in cool (15–20 °C), moist conditions with high relative humidity.',
      'Spreads extremely rapidly; can devastate crops within days.',
    ],
    symptoms: [
      'Yellowing of the upper leaf surface in irregular patches.',
      'Corresponding gray-purple downy sporulation on the leaf underside.',
      'Rapid wilting and collapse of leaves in humid weather.',
    ],
    treatment: [
      'Remove infected plants or severely infected stems immediately to limit spread.',
      'Apply metalaxyl + mancozeb (Ridomil Gold) fungicide — most effective against oomycetes.',
      'Avoid wetting foliage; switch to drip irrigation.',
    ],
    prevention: [
      'Grow resistant Tulsi varieties where available.',
      'Ensure wide plant spacing (30–40 cm) for airflow.',
      'Never water in the evening — moist overnight leaves are prime infection sites.',
    ],
  },

  Tulsi_Web_Blight: {
    cause: [
      'Rhizoctonia solani infecting stems and leaves, especially severe in waterlogged conditions.',
      'Monsoon season and dense planting greatly increase infection risk.',
    ],
    symptoms: [
      'Brown water-soaked patches on stems and leaves.',
      'Visible fine white mycelial web on leaf and stem surfaces.',
      'Rapid wilting and collapse of affected stems.',
    ],
    treatment: [
      'Drench the root zone with carbendazim (0.1%) solution.',
      'Remove and destroy affected stems and leaves promptly.',
      'Apply contact fungicide (mancozeb) as a protective foliar spray.',
    ],
    prevention: [
      'Use raised beds to prevent waterlogging.',
      'Maintain plant spacing of at least 25–30 cm.',
      'Reduce irrigation frequency during and after heavy rains.',
    ],
  },

  Tulsi_Yellow_Spot: {
    cause: [
      'Primary cause: Alternaria alternata fungus producing circular lesions.',
      'Secondary cause: Viral mosaic infection transmitted by aphids and thrips.',
    ],
    symptoms: [
      'Yellow, circular spots on leaves — may develop dark necrotic centres.',
      'Distorted or puckered leaves if caused by viral origin.',
      'Spots scattered across older leaves first, progressing upward.',
    ],
    treatment: [
      'Spray neem oil (5 ml/L) for combined fungal and insect-vector control.',
      'If fungal: apply copper-based fungicide every 10 days until symptoms subside.',
      'Manage aphids/thrips with insecticidal soap or spinosad spray.',
    ],
    prevention: [
      'Control insect vectors (aphids, thrips) proactively with neem spray.',
      'Remove and dispose of heavily spotted leaves to reduce spore load.',
      'Keep surrounding weeds clear — they harbour insect vectors.',
    ],
  },
};

// Fallback shown if the key is somehow not in the table
const FALLBACK = {
  cause:      ['Specific cause data not available for this disease.'],
  symptoms:   ['Please consult a local agronomist for precise symptom identification.'],
  treatment:  ['Remove visibly infected plant parts and consult a plant disease specialist.'],
  prevention: ['Maintain good plant hygiene, proper spacing, and avoid overwatering.'],
};

// ── Component ─────────────────────────────────────────────────────────────────
const InsightsPanel = ({ predictionKey, diseaseName }) => {
  if (!diseaseName || diseaseName.toLowerCase() === 'healthy') return null;

  const data = DISEASE_DATA[predictionKey] ?? FALLBACK;
  const isFallback = !DISEASE_DATA[predictionKey];

  return (
    <section className="insights-section animate-fade-in" style={{ animationDelay: '0.2s' }}>
      <div className="content-container">
        <h2 className="section-title text-center">Disease Insights</h2>
        <p className="section-subtitle text-center">
          Actionable information specific to <strong>{diseaseName}</strong>.
        </p>

        {isFallback && (
          <div className="fallback-notice">
            <AlertCircle size={16} />
            <span>Detailed data for this disease is not yet in our database. General guidance is shown below.</span>
          </div>
        )}

        <div className="insights-grid">
          {/* Cause */}
          <div className="card insight-card">
            <div className="insight-icon-wrapper cause-icon">
              <HelpCircle size={24} />
            </div>
            <h3 className="insight-title">Cause of Disease</h3>
            <ul className="insight-list">
              {data.cause.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>

          {/* Symptoms */}
          <div className="card insight-card">
            <div className="insight-icon-wrapper symptoms-icon">
              <Stethoscope size={24} />
            </div>
            <h3 className="insight-title">Symptoms</h3>
            <ul className="insight-list">
              {data.symptoms.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>

          {/* Treatment */}
          <div className="card insight-card">
            <div className="insight-icon-wrapper treatment-icon">
              <Droplet size={24} />
            </div>
            <h3 className="insight-title">Treatment Suggestions</h3>
            <ul className="insight-list">
              {data.treatment.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>

          {/* Prevention */}
          <div className="card insight-card">
            <div className="insight-icon-wrapper prevention-icon">
              <Shield size={24} />
            </div>
            <h3 className="insight-title">Prevention Tips</h3>
            <ul className="insight-list">
              {data.prevention.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InsightsPanel;
