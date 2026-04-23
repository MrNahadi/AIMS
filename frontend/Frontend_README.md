# AIMS Frontend

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)

React-based diagnostic dashboard for the AI Marine Engineering System.

## Overview

The frontend provides an interactive interface for marine engineers to input sensor readings, view fault predictions with confidence scores, inspect SHAP-based explainability, pull the latest ESP32 reading, and receive AI-powered maintenance recommendations.

## Components

### Core Components

| Component                    | File                              | Description                                                    |
| ---------------------------- | --------------------------------- | -------------------------------------------------------------- |
| **App**                      | `App.jsx`                         | Root layout — header, two-column dashboard, modals             |
| **SensorInputForm**          | `SensorInputForm.jsx`             | 18-field sensor input with preset scenarios (Normal/Minor/Critical) |
| **PredictionDisplay**        | `PredictionDisplay.jsx`           | Fault classification result with confidence bars and status indicators |
| **SystemHealthRadar**        | `SystemHealthRadar.jsx`           | Spider/radar chart visualizing sensor values against safe ranges |
| **ExplainabilityDisplay**    | `ExplainabilityDisplay.jsx`       | SHAP feature importance bar chart (positive = pushes toward fault) |
| **ExplainabilityModal**      | `ExplainabilityModal.jsx`         | Full-screen modal wrapper for the SHAP chart                   |
| **MaintenanceRecommendations** | `MaintenanceRecommendations.jsx` | Static fallback + Gemini AI-powered maintenance advice panel   |
| **GlossarySidePanel**        | `GlossarySidePanel.jsx`          | Slide-out "Data Bank" reference panel with fault/SHAP glossary |

### Component Hierarchy

```
App
├── SensorInputForm          (left column)
├── Dashboard Row            (right column)
│   ├── SystemHealthRadar
│   └── PredictionDisplay
├── MaintenanceRecommendations (right column, below)
├── GlossarySidePanel        (overlay)
└── ExplainabilityModal      (overlay)
```

## Preset Scenarios

The `SensorInputForm` includes cycling preset scenarios organized by severity:

- **Normal**: Idle, Cruise, High Load
- **Minor**: Fuel Injection Issue, Cooling System Issue, Air Intake Restriction
- **Critical**: Bearing Wear, Vibration Anomaly, Oil Degradation, Multiple Faults

It also supports:

- polling `GET /sensor-latest`
- auto-syncing the latest ESP32 sample every 2 seconds when enabled
- re-running prediction automatically after a live sample is fetched

## API Integration

The frontend communicates with three backend endpoints:

| Action             | Endpoint            | Triggered By                                 |
| ------------------ | ------------------- | -------------------------------------------- |
| Fault prediction   | `POST /predict`     | `Analyze` button in `SensorInputForm`        |
| Live sensor fetch  | `GET /sensor-latest`| `Load Live Data` / Auto-sync                 |
| AI recommendations | `POST /recommend`   | `Enhance with Gemini AI` button              |
| PDF report         | `POST /report`      | `EXPORT REPORT` button in `PredictionDisplay` |

The backend is expected at `http://localhost:8000`.

## Design System

Design specification files are located in `Design Principle/`:
- `design.json` — Color palette, typography, spacing, and component styles
- `chart-design.json` — Chart-specific styling (Recharts configuration)

Key design tokens:
- **Primary**: `#003366` (Navy)
- **Accent**: `#CC6600` (Orange)
- **Background**: `#0a1628` (Dark Navy)
- **Explainability UI**: Ranked SHAP bar display in a modal, not a notebook-style force plot

## Setup

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000`.

> **Note**: The backend must be running on port 8000 for predictions and recommendations to work.

## Testing

```bash
npm test
```

Test suites (using React Testing Library + Vitest):

| Test File                               | Coverage                            |
| --------------------------------------- | ----------------------------------- |
| `SensorInputForm.test.jsx`             | Form rendering, input handling      |
| `PredictionDisplay.test.jsx`           | Result display, status indicators   |
| `ExplainabilityDisplay.test.jsx`       | SHAP chart rendering                |
| `SystemHealthRadar.test.jsx`           | Radar chart rendering               |

## Dependencies

| Package                    | Purpose                        |
| -------------------------- | ------------------------------ |
| `react` / `react-dom`     | UI framework                   |
| `axios`                    | HTTP client for API calls      |
| `recharts`                 | Chart components (radar, bars) |
| `vite`                     | Dev server and production build |
| `vitest`                   | Test runner                    |
| `@testing-library/react`   | Component testing utilities    |
| `@testing-library/jest-dom`| DOM assertion matchers         |

## Build

```bash
npm run build
```

Produces an optimized production build in `dist/`.
