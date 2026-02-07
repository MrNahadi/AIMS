import React from 'react';
import { render, screen } from '@testing-library/react';
import ExplainabilityDisplay from '../ExplainabilityDisplay';

describe('ExplainabilityDisplay', () => {
    const mockShapValues = {
        'Oil_Temp': 0.23,
        'Vibration_X': 0.15,
        'Shaft_RPM': -0.12,
        'Engine_Load': 0.08,
        'Fuel_Flow': -0.05,
        'Oil_Pressure': -0.03,
        'Vibration_Y': 0.02,
        'Cylinder1_Exhaust_Temp': 0.18
    };

    test('renders with correct headers', () => {
        render(<ExplainabilityDisplay shapValues={mockShapValues} />);

        // Check for headers
        expect(screen.getByText(/Feature Importance \(SHAP Values\)/i)).toBeInTheDocument();

        // Check for legend
        expect(screen.getByText(/Positive \(pushes toward fault\)/i)).toBeInTheDocument();
        expect(screen.getByText(/Negative \(pushes away from fault\)/i)).toBeInTheDocument();
    });

    test('renders feature labels', () => {
        render(<ExplainabilityDisplay shapValues={mockShapValues} />);

        expect(screen.getByText('Oil_Temp')).toBeInTheDocument();
        expect(screen.getByText('Vibration_X')).toBeInTheDocument();
        // Check that values are displayed (rounded)
        expect(screen.getByText('0.230')).toBeInTheDocument();
    });

    test('renders custom chart structure', () => {
        const { container } = render(<ExplainabilityDisplay shapValues={mockShapValues} />);

        // Check for custom chart container
        const chartContainer = container.querySelector('.shap-chart-container');
        expect(chartContainer).toBeInTheDocument();

        // Check for bar rows (should limit to top 8)
        const bars = container.querySelectorAll('.bar-row');
        expect(bars.length).toBe(8);

        // Check for center line
        const centerLines = container.querySelectorAll('.center-line');
        expect(centerLines.length).toBe(8);
    });

    test('displays interpretation guide', () => {
        render(<ExplainabilityDisplay shapValues={mockShapValues} />);

        expect(screen.getByText(/How to interpret:/i)).toBeInTheDocument();
    });

    test('displays no data message when no SHAP values provided', () => {
        render(<ExplainabilityDisplay shapValues={null} />);

        expect(screen.getByText(/No SHAP values available/i)).toBeInTheDocument();
    });

    test('displays no data message when empty SHAP values provided', () => {
        render(<ExplainabilityDisplay shapValues={{}} />);

        expect(screen.getByText(/No SHAP values available/i)).toBeInTheDocument();
    });
});
