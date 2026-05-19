import React, { useState } from 'react';
import SensorInputForm from './components/SensorInputForm';
import PredictionDisplay from './components/PredictionDisplay';
import SystemHealthRadar from './components/SystemHealthRadar';
import MaintenanceRecommendations from './components/MaintenanceRecommendations';
import GlossarySidePanel from './components/GlossarySidePanel';
import ExplainabilityModal from './components/ExplainabilityModal';
import Engine3DModal from './components/Engine3DModal';
import './App.css';

function App() {
    const [predictionLabel, setPredictionLabel] = useState(null);
    const [probabilities, setProbabilities] = useState(null);
    const [shapValues, setShapValues] = useState(null);
    const [sensorValues, setSensorValues] = useState(null);
    const [recommendations, setRecommendations] = useState(null);
    const [error, setError] = useState(null);
    const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
    const [isExplainabilityOpen, setIsExplainabilityOpen] = useState(false);
    const [isEngine3DOpen, setIsEngine3DOpen] = useState(false);

    const handlePredictionReceived = (predictionData, inputSensorValues) => {
        try {
            setPredictionLabel(predictionData.prediction_label);
            setProbabilities(predictionData.probabilities);
            setShapValues(predictionData.shap_values);
            setSensorValues(inputSensorValues);
            setRecommendations(null); // Reset recommendations on new prediction
            setError(null);
        } catch (err) {
            setError('Failed to process prediction response');
            console.error('Error processing prediction:', err);
        }
    };

    return (
        <div className="app">
            <header className="app-header">
                <div className="header-brand">
                    <div className="header-logo-container">
                        <img
                            src="/mahoraga-logo-black.svg"
                            alt="AIMS Logo"
                            className="header-logo"
                        />
                    </div>
                    <div className="header-title-block">
                        <div className="header-title">AIMS</div>
                    </div>
                </div>

                <div className="header-controls">
                    <div className="status-indicator">
                        <span className="status-dot"></span>
                        <span>SYSTEM ONLINE</span>
                    </div>
                    <button
                        className="header-tool-btn"
                        onClick={() => setIsEngine3DOpen(true)}
                        aria-label="Open 3D engine diagnostic"
                    >
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                            <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                            <line x1="12" y1="22.08" x2="12" y2="12"></line>
                        </svg>
                        3D ENGINE
                    </button>
                    <button
                        className="header-tool-btn data-bank-btn"
                        onClick={() => setIsGlossaryOpen(true)}
                        aria-label="Open Data Bank"
                    >
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                            <polyline points="10 9 9 9 8 9"></polyline>
                        </svg>
                        DATA BANK
                    </button>
                </div>
            </header>

            {error && (
                <div className="app-error">
                    <span className="error-icon">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    </span>
                    <span>{error}</span>
                </div>
            )}

            <div className="app-container">
                <div className="app-left">
                    <SensorInputForm onPredictionReceived={handlePredictionReceived} />
                </div>

                <div className="app-right">
                    <div className="dashboard-row">
                        <SystemHealthRadar sensorValues={sensorValues} />
                        <PredictionDisplay
                            probabilities={probabilities}
                            predictionLabel={predictionLabel}
                            sensorValues={sensorValues}
                            shapValues={shapValues}
                            recommendations={recommendations}
                            onViewDetails={() => setIsExplainabilityOpen(true)}
                            hasShapValues={!!shapValues}
                        />
                    </div>
                    <MaintenanceRecommendations
                        predictionLabel={predictionLabel}
                        sensorData={sensorValues}
                        shapValues={shapValues}
                        onRecommendationsReceived={setRecommendations}
                    />
                </div>
            </div>

            <GlossarySidePanel
                isOpen={isGlossaryOpen}
                onClose={() => setIsGlossaryOpen(false)}
            />

            <ExplainabilityModal
                isOpen={isExplainabilityOpen}
                onClose={() => setIsExplainabilityOpen(false)}
                shapValues={shapValues}
            />

            <Engine3DModal
                isOpen={isEngine3DOpen}
                onClose={() => setIsEngine3DOpen(false)}
                predictionLabel={predictionLabel}
                probabilities={probabilities}
                sensorValues={sensorValues}
                shapValues={shapValues}
            />
        </div>
    );
}

export default App;
