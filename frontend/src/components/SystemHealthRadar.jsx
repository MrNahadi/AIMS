import React from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import './SystemHealthRadar.css';

// Safe operating ranges for key sensors
const SAFE_RANGES = {
    Shaft_RPM: { min: 850, max: 1100, label: 'RPM' },
    Engine_Load: { min: 40, max: 100, label: 'Load (%)' },
    Fuel_Flow: { min: 100, max: 170, label: 'Fuel Flow' },
    Air_Pressure: { min: 1.0, max: 1.5, label: 'Air Press' },
    Oil_Temp: { min: 60, max: 95, label: 'Oil Temp' },
    Oil_Pressure: { min: 2.5, max: 4.5, label: 'Oil Press' },
    Vibration_X: { min: 0, max: 0.1, label: 'Vib X' },
    Vibration_Y: { min: 0, max: 0.1, label: 'Vib Y' },
    Vibration_Z: { min: 0, max: 0.1, label: 'Vib Z' },
    Avg_Exhaust_Temp: { min: 350, max: 500, label: 'Avg Exhaust' },
    Avg_Cylinder_Pressure: { min: 130, max: 160, label: 'Avg Cyl Press' }
};

const SystemHealthRadar = ({ sensorValues }) => {
    if (!sensorValues || Object.keys(sensorValues).length === 0) {
        return (
            <div className="system-health-radar">
                <h2>System Health Overview</h2>
                <div className="radar-empty-state">
                    <div className="radar-placeholder">
                        <svg viewBox="0 0 300 300" className="radar-ghost">
                            {/* Concentric polygon rings */}
                            {[120, 96, 72, 48, 24].map((r, i) => (
                                <polygon
                                    key={i}
                                    points={Array.from({ length: 6 }, (_, j) => {
                                        const angle = (Math.PI / 3) * j - Math.PI / 2;
                                        return `${150 + r * Math.cos(angle)},${150 + r * Math.sin(angle)}`;
                                    }).join(' ')}
                                    fill="none"
                                    stroke="#e5e5e5"
                                    strokeWidth="1"
                                />
                            ))}
                            {/* Axis lines */}
                            {Array.from({ length: 6 }, (_, i) => {
                                const angle = (Math.PI / 3) * i - Math.PI / 2;
                                return (
                                    <line
                                        key={`axis-${i}`}
                                        x1="150" y1="150"
                                        x2={150 + 120 * Math.cos(angle)}
                                        y2={150 + 120 * Math.sin(angle)}
                                        stroke="#eeeeee"
                                        strokeWidth="1"
                                    />
                                );
                            })}
                            {/* Sweeping radar line */}
                            <line
                                x1="150" y1="150"
                                x2="150" y2="30"
                                stroke="#ea2817"
                                strokeWidth="1.5"
                                className="radar-sweep-line"
                            />
                            {/* Center dot */}
                            <circle cx="150" cy="150" r="3" fill="#111111" />
                            <circle cx="150" cy="150" r="6" fill="none" stroke="#d0d0d0" strokeWidth="1" />
                            {/* Axis labels */}
                            {['RPM', 'Load', 'Fuel', 'Oil', 'Vib', 'Temp'].map((label, i) => {
                                const angle = (Math.PI / 3) * i - Math.PI / 2;
                                return (
                                    <text
                                        key={`label-${i}`}
                                        x={150 + 138 * Math.cos(angle)}
                                        y={150 + 138 * Math.sin(angle)}
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        fill="#888888"
                                        fontSize="9"
                                        fontFamily="JetBrains Mono"
                                    >
                                        {label}
                                    </text>
                                );
                            })}
                        </svg>
                    </div>
                    <div className="radar-empty-label">
                        <span className="radar-empty-icon">◎</span>
                        <span>Awaiting sensor telemetry</span>
                    </div>
                    <div className="radar-empty-params">
                        {Object.values(SAFE_RANGES).map((range, i) => (
                            <div key={i} className="ghost-param">
                                <span className="ghost-dot"></span>
                                <span className="ghost-label">{range.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // Calculate average exhaust temperature
    const avgExhaustTemp = (
        (sensorValues.Cylinder1_Exhaust_Temp || 0) +
        (sensorValues.Cylinder2_Exhaust_Temp || 0) +
        (sensorValues.Cylinder3_Exhaust_Temp || 0) +
        (sensorValues.Cylinder4_Exhaust_Temp || 0)
    ) / 4;

    // Calculate average cylinder pressure
    const avgCylinderPressure = (
        (sensorValues.Cylinder1_Pressure || 0) +
        (sensorValues.Cylinder2_Pressure || 0) +
        (sensorValues.Cylinder3_Pressure || 0) +
        (sensorValues.Cylinder4_Pressure || 0)
    ) / 4;

    // Normalize sensor values to 0-100 scale based on safe ranges
    const normalizeValue = (value, min, max) => {
        const normalized = ((value - min) / (max - min)) * 100;
        return Math.max(0, Math.min(100, normalized));
    };

    // Check if value is out of range
    const isOutOfRange = (value, min, max) => {
        return value < min || value > max;
    };

    // Build radar data from SAFE_RANGES
    const sensorLookup = {
        ...sensorValues,
        Avg_Exhaust_Temp: parseFloat(avgExhaustTemp.toFixed(1)),
        Avg_Cylinder_Pressure: parseFloat(avgCylinderPressure.toFixed(1)),
    };

    const radarData = Object.entries(SAFE_RANGES).map(([key, range]) => {
        const value = sensorLookup[key] ?? 0;
        return {
            parameter: range.label,
            current: normalizeValue(value, range.min, range.max),
            safe: 100,
            outOfRange: isOutOfRange(value, range.min, range.max),
            actualValue: typeof value === 'number' ? parseFloat(value.toFixed(2)) : value,
        };
    });

    const outOfRangeCount = radarData.filter(d => d.outOfRange).length;

    return (
        <div className="system-health-radar">
            <div className="radar-header">
                <h2>System Health Overview</h2>
                {outOfRangeCount > 0 && (
                    <div className="warning-badge" aria-live="polite">
                        {outOfRangeCount} parameter{outOfRangeCount > 1 ? 's' : ''} out of safe range
                    </div>
                )}
            </div>

            <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={radarData}>
                    <PolarGrid gridType="polygon" stroke="#e5e5e5" />
                    <PolarAngleAxis dataKey="parameter" tick={{ fontSize: 10, fill: '#888888', fontFamily: 'JetBrains Mono' }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: '#aaaaaa' }} axisLine={false} />
                    <Radar
                        name="Safe Range"
                        dataKey="safe"
                        stroke="#e5e5e5"
                        fill="#f0f0f0"
                        fillOpacity={0.8}
                    />
                    <Radar
                        name="Current Values"
                        dataKey="current"
                        stroke="#ea2817"
                        fill="#ea2817"
                        fillOpacity={0.2}
                        dot={{ fill: '#ea2817', r: 3 }}
                    />
                    <Legend wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: '10px' }} />
                    <Tooltip
                        content={({ payload }) => {
                            if (payload && payload.length > 0) {
                                const data = payload[0].payload;
                                return (
                                    <div className="custom-tooltip">
                                        <p className="tooltip-label">{data.parameter}</p>
                                        <p className="tooltip-value">
                                            Value: {data.actualValue}
                                            {data.outOfRange && <span className="out-of-range-badge">OUT OF RANGE</span>}
                                        </p>
                                    </div>
                                );
                            }
                            return null;
                        }}
                    />
                </RadarChart>
            </ResponsiveContainer>

            <div className="parameter-status">
                {radarData.map((item, index) => (
                    <div key={index} className={`status-item ${item.outOfRange ? 'out-of-range' : 'in-range'}`}>
                        <span className="status-dot"></span>
                        <span className="status-label">{item.parameter}: {item.actualValue}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SystemHealthRadar;
