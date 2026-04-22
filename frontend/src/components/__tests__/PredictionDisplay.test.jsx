import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import PredictionDisplay from '../PredictionDisplay';

describe('PredictionDisplay', () => {
    const mockProbabilities = {
        'Normal': 0.95,
        'Fuel Injection Fault': 0.02,
        'Cooling System Fault': 0.01,
        'Turbocharger Fault': 0.01,
        'Bearing Wear': 0.005,
        'Lubrication Oil Degradation': 0.003,
        'Air Intake Restriction': 0.001,
        'Vibration Anomaly': 0.001
    };

    test('renders with correct headers', () => {
        render(
            <PredictionDisplay
                probabilities={mockProbabilities}
                predictionLabel="Normal"
            />
        );

        expect(screen.getByText(/DIAGNOSTIC RESULT/i)).toBeInTheDocument();
        expect(screen.getByText(/CONFIDENCE INTERVAL:/i)).toBeInTheDocument();
    });

    test('displays main prediction label correctly', () => {
        render(
            <PredictionDisplay
                probabilities={mockProbabilities}
                predictionLabel="Normal"
            />
        );

        // Filter for the main label with specific class
        const labels = screen.getAllByText('Normal');
        const mainLabel = labels.find(el => el.classList.contains('fault-label'));
        expect(mainLabel).toBeInTheDocument();
    });

    test('renders probability bars', () => {
        const { container } = render(
            <PredictionDisplay
                probabilities={mockProbabilities}
                predictionLabel="Normal"
            />
        );

        const chartSection = container.querySelector('.chart-section');
        expect(chartSection).toBeInTheDocument();

        const bars = container.querySelectorAll('.bar-label-row');
        expect(bars.length).toBe(5);

        // Use getAllByText because label appears in list
        const fuelLabels = screen.getAllByText('Fuel Injection Fault');
        expect(fuelLabels.length).toBeGreaterThan(0);
    });

    test('Apply warning class for minor fault', () => {
        const { container } = render(
            <PredictionDisplay
                probabilities={mockProbabilities}
                predictionLabel="Fuel Injection Fault"
            />
        );

        expect(container.firstChild).toHaveClass('warning');
        expect(screen.getAllByText('Fuel Injection Fault').length).toBeGreaterThan(0);
    });

    test('Apply critical class for critical fault', () => {
        const { container } = render(
            <PredictionDisplay
                probabilities={mockProbabilities}
                predictionLabel="Bearing Wear"
            />
        );

        expect(container.firstChild).toHaveClass('critical');
    });

    test('Apply critical class for critical fault (Oil Degradation)', () => {
        const { container } = render(
            <PredictionDisplay
                probabilities={mockProbabilities}
                predictionLabel="Lubrication Oil Degradation"
            />
        );

        expect(container.firstChild).toHaveClass('critical');
    });

    test('Apply critical class for Multiple Faults', () => {
        const { container } = render(
            <PredictionDisplay
                probabilities={mockProbabilities}
                predictionLabel="Multiple Faults"
            />
        );

        expect(container.firstChild).toHaveClass('critical');
    });

    test('displays no data message when no probabilities provided', () => {
        render(<PredictionDisplay probabilities={null} predictionLabel={null} />);

        expect(screen.getByText(/STANDBY/i)).toBeInTheDocument();
    });

    test('shows View Details button only if hasShapValues is true', () => {
        const onViewDetails = vi.fn();

        const { rerender } = render(
            <PredictionDisplay
                probabilities={mockProbabilities}
                predictionLabel="Normal"
                hasShapValues={false}
                onViewDetails={onViewDetails}
            />
        );

        expect(screen.queryByText(/View Explainability Matrix/i)).not.toBeInTheDocument();

        rerender(
            <PredictionDisplay
                probabilities={mockProbabilities}
                predictionLabel="Normal"
                hasShapValues={true}
                onViewDetails={onViewDetails}
            />
        );

        expect(screen.getByText(/View Explainability Matrix/i)).toBeInTheDocument();
    });
});
