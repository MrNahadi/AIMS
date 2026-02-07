import React from 'react';
import ExplainabilityDisplay from './ExplainabilityDisplay';
import './ExplainabilityModal.css';

const ExplainabilityModal = ({ isOpen, onClose, shapValues }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="explainability-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>EXPLAINABILITY MATRIX</h2>
                    <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">
                        Close [x]
                    </button>
                </div>
                <div className="modal-body">
                    <ExplainabilityDisplay shapValues={shapValues} />
                </div>
            </div>
        </div>
    );
};

export default ExplainabilityModal;
