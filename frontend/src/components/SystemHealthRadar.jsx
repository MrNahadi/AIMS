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
                <p className="no-data">No sensor data available. Please analyze sensor data.</p>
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
            <h2>System Health Overview</h2>

            {outOfRangeCount > 0 && (
                <div className="warning-badge">
                    ⚠️ {outOfRangeCount} parameter{outOfRangeCount > 1 ? 's' : ''} out of safe range
                </div>
            )}

            <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                    <PolarGrid gridType="polygon" stroke="rgba(255,255,255,0.1)" />
                    <PolarAngleAxis dataKey="parameter" tick={{ fontSize: 10, fill: '#94a3b8', fontFamily: 'Orbitron' }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} />
                    <Radar
                        name="Safe Range"
                        dataKey="safe"
                        stroke="#00f2aa"
                        fill="#00f2aa"
                        fillOpacity={0.1}
                    />
                    <Radar
                        name="Current Values"
                        dataKey="current"
                        stroke="#C15F3C"
                        fill="#C15F3C"
                        fillOpacity={0.6}
                        dot={{ fill: '#C15F3C', r: 3 }}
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
