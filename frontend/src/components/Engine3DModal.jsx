import React from 'react';
import './Engine3DModal.css';

const SKETCHFAB_EMBED_URL = 'https://sketchfab.com/models/14831eae5a474141a81fc03b250d0b2f/embed?autostart=1&preload=1&transparent=1&ui_infos=0&ui_controls=0&ui_watermark=0&ui_stop=0&ui_help=0&ui_settings=0&ui_inspector=0&ui_annotations=0&ui_vr=0&ui_hint=0';

const WARNING_FAULTS = new Set([
    'Fuel Injection Fault',
    'Cooling System Fault',
    'Air Intake Restriction',
    'Turbocharger Fault'
]);

const FAULT_MAP = {
    Normal: {
        subsystem: 'Whole engine',
        zone: 'All monitored systems',
        summary: 'Telemetry is within the expected operating envelope.',
        drivers: ['Shaft_RPM', 'Engine_Load', 'Fuel_Flow']
    },
    'Fuel Injection Fault': {
        subsystem: 'Fuel rail and injectors',
        zone: 'Fuel delivery side',
        summary: 'Fuel delivery is the primary diagnostic area for this fault.',
        drivers: ['Fuel_Flow', 'Engine_Load', 'Shaft_RPM']
    },
    'Cooling System Fault': {
        subsystem: 'Cooling and cylinder pressure loop',
        zone: 'Cylinder block thermal path',
        summary: 'Thermal regulation and cylinder pressure require inspection.',
        drivers: ['Cylinder1_Pressure', 'Cylinder2_Pressure', 'Cylinder3_Pressure', 'Cylinder4_Pressure']
    },
    'Turbocharger Fault': {
        subsystem: 'Turbocharger and air charge path',
        zone: 'Air induction side',
        summary: 'Boost pressure and load behavior point toward the turbocharger path.',
        drivers: ['Air_Pressure', 'Engine_Load', 'Shaft_RPM']
    },
    'Bearing Wear': {
        subsystem: 'Shaft bearings',
        zone: 'Rotating assembly',
        summary: 'Lateral vibration suggests wear around the shaft support area.',
        drivers: ['Vibration_X', 'Vibration_Y', 'Shaft_RPM']
    },
    'Lubrication Oil Degradation': {
        subsystem: 'Lubrication circuit',
        zone: 'Oil gallery and sump',
        summary: 'Oil temperature and pressure indicate lubrication quality risk.',
        drivers: ['Oil_Temp', 'Oil_Pressure', 'Engine_Load']
    },
    'Air Intake Restriction': {
        subsystem: 'Air intake path',
        zone: 'Compressor inlet and filter',
        summary: 'Reduced air pressure indicates intake flow restriction.',
        drivers: ['Air_Pressure', 'Fuel_Flow', 'Engine_Load']
    },
    'Vibration Anomaly': {
        subsystem: 'Engine block vibration path',
        zone: 'Block and mounts',
        summary: 'High vibration readings indicate a mechanical stability issue.',
        drivers: ['Vibration_Z', 'Vibration_X', 'Vibration_Y']
    }
};

const SAFE_RANGES = {
    Shaft_RPM: { min: 850, max: 1100, label: 'Shaft RPM', unit: 'rpm' },
    Engine_Load: { min: 40, max: 100, label: 'Engine Load', unit: '%' },
    Fuel_Flow: { min: 100, max: 170, label: 'Fuel Flow', unit: 'L/h' },
    Air_Pressure: { min: 1.0, max: 1.5, label: 'Air Pressure', unit: 'bar' },
    Oil_Temp: { min: 60, max: 95, label: 'Oil Temp', unit: 'C' },
    Oil_Pressure: { min: 2.5, max: 4.5, label: 'Oil Pressure', unit: 'bar' },
    Vibration_X: { min: 0, max: 0.1, label: 'Vibration X', unit: 'mm/s' },
    Vibration_Y: { min: 0, max: 0.1, label: 'Vibration Y', unit: 'mm/s' },
    Vibration_Z: { min: 0, max: 0.1, label: 'Vibration Z', unit: 'mm/s' },
    Cylinder1_Pressure: { min: 130, max: 160, label: 'Cylinder 1 Pressure', unit: 'bar' },
    Cylinder2_Pressure: { min: 130, max: 160, label: 'Cylinder 2 Pressure', unit: 'bar' },
    Cylinder3_Pressure: { min: 130, max: 160, label: 'Cylinder 3 Pressure', unit: 'bar' },
    Cylinder4_Pressure: { min: 130, max: 160, label: 'Cylinder 4 Pressure', unit: 'bar' },
    Cylinder1_Exhaust_Temp: { min: 350, max: 500, label: 'Cylinder 1 Exhaust', unit: 'C' },
    Cylinder2_Exhaust_Temp: { min: 350, max: 500, label: 'Cylinder 2 Exhaust', unit: 'C' },
    Cylinder3_Exhaust_Temp: { min: 350, max: 500, label: 'Cylinder 3 Exhaust', unit: 'C' },
    Cylinder4_Exhaust_Temp: { min: 350, max: 500, label: 'Cylinder 4 Exhaust', unit: 'C' }
};

const getSeverity = (predictionLabel) => {
    if (!predictionLabel) return 'standby';
    if (predictionLabel === 'Normal') return 'normal';
    if (WARNING_FAULTS.has(predictionLabel)) return 'warning';
    return 'critical';
};

const formatFeatureName = (feature) => feature.replaceAll('_', ' ');

