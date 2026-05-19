import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import App from '../../App';
import Engine3DModal, { EngineFaultViewer, getOutOfRangeSensors, getSeverity, getTopShapDrivers } from '../Engine3DModal';

const probabilities = {
    Normal: 0.03,
    'Fuel Injection Fault': 0.04,
    'Cooling System Fault': 0.05,
    'Turbocharger Fault': 0.06,
    'Bearing Wear': 0.82,
    'Lubrication Oil Degradation': 0.01,
    'Air Intake Restriction': 0.02,
    'Vibration Anomaly': 0.04
};

const sensorValues = {
    Shaft_RPM: 960,
    Engine_Load: 72,
    Fuel_Flow: 132,
    Air_Pressure: 1.2,
    Ambient_Temp: 28,
    Oil_Temp: 80,
    Oil_Pressure: 3.4,
    Vibration_X: 0.38,
    Vibration_Y: 0.36,
    Vibration_Z: 0.06,
    Cylinder1_Pressure: 145,
    Cylinder1_Exhaust_Temp: 420,
    Cylinder2_Pressure: 145,
    Cylinder2_Exhaust_Temp: 420,
    Cylinder3_Pressure: 145,
    Cylinder3_Exhaust_Temp: 420,
    Cylinder4_Pressure: 145,
    Cylinder4_Exhaust_Temp: 420
};

const shapValues = {
    Shaft_RPM: 0.02,
    Vibration_X: 0.42,
    Vibration_Y: -0.31,
    Oil_Temp: 0.12,
    Air_Pressure: -0.08
};

describe('Engine3DModal', () => {
    test('opens and closes from the app header action', () => {
        render(<App />);

        fireEvent.click(screen.getByRole('button', { name: /Open 3D engine diagnostic/i }));

        expect(screen.getByText(/3D ENGINE DIAGNOSTIC/i)).toBeInTheDocument();
        expect(screen.getByTitle(/Marine engine 3D diagnostic model/i)).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /Close 3D engine diagnostic/i }));

        expect(screen.queryByText(/3D ENGINE DIAGNOSTIC/i)).not.toBeInTheDocument();
    });

    test('renders standby state without prediction data', () => {
        render(
            <Engine3DModal
                isOpen
                onClose={() => {}}
                predictionLabel={null}
                probabilities={null}
                sensorValues={null}
                shapValues={null}
            />
        );

        expect(screen.getByText(/Telemetry standby/i)).toBeInTheDocument();
        expect(screen.getByText(/Awaiting prediction/i)).toBeInTheDocument();
        expect(screen.getByText(/Run a prediction to connect sensor telemetry/i)).toBeInTheDocument();
    });

    test('uses minimal Sketchfab embed chrome parameters', () => {
        render(
            <Engine3DModal
                isOpen
                onClose={() => {}}
                predictionLabel={null}
                probabilities={null}
                sensorValues={null}
                shapValues={null}
            />
        );

        const iframe = screen.getByTitle(/Marine engine 3D diagnostic model/i);

        expect(iframe).toHaveAttribute('src', expect.stringContaining('ui_infos=0'));
        expect(iframe).toHaveAttribute('src', expect.stringContaining('ui_controls=0'));
        expect(iframe).toHaveAttribute('src', expect.stringContaining('ui_watermark=0'));
        expect(screen.queryByText(/nekrtv3d/i)).not.toBeInTheDocument();
    });

    test('renders critical fault data with confidence, drivers, and range alerts', () => {
        render(
            <EngineFaultViewer
                predictionLabel="Bearing Wear"
                probabilities={probabilities}
                sensorValues={sensorValues}
                shapValues={shapValues}
            />
        );

        const overlay = screen.getByLabelText(/3D engine diagnostic overlay/i);

        expect(within(overlay).getByText('CRITICAL')).toBeInTheDocument();
        expect(within(overlay).getByText('82.0%')).toBeInTheDocument();
        expect(within(overlay).getByText(/Shaft bearings/i)).toBeInTheDocument();
        expect(within(overlay).getAllByText(/Vibration X/i)).toHaveLength(2);
        expect(within(overlay).getByText('0.420')).toBeInTheDocument();
        expect(within(overlay).getByText(/HIGH 0.38 mm\/s/i)).toBeInTheDocument();
    });

    test('computes severity classes for supported labels', () => {
        expect(getSeverity(null)).toBe('standby');
        expect(getSeverity('Normal')).toBe('normal');
        expect(getSeverity('Fuel Injection Fault')).toBe('warning');
        expect(getSeverity('Bearing Wear')).toBe('critical');
    });

    test('sorts top SHAP drivers by absolute influence', () => {
        const drivers = getTopShapDrivers(shapValues);

        expect(drivers.map((driver) => driver.feature)).toEqual([
            'Vibration_X',
            'Vibration_Y',
            'Oil_Temp',
            'Air_Pressure',
            'Shaft_RPM'
        ]);
    });

    test('extracts out-of-range sensor hints', () => {
        const alerts = getOutOfRangeSensors(sensorValues);

        expect(alerts).toEqual([
            expect.objectContaining({ key: 'Vibration_X', direction: 'HIGH' }),
            expect.objectContaining({ key: 'Vibration_Y', direction: 'HIGH' })
        ]);
    });

});
