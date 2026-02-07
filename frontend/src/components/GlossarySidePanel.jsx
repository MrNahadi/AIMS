import React from 'react';
import './GlossarySidePanel.css';

const GlossarySidePanel = ({ isOpen, onClose }) => {
    return (
        <>
            {/* Backdrop */}
            <div
                className={`glossary-backdrop ${isOpen ? 'open' : ''}`}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Side Panel */}
            <div
                className={`glossary-panel ${isOpen ? 'open' : ''}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="glossary-title"
            >
                <div className="glossary-header">
                    <div className="glossary-title-block">
                        <h2 id="glossary-title">SYSTEM DATA BANK</h2>
                        <span className="glossary-subtitle">REFERENCE LIBRARY // V.2.4</span>
                    </div>
                    <button className="close-panel-btn" onClick={onClose} aria-label="Close Data Bank">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>

                <div className="glossary-content-scroll">
                    {/* ID: PRED-01 */}
                    <div className="glossary-section">
                        <div className="section-header">
                            <div className="section-icon">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <line x1="22" y1="12" x2="18" y2="12"></line>
                                    <line x1="6" y1="12" x2="2" y2="12"></line>
                                    <line x1="12" y1="6" x2="12" y2="2"></line>
                                    <line x1="12" y1="22" x2="12" y2="18"></line>
                                </svg>
                            </div>
                            <h3>FAULT PREDICTION PROTOCOLS</h3>
                        </div>
                        <div className="section-body">
                            <p>
                                The AIMS Neural Network analyzes real-time telemetry to forecast system anomalies.
                                Confidence intervals indicate probability mass of the predicted state.
                            </p>
                            <ul className="tech-list">
                                <li>
                                    <span className="tech-label">NORMAL</span>
                                    <span className="tech-desc">System operating within nominal parameters.</span>
                                </li>
                                <li>
                                    <span className="tech-label">INJECTION_FAIL</span>
                                    <span className="tech-desc">Fuel delivery pressure/timing deviation.</span>
                                </li>
                                <li>
                                    <span className="tech-label">COOLANT_LOSS</span>
                                    <span className="tech-desc">Thermal regulation subsystem inefficiency.</span>
                                </li>
                                <li>
                                    <span className="tech-label">TURBO_STALL</span>
                                    <span className="tech-desc">Compressor aerodynamic instability.</span>
                                </li>
                                <li>
                                    <span className="tech-label">BEARING_WEAR</span>
                                    <span className="tech-desc">Tribological degradation of main/rod bearings.</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* ID: SHAP-02 */}
                    <div className="glossary-section">
                        <div className="section-header">
                            <div className="section-icon">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                                    <line x1="8" y1="21" x2="16" y2="21"></line>
                                    <line x1="12" y1="17" x2="12" y2="21"></line>
                                </svg>
                            </div>
                            <h3>EXPLAINABILITY MATRIX (SHAP)</h3>
                        </div>
                        <div className="section-body">
                            <p>
                                SHapley Additive exPlanations quantify feature contribution to the model output.
                            </p>
                            <ul className="tech-list">
                                <li>
                                    <span className="tech-item-marker positive">+</span>
                                    <span className="tech-desc">Increases fault probability (Risk Factor)</span>
                                </li>
                                <li>
                                    <span className="tech-item-marker negative">-</span>
                                    <span className="tech-desc">Decreases fault probability (Stabilizing Factor)</span>
                                </li>
                                <li>
                                    <span className="tech-item-marker">MAG</span>
                                    <span className="tech-desc">Absolute magnitude indicates impact strength.</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* ID: SENS-03 */}
                    <div className="glossary-section">
                        <div className="section-header">
                            <div className="section-icon">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <path d="M2 15h10"></path>
                                    <path d="M9 18l3-3-3-3"></path>
                                </svg>
                            </div>
                            <h3>TELEMETRY PARAMETERS</h3>
                        </div>
                        <div className="section-body">
                            <div className="param-grid">
                                <div className="param-item">
                                    <span className="param-code">RPM_SHAFT</span>
                                    <span className="param-name">Main Shaft Speed</span>
                                </div>
                                <div className="param-item">
                                    <span className="param-code">ENG_LOAD</span>
                                    <span className="param-name">Output Load %</span>
                                </div>
                                <div className="param-item">
                                    <span className="param-code">OIL_TEMP</span>
                                    <span className="param-name">Lubricant Temp</span>
                                </div>
                                <div className="param-item">
                                    <span className="param-code">VIB_XYZ</span>
                                    <span className="param-name">3-Axis Vibration</span>
                                </div>
                                <div className="param-item">
                                    <span className="param-code">CYL_P_MAX</span>
                                    <span className="param-name">Peak Cyl Pressure</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="glossary-footer">
                    <div className="footer-status">
                        <span className="status-dot"></span>
                        SYSTEM ONLINE
                    </div>
                    <div className="footer-id">ID: 884-XJ-99</div>
                </div>
            </div>
        </>
    );
};

export default GlossarySidePanel;
