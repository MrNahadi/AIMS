import '@testing-library/jest-dom/vitest';
import React from 'react';
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import axios from 'axios';
import SensorInputForm from '../SensorInputForm';

// Mock axios
vi.mock('axios', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn()
    }
}));

describe('SensorInputForm', () => {
    const mockOnPredictionReceived = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
    });

    test('renders 18 input fields', () => {
        render(<SensorInputForm onPredictionReceived={mockOnPredictionReceived} />);

        // Check for all 18 sensor input fields
        expect(screen.getByLabelText(/Shaft RPM/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Engine Load/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Fuel Flow/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Air Pressure/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Ambient Temperature/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Oil Temperature/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Oil Pressure/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Vibration X/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Vibration Y/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Vibration Z/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Cylinder 1 Pressure/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Cylinder 1 Exhaust Temp/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Cylinder 2 Pressure/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Cylinder 2 Exhaust Temp/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Cylinder 3 Pressure/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Cylinder 3 Exhaust Temp/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Cylinder 4 Pressure/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Cylinder 4 Exhaust Temp/i)).toBeInTheDocument();
    });

    test('preset buttons exist (Normal, Minor, Critical)', () => {
        render(<SensorInputForm onPredictionReceived={mockOnPredictionReceived} />);

        expect(screen.getByRole('button', { name: /Normal Operation/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Minor Fault/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Critical Fault/i })).toBeInTheDocument();
    });

    test('loadScenario updates input values for Normal scenario', () => {
        render(<SensorInputForm onPredictionReceived={mockOnPredictionReceived} />);

        const normalButton = screen.getByRole('button', { name: /Normal Operation/i });
        fireEvent.click(normalButton);

        // Verify some key values from NORMAL_SCENARIO
        expect(screen.getByLabelText(/Shaft RPM/i)).toHaveValue(950);
        expect(screen.getByLabelText(/Engine Load/i)).toHaveValue(70);
        expect(screen.getByLabelText(/Oil Temperature/i)).toHaveValue(80);
        expect(screen.getByLabelText(/Vibration X/i)).toHaveValue(0.05);
    });

    test('loadScenario updates input values for Minor Fault scenario', () => {
        render(<SensorInputForm onPredictionReceived={mockOnPredictionReceived} />);

        const minorButton = screen.getByRole('button', { name: /Minor Fault/i });
        fireEvent.click(minorButton);

        // Clicking once loads Index 1 ("Cooling System Issue")
        // Oil_Temp is 80 (Base), Cylinder1_Pressure is 110 (Updated from 118)
        expect(screen.getByLabelText(/Cylinder 1 Pressure/i)).toHaveValue(110);
        expect(screen.getByLabelText(/Oil Temperature/i)).toHaveValue(80);
    });

    test('loadScenario updates input values for Critical Fault scenario', () => {
        render(<SensorInputForm onPredictionReceived={mockOnPredictionReceived} />);

        const criticalButton = screen.getByRole('button', { name: /Critical Fault/i });
        fireEvent.click(criticalButton);

        // Clicking once loads Index 1 ("Vibration Anomaly")
        // Vibration_Z is 0.45, Vibration_X is 0.05 (Base)
        expect(screen.getByLabelText(/Vibration Z/i)).toHaveValue(0.45);
        expect(screen.getByLabelText(/Vibration X/i)).toHaveValue(0.05);
    });

    test('handleSubmit calls API with correct payload', async () => {
        const mockResponse = {
            data: {
                prediction_label: 'Normal',
                probabilities: { Normal: 0.95 },
                shap_values: { Shaft_RPM: 0.1 }
            }
        };
        axios.post.mockResolvedValue(mockResponse);

        render(<SensorInputForm onPredictionReceived={mockOnPredictionReceived} />);

        const analyzeButton = screen.getByRole('button', { name: /Analyze/i });
        fireEvent.click(analyzeButton);

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith(
                'http://localhost:8000/predict',
                expect.objectContaining({
                    Shaft_RPM: 950,
                    Engine_Load: 70,
                    Oil_Temp: 80,
                    Vibration_X: 0.05
                })
            );
        });

        expect(mockOnPredictionReceived).toHaveBeenCalledWith(
            mockResponse.data,
            expect.any(Object)
        );
    });

    test('displays error message when API call fails', async () => {
        axios.post.mockRejectedValue({
            response: { data: { detail: 'API Error' } }
        });

        render(<SensorInputForm onPredictionReceived={mockOnPredictionReceived} />);

        const analyzeButton = screen.getByRole('button', { name: /Analyze/i });
        fireEvent.click(analyzeButton);

        await waitFor(() => {
            expect(screen.getByText(/API Error/i)).toBeInTheDocument();
        });
    });

    test('loads latest live sensor data into the form', async () => {
        const predictionResponse = {
            data: {
                prediction_label: 'Cooling System Fault',
                probabilities: { 'Cooling System Fault': 0.91 },
                shap_values: { Oil_Temp: 0.4 }
            }
        };

        axios.get.mockResolvedValue({
            data: {
                sensor_data: {
                    Shaft_RPM: 1010,
                    Engine_Load: 82,
                    Fuel_Flow: 142,
                    Air_Pressure: 1.4,
                    Ambient_Temp: 31,
                    Oil_Temp: 86,
                    Oil_Pressure: 3.2,
                    Vibration_X: 0.08,
                    Vibration_Y: 0.07,
                    Vibration_Z: 0.09,
                    Cylinder1_Pressure: 148,
                    Cylinder1_Exhaust_Temp: 430,
                    Cylinder2_Pressure: 147,
                    Cylinder2_Exhaust_Temp: 431,
                    Cylinder3_Pressure: 149,
                    Cylinder3_Exhaust_Temp: 429,
                    Cylinder4_Pressure: 146,
                    Cylinder4_Exhaust_Temp: 432
                },
                received_at: '2026-04-22T10:15:00Z',
                source: 'esp32'
            }
        });
        axios.post.mockResolvedValue(predictionResponse);

        render(<SensorInputForm onPredictionReceived={mockOnPredictionReceived} />);

        fireEvent.click(screen.getByRole('button', { name: /Load Live Data/i }));

        await waitFor(() => {
            expect(axios.get).toHaveBeenCalledWith('http://localhost:8000/sensor-latest');
        });

        await waitFor(() => {
            expect(axios.post).toHaveBeenCalledWith(
                'http://localhost:8000/predict',
                expect.objectContaining({
                    Shaft_RPM: 1010,
                    Engine_Load: 82,
                    Oil_Temp: 86
                })
            );
        });

        expect(screen.getByLabelText(/Shaft RPM/i)).toHaveValue(1010);
        expect(screen.getByLabelText(/Engine Load/i)).toHaveValue(82);
        expect(screen.getByText(/ESP32 Live/i)).toBeInTheDocument();
        expect(screen.getByText(/Live data received from ESP32 and analyzed/i)).toBeInTheDocument();
        expect(mockOnPredictionReceived).toHaveBeenCalledWith(
            predictionResponse.data,
            expect.objectContaining({
                Shaft_RPM: 1010,
                Engine_Load: 82
            })
        );
    });
});
