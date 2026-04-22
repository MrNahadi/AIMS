import React from 'react';
import { render, screen } from '@testing-library/react';
import SystemHealthRadar from '../SystemHealthRadar';

describe('SystemHealthRadar', () => {
    const mockSensorValues = {
        Shaft_RPM: 950,
        Engine_Load: 70,
        Fuel_Flow: 130,
        Air_Pressure: 1.2,
        Oil_Temp: 75,
        Oil_Pressure: 3.5,
        Vibration_X: 0.05,
        Vibration_Y: 0.05,
        Vibration_Z: 0.05,
        Cylinder1_Pressure: 145,
        Cylinder1_Exhaust_Temp: 420,
        Cylinder2_Pressure: 145,
        Cylinder2_Exhaust_Temp: 420,
        Cylinder3_Pressure: 145,
        Cylinder3_Exhaust_Temp: 420,
        Cylinder4_Pressure: 145,
        Cylinder4_Exhaust_Temp: 420
    };

    test('renders radar chart with mock sensor values', () => {
        render(<SystemHealthRadar sensorValues={mockSensorValues} />);

        expect(screen.getByText(/System Health Overview/i)).toBeInTheDocument();
    });

    test('renders radar chart component', () => {
        const { container } = render(<SystemHealthRadar sensorValues={mockSensorValues} />);

        const radarChart = container.querySelector('.recharts-responsive-container');
        expect(radarChart).toBeInTheDocument();
    });

    test('displays parameter status list', () => {
        render(<SystemHealthRadar sensorValues={mockSensorValues} />);

        expect(screen.getByText(/RPM:/i)).toBeInTheDocument();
        expect(screen.getByText(/Load \(%\):/i)).toBeInTheDocument();
        expect(screen.getByText(/Oil Temp:/i)).toBeInTheDocument();
        expect(screen.getByText(/Oil Press:/i)).toBeInTheDocument();
    });

    test('out-of-range values show a warning banner', () => {
        const outOfRangeSensorValues = {
            ...mockSensorValues,
            Oil_Temp: 110,
            Vibration_X: 0.45
        };

        render(<SystemHealthRadar sensorValues={outOfRangeSensorValues} />);

        expect(screen.getByText(/parameter.*out of safe range/i)).toBeInTheDocument();
    });

    test('displays no warning when all values are in range', () => {
        render(<SystemHealthRadar sensorValues={mockSensorValues} />);

        const warningBanner = screen.queryByText(/parameter.*out of safe range/i);
        expect(warningBanner).not.toBeInTheDocument();
    });

    test('displays empty state when no sensor values are provided', () => {
        render(<SystemHealthRadar sensorValues={null} />);

        expect(screen.getByText(/Awaiting sensor telemetry/i)).toBeInTheDocument();
    });

    test('displays empty state when sensor values are empty', () => {
        render(<SystemHealthRadar sensorValues={{}} />);

        expect(screen.getByText(/Awaiting sensor telemetry/i)).toBeInTheDocument();
    });

    test('calculates average exhaust temperature correctly', () => {
        render(<SystemHealthRadar sensorValues={mockSensorValues} />);

        expect(screen.getByText(/Avg Exhaust: 420/i)).toBeInTheDocument();
    });

    test('displays multiple out-of-range parameters', () => {
        const multipleOutOfRange = {
            ...mockSensorValues,
            Oil_Temp: 110,
            Vibration_X: 0.45,
            Vibration_Y: 0.35
        };

        render(<SystemHealthRadar sensorValues={multipleOutOfRange} />);

        expect(screen.getByText(/3 parameters out of safe range/i)).toBeInTheDocument();
    });

    test('renders chart with sensor data', () => {
        const { container } = render(<SystemHealthRadar sensorValues={mockSensorValues} />);

        const chartContainer = container.querySelector('.recharts-responsive-container');
        expect(chartContainer).toBeInTheDocument();
    });
});