const formatSensorValue = (value) => {
    if (typeof value !== 'number' || Number.isNaN(value)) return value;
    return Number.isInteger(value) ? value.toString() : value.toFixed(2);
};

const getTopShapDrivers = (shapValues) => {
    if (!shapValues || Object.keys(shapValues).length === 0) return [];

    return Object.entries(shapValues)
        .map(([feature, value]) => ({
            feature,
            value: Number(value),
            absValue: Math.abs(Number(value))
        }))
        .filter((entry) => Number.isFinite(entry.value))
        .sort((a, b) => b.absValue - a.absValue)
        .slice(0, 5);
};

const getOutOfRangeSensors = (sensorValues) => {
    if (!sensorValues || Object.keys(sensorValues).length === 0) return [];

    return Object.entries(SAFE_RANGES)
        .map(([key, range]) => {
            const value = Number(sensorValues[key]);
            if (!Number.isFinite(value) || (value >= range.min && value <= range.max)) {
                return null;
            }

            return {
                key,
                label: range.label,
                value,
                unit: range.unit,
                direction: value < range.min ? 'LOW' : 'HIGH'
            };
        })
        .filter(Boolean)
        .slice(0, 4);
};

const EngineFaultViewer = ({ predictionLabel, probabilities, sensorValues, shapValues }) => {
    const severity = getSeverity(predictionLabel);
    const faultProfile = FAULT_MAP[predictionLabel] || {
        subsystem: 'Unmapped subsystem',
        zone: 'Model diagnosis',
        summary: 'AIMS has classified this state, but no subsystem map exists yet.',
        drivers: []
    };
    const confidence = predictionLabel && probabilities?.[predictionLabel]
        ? `${(probabilities[predictionLabel] * 100).toFixed(1)}%`
        : 'Awaiting prediction';
    const topDrivers = getTopShapDrivers(shapValues);
    const rangeAlerts = getOutOfRangeSensors(sensorValues);
    const driverList = topDrivers.length > 0
        ? topDrivers
        : faultProfile.drivers.map((feature) => ({ feature, value: null }));

    return (
        <div className={`engine-fault-viewer ${severity}`}>
            <div className="engine-frame">
                <iframe
                    title="Marine engine 3D diagnostic model"
                    className="engine-iframe"
                    frameBorder="0"
                    allowFullScreen
                    mozallowfullscreen="true"
                    webkitallowfullscreen="true"
                    allow="autoplay; fullscreen; xr-spatial-tracking"
                    xr-spatial-tracking="true"
                    execution-while-out-of-viewport="true"
                    execution-while-not-rendered="true"
                    web-share="true"
                    src={SKETCHFAB_EMBED_URL}
                />

                <div className="engine-zone-marker" aria-hidden="true">
                    <span className="zone-pulse"></span>
                    <span className="zone-label">{faultProfile.zone}</span>
                </div>
            </div>

            <aside className="engine-diagnostic-overlay" aria-label="3D engine diagnostic overlay">
                <div className="engine-overlay-header">
                    <span className="engine-state-label">{severity.toUpperCase()}</span>
                    <span className="engine-confidence">{confidence}</span>
                </div>

                <div className="engine-fault-title">
                    {predictionLabel || 'Telemetry standby'}
                </div>

                <div className="engine-subsystem">
                    <span>Subsystem</span>
                    <strong>{predictionLabel ? faultProfile.subsystem : 'Awaiting analysis'}</strong>
                </div>

                <p className="engine-summary">
                    {predictionLabel
                        ? faultProfile.summary
                        : 'Run a prediction to connect sensor telemetry to this engine model.'}
                </p>

                <div className="engine-overlay-section">
                    <h3>Primary drivers</h3>
                    <div className="engine-driver-list">
                        {driverList.map((driver) => (
                            <div key={driver.feature} className="engine-driver-row">
                                <span>{formatFeatureName(driver.feature)}</span>
                                <strong>{driver.value === null ? 'mapped' : driver.value.toFixed(3)}</strong>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="engine-overlay-section">
                    <h3>Range alerts</h3>
                    {rangeAlerts.length > 0 ? (
                        <div className="engine-alert-list">
                            {rangeAlerts.map((alert) => (
                                <div key={alert.key} className="engine-alert-row">
                                    <span>{alert.label}</span>
                                    <strong>{alert.direction} {formatSensorValue(alert.value)} {alert.unit}</strong>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="engine-muted">No mapped sensor is outside its safe range.</p>
                    )}
                </div>
            </aside>
        </div>
    );
};

const Engine3DModal = ({ isOpen, onClose, predictionLabel, probabilities, sensorValues, shapValues }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay engine-modal-overlay" onClick={onClose}>
            <div className="engine-modal" onClick={(event) => event.stopPropagation()}>
                <div className="modal-header engine-modal-header">
                    <h2>3D ENGINE DIAGNOSTIC</h2>
                    <button className="modal-close-btn" onClick={onClose} aria-label="Close 3D engine diagnostic">
                        Close [x]
                    </button>
                </div>
                <div className="engine-modal-body">
                    <EngineFaultViewer
                        predictionLabel={predictionLabel}
                        probabilities={probabilities}
                        sensorValues={sensorValues}
                        shapValues={shapValues}
                    />
                </div>
            </div>
        </div>
    );
};

export { EngineFaultViewer, getSeverity, getTopShapDrivers, getOutOfRangeSensors };
export default Engine3DModal;
