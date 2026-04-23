# AIMS - AI Marine Engineering System

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Jupyter](https://img.shields.io/badge/Jupyter-F37626?logo=jupyter&logoColor=white)
![LaTeX](https://img.shields.io/badge/LaTeX-008080?logo=latex&logoColor=white)

An intelligent diagnostic dashboard for marine engine faults that transforms raw sensor data into actionable maintenance intelligence. AIMS uses machine learning to predict specific fault types and provides explainable AI insights to help engineering teams make proactive, data-driven maintenance decisions.

## Overview

AIMS moves beyond simple threshold-based alarms to provide root cause diagnostics with confidence scores and feature importance explanations. The system predicts 8 different fault categories:

- Normal Operation
- Fuel Injection Fault
- Cooling System Fault
- Turbocharger Fault
- Bearing Wear
- Lubrication Oil Degradation
- Air Intake Restriction
- Vibration Anomaly

---

## System Architecture

The following diagram illustrates the three-tier architecture of AIMS, showing how data flows from the data science layer through the backend API to the frontend dashboard:

```mermaid
flowchart TB
    subgraph DS["Data Science Layer"]
        direction TB
        NB1["01_Data_Exploration_Cleaning.ipynb"]
        NB2["02_Feature_Engineering_Preprocessing.ipynb"]
        NB3["03_Model_Training_Tuning.ipynb"]
        NB4["04_Model_Explainability_Export.ipynb"]
        
        NB1 --> NB2 --> NB3 --> NB4
        
        NB4 --> ART["Serialized Artifacts"]
        ART --> M1["lgbm_model.pkl"]
        ART --> M2["preprocessor.pkl"]
        ART --> M3["shap_explainer.pkl"]
    end
    
    subgraph BE["Backend Layer - FastAPI"]
        direction TB
        API["POST /predict endpoint"]
        REC["POST /recommend endpoint"]
        RPT["POST /report endpoint"]
        VAL["Pydantic Validation"]
        INF["Model Inference"]
        SHAP["SHAP Computation"]
        GEM["Gemini AI Service"]
        PDF["LaTeX Report Engine"]
        
        API --> VAL --> INF --> SHAP
        REC --> GEM
        RPT --> PDF
    end
    
    subgraph FE["Frontend Layer - React"]
        direction TB
        FORM["SensorInputForm"]
        PRED["PredictionDisplay<br/>(Confidence Bars)"]
        EXPL["ExplainabilityModal<br/>(SHAP Bar Chart)"]
        RADAR["SystemHealthRadar<br/>(Spider Chart)"]
        MAINT["MaintenanceRecommendations<br/>(AI-Powered)"]
        GLOSS["GlossarySidePanel<br/>(Data Bank)"]
    end
    
    DS --> |"Model Artifacts"| BE
    BE <--> |"HTTP/JSON"| FE
```

This architecture separates concerns cleanly: notebooks handle offline training and experimentation, the backend serves predictions via REST API, and the frontend provides an interface for engineers to inspect predictions, explanations, recommendations, and downloadable reports.

---

## ML Pipeline Flow

The canonical deployed pipeline processes raw sensor data through several stages to produce fault predictions with explanations:

```mermaid
flowchart LR
    subgraph Input["Input"]
        RAW["Raw Sensor Data<br/>(18 features)"]
    end
    
    subgraph Preprocessing["Preprocessing"]
        SCALE["StandardScaler<br/>Normalize features"]
    end
    
    subgraph Training["Training"]
        LGBM["LightGBM<br/>Gradient Boosting"]
        OPTUNA["Optuna<br/>Hyperparameter Tuning"]
    end
    
    subgraph Output["Output"]
        PRED["Fault Prediction<br/>(8 classes)"]
        CONF["Confidence Scores<br/>(Probabilities)"]
        SHAPV["SHAP Values<br/>(Explanations)"]
    end
    
    RAW --> SCALE --> LGBM
    OPTUNA -.-> |"Tune"| LGBM
    LGBM --> PRED
    LGBM --> CONF
    LGBM --> SHAPV
```

The deployed application uses an 18-sensor LightGBM model with `StandardScaler` preprocessing and SHAP explanations. The repository also contains exploratory notebook work that evaluates SMOTE, engineered features, time-series features, and alternative model families. See [factcheck.md](factcheck.md) for the alignment notes between the report, notebooks, and shipped app.


---

## Fault Classification Categories

AIMS classifies engine conditions into 8 distinct categories. The following diagram shows the fault hierarchy and their primary sensor indicators:

```mermaid
mindmap
  root((Engine<br/>Faults))
    Normal
      All sensors nominal
      Baseline operation
    Mechanical
      Bearing Wear
        High vibration X,Y,Z
        Low oil pressure
      Vibration Anomaly
        Extreme single-axis vibration
        Misalignment indicators
    Thermal
      Cooling System Fault
        High oil temp
        High exhaust temps
      Lubrication Oil Degradation
        High oil temp
        Low oil pressure
    Combustion
      Fuel Injection Fault
        Abnormal fuel flow
        Uneven cylinder pressures
      Turbocharger Fault
        Low air pressure
        High exhaust temps
      Air Intake Restriction
        Low air pressure
        Reduced engine load
```

Each fault type has distinct sensor signatures that the model learns to recognize, enabling accurate root cause identification.

---

## Technology Stack

| Layer               | Technology                  | Purpose                              |
| ------------------- | --------------------------- | ------------------------------------ |
| **ML Model**        | LightGBM                    | Gradient boosting classifier         |
| **Backend**         | FastAPI (Python)            | REST API for predictions & reports   |
| **Frontend**        | React                       | Interactive dashboard                |
| **Explainability**  | SHAP                        | Feature importance explanations      |
| **AI Recommendations** | Google Gemini | Context-aware maintenance advice |
| **Charting (FE)**   | Recharts                    | Frontend visualization components   |
| **Charting (PDF)**  | Matplotlib                  | Report chart generation              |
| **Report Engine**   | Jinja2 + LaTeX (pdflatex)   | PDF diagnostic report generation     |
| **Data Processing** | Pandas, NumPy, Scikit-learn | Data manipulation                    |
| **Testing**         | Pytest, Hypothesis, React Testing Library | Unit, integration & property-based tests |

---

## Data Flow Diagram

This sequence diagram shows how prediction, recommendation, report, and latest-sensor requests flow through the system:

```mermaid
sequenceDiagram
    participant User as Engineer
    participant FE as React Frontend
    participant BE as FastAPI Backend
    participant Model as LightGBM Model
    participant SHAP as SHAP Explainer
    participant Gemini as Google Gemini
    participant LaTeX as LaTeX Engine
    participant ESP as ESP32 Sensor Node
    
    User->>FE: Enter sensor readings
    User->>FE: Click "Analyze"
    FE->>BE: POST /predict (18 sensor values)
    BE->>BE: Validate input (Pydantic)
    BE->>BE: Scale features (StandardScaler)
    BE->>Model: Predict fault class
    Model-->>BE: Probabilities (8 classes)
    BE->>SHAP: Compute explanations
    SHAP-->>BE: SHAP values (18 features)
    BE-->>FE: JSON response
    FE->>FE: Render charts
    FE-->>User: Display prediction + explanation

    ESP->>BE: POST /sensor-ingest
    FE->>BE: GET /sensor-latest
    BE-->>FE: Latest reading
    FE->>BE: POST /predict
    
    User->>FE: Click "Enhance with Gemini AI"
    FE->>BE: POST /recommend (fault + sensors + SHAP)
    BE->>Gemini: Generate recommendations
    Gemini-->>BE: Maintenance advice text
    BE-->>FE: JSON response
    FE-->>User: Display AI recommendations
    
    User->>FE: Click "Export Report"
    FE->>BE: POST /report (full diagnostic data)
    BE->>BE: Generate charts (Matplotlib)
    BE->>LaTeX: Compile PDF (pdflatex)
    LaTeX-->>BE: PDF file
    BE-->>FE: FileResponse (PDF)
    FE-->>User: Download PDF report
```

Prediction is low-latency on local artifacts, while recommendation and PDF report generation can take longer because they depend on Gemini calls and LaTeX compilation. SHAP computation is the main extra cost in explainable predictions.

---

## Setup Instructions

### Quick Start (Recommended)

The project includes a `build.sh` script that automates the entire setup process:

```bash
chmod +x build.sh
./build.sh
```

This script will:
1. Create a Python virtual environment
2. Install backend dependencies
3. Install frontend dependencies
4. Run the main Jupyter notebooks to generate ML artifacts (if not present)
5. Start the backend server on port 8000
6. Start the frontend dev server on port 3000

To clean up all generated files (venv, node_modules, artifacts, etc.):
```bash
chmod +x clean.sh
./clean.sh
```

#### Kill all Terminals

```bash
pkill -f "uvicorn backend.main:app" 2>/dev/null; pkill -f "react-scripts start" 2>/dev/null; pkill -f "node.*react" 2>/dev/null; echo "Cleaned"
```

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm or yarn
- pdflatex (for PDF report generation — install via `sudo apt install texlive-latex-base texlive-latex-extra`)
- A Google Gemini API key (for AI-powered maintenance recommendations)

### Environment Configuration

The project now supports env files for both backend and frontend configuration.

Backend:

1. Copy the example file:
```bash
cp backend/.env.example backend/.env
```

2. Edit `backend/.env` and set your Gemini credentials:
```env
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL_NAME=gemini-2.5-flash-lite
```

Frontend:

1. Copy the example file:
```bash
cp frontend/.env.example frontend/.env
```

2. Edit `frontend/.env` and set the backend base URL:
```env
VITE_API_BASE_URL=http://localhost:8000
```

Notes:

- `GEMINI_API_KEY` is read by the backend from `backend/.env` or a project-root `.env`.
- `VITE_API_BASE_URL` is read by the React app from `frontend/.env`.
- If you are using the ESP32 on your LAN, `VITE_API_BASE_URL` can still remain `http://localhost:8000` as long as the browser is running on the same machine as the backend.

### Backend Setup

1. Create and activate a virtual environment from the **project root**:
```bash
python3 -m venv venv
source venv/bin/activate
```

2. Install Python dependencies:
```bash
pip install -r backend/requirements.txt
```

3. Ensure model artifacts exist in `backend/artifacts/`:
   - `lgbm_model.pkl`
   - `preprocessor.pkl`
   - `shap_explainer.pkl`

   If artifacts don't exist, run the notebook pipeline:
   ```bash
   cd backend && python run_notebooks.py
   ```

4. Start the FastAPI server **from the project root**:
```bash
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`
API documentation (Swagger UI) at `http://localhost:8000/docs`

> **Important**: The server must be started from the project root directory. See `backend/Backenr_README.md` for details.

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install Node dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will open in your browser at `http://localhost:3000`


---

## Usage Workflow

```mermaid
flowchart TD
    START([Start]) --> CHOOSE{Choose Input Method}
    
    CHOOSE --> |"Quick Test"| SCENARIO["Load Demo Scenario"]
    CHOOSE --> |"Custom"| MANUAL["Enter Manual Values"]
    
    SCENARIO --> NORMAL["Normal Operation"]
    SCENARIO --> MINOR["Minor Fault"]
    SCENARIO --> CRITICAL["Critical Fault"]
    
    NORMAL --> ANALYZE
    MINOR --> ANALYZE
    CRITICAL --> ANALYZE
    MANUAL --> ANALYZE
    
    ANALYZE["Click Analyze Button"] --> RESULTS["View Results"]
    
    RESULTS --> DONUT["Confidence Bars<br/>Fault Probabilities"]
    RESULTS --> SHAPBAR["SHAP Bar Chart<br/>Feature Contributions"]
    RESULTS --> SPIDER["Spider Chart<br/>System Health Radar"]
    
    DONUT --> INTERPRET["Interpret Results"]
    SHAPBAR --> INTERPRET
    SPIDER --> INTERPRET
    
    INTERPRET --> DEEPSCAN{Enhance With Gemini?}
    DEEPSCAN --> |"Yes"| GEMINI["AI Maintenance Advice"]
    DEEPSCAN --> |"No"| ACTION
    GEMINI --> REPORT{Export Report?}
    REPORT --> |"Yes"| PDF["PDF Diagnostic Report"]
    REPORT --> |"No"| ACTION
    
    ACTION{Take Action?}
    ACTION --> |"Yes"| MAINTAIN["Schedule Maintenance"]
    ACTION --> |"No"| MONITOR["Continue Monitoring"]
    
    MAINTAIN --> END([End])
    MONITOR --> START
```

---

## Demo Scenarios

### 1. Normal Operation Scenario
- Click the `Normal Operation` preset button
- Click "Analyze"
- Expected Result:
  - Prediction: "Normal" with >95% confidence
  - SHAP plot shows mostly blue bars (features pushing away from faults)
  - Spider chart shows all values within safe range polygon

### 2. Minor Fault Scenario
- Click the `Minor Fault` preset button
- Click "Analyze"
- Expected Result:
  - Prediction: Split probabilities (e.g., 60% Normal, 35% Lubrication Oil Degradation)
  - SHAP plot highlights Oil_Temp as top red bar (positive contribution)
  - Spider chart shows Oil_Temp outside safe range

### 3. Critical Fault Scenario
- Click "Load Scenario: Critical Fault"
- Click "Analyze"
- Expected Result:
  - Prediction: Critical fault (e.g., "Turbocharger Fault") with >90% confidence
  - SHAP plot highlights Vibration_X and Exhaust_Temp as top red bars
  - Spider chart shows multiple parameters outside safe range (red highlights)

---

## Sensor Inputs

The system accepts 18 sensor readings organized into functional groups:

```mermaid
graph TB
    subgraph Operational["Operational Parameters"]
        S1["Shaft_RPM"]
        S2["Engine_Load"]
        S3["Fuel_Flow"]
    end
    
    subgraph Pressure["Pressure Sensors"]
        S4["Air_Pressure"]
        S5["Oil_Pressure"]
        S6["Cylinder1-4_Pressure"]
    end
    
    subgraph Thermal["Thermal Sensors"]
        S7["Ambient_Temp"]
        S8["Oil_Temp"]
        S9["Cylinder1-4_Exhaust_Temp"]
    end
    
    subgraph Vibration["Vibration Sensors"]
        S10["Vibration_X"]
        S11["Vibration_Y"]
        S12["Vibration_Z"]
    end
    
    Operational --> MODEL["LightGBM Model"]
    Pressure --> MODEL
    Thermal --> MODEL
    Vibration --> MODEL
    
    MODEL --> PREDICTION["Fault Prediction"]
```

---

## Model Performance

```mermaid
pie title Estimated Fault Detection Accuracy by Class
    "Normal (94%)" : 94
    "Fuel Injection (85%)" : 85
    "Cooling System (88%)" : 88
    "Turbocharger (86%)" : 86
    "Bearing Wear (90%)" : 90
    "Lubrication (89%)" : 89
    "Air Intake (85%)" : 85
    "Vibration (92%)" : 92
```

Key metrics:
- Overall Accuracy: 89%
- Macro F1-Score: 0.81
- Most fault classes achieve F1 > 0.80


---

## Troubleshooting

### Backend Issues

| Problem                           | Solution                                            |
| --------------------------------- | --------------------------------------------------- |
| `ModuleNotFoundError`             | Run server from **project root**, not `backend/`    |
| `FileNotFoundError` for artifacts | Run `cd backend && python run_notebooks.py`         |
| CORS errors                       | Verify CORS middleware in `main.py`                 |
| Port 8000 in use                  | Use `--port 8001` flag                              |
| Gemini recommendations fail       | Check `GEMINI_API_KEY` in `backend/.env`            |
| PDF report generation fails       | Install pdflatex: `sudo apt install texlive-latex-base texlive-latex-extra` |

### Frontend Issues

| Problem               | Solution                                 |
| --------------------- | ---------------------------------------- |
| `npm install` fails   | Clear cache: `npm cache clean --force`   |
| Cannot connect to API | Ensure backend is running on port 8000   |
| Charts not rendering  | Install Recharts: `npm install recharts` |

---

## Project Structure

```
.
├── build.sh                    # One-command project setup & launch
├── clean.sh                    # Full project cleanup script
├── backend/
│   ├── main.py                 # FastAPI application (3 endpoints)
│   ├── models/                 # Pydantic request/response models
│   ├── services/
│   │   ├── predictor.py        # Prediction & SHAP logic (with LRU cache)
│   │   ├── gemini_service.py   # Google Gemini AI integration
│   │   ├── report_service.py   # LaTeX PDF report generation
│   │   └── chart_generator.py  # Matplotlib chart generation for reports
│   ├── artifacts/              # Trained model files (.pkl, .npy)
│   ├── templates/              # LaTeX report template
│   ├── generated_reports/      # Output directory for PDF reports
│   ├── tests/                  # Pytest + Hypothesis test suites
│   ├── run_notebooks.py        # Automated notebook pipeline runner
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/         # React components + CSS modules
│   │   │   ├── SensorInputForm      # Sensor input with preset scenarios
│   │   │   ├── PredictionDisplay     # Fault classification display
│   │   │   ├── SystemHealthRadar     # Spider/radar chart
│   │   │   ├── ExplainabilityDisplay # SHAP bar chart
│   │   │   ├── ExplainabilityModal   # Full-screen SHAP view
│   │   │   ├── MaintenanceRecommendations  # AI recommendations panel
│   │   │   ├── GlossarySidePanel     # Data Bank reference panel
│   │   │   └── __tests__/            # Component test suites
│   │   └── App.jsx             # Main application layout
│   ├── Design Principle/       # UI design specification files
│   ├── public/
│   └── package.json
├── notebooks/
│   ├── 01_Data_Exploration_Cleaning.ipynb
│   ├── 02_Feature_Engineering_Preprocessing.ipynb
│   ├── 03_Model_Training_Tuning.ipynb
│   └── 04_Model_Explainability_Export.ipynb
├── AIMS-Hardware/              # ESP32 IoT hardware platform
│   ├── hardware/               # Microcontroller source code
│   │   └── esp32_sensor_simulator/
│   ├── include/
│   ├── lib/
│   ├── src/                    # Core embedded logic
│   ├── test/
│   └── platformio.ini          # PlatformIO configuration
├── data/
│   └── marine_engine_fault_dataset.csv
├── logos/                      # Brand assets (SVG/PNG)
├── docs/                       # Documentation files
├── Project Report/             # LaTeX thesis and presentation
│   ├── main.tex                # Main report source
│   ├── poster.tex              # Academic poster source
│   ├── Presentation/           # Slide deck files
│   └── references.bib          # Bibliography
├── factcheck.md                # Fact-check and alignment notes
└── README.md
```

---

## Testing

### Backend Tests
```bash
# From project root
python -m pytest backend/tests/ -v
```

Test suites include:
- `test_endpoints.py` — Integration tests for all API endpoints (`/predict`, `/recommend`, `/report`)
- `test_models.py` — Pydantic model validation tests
- `test_predictor.py` — Prediction logic and SHAP computation tests
- `test_properties.py` — Property-based tests using Hypothesis (fuzz testing sensor inputs)

### Frontend Tests
```bash
cd frontend
npm test
```

Component tests cover `SensorInputForm`, `PredictionDisplay`, `ExplainabilityDisplay`, and `SystemHealthRadar`.

---

## API Documentation

The backend exposes three main endpoints:

| Endpoint          | Method | Description                                  |
| ----------------- | ------ | -------------------------------------------- |
| `/predict`        | POST   | Fault prediction with SHAP explanations      |
| `/recommend`      | POST   | AI-generated maintenance recommendations     |
| `/report`         | POST   | PDF diagnostic report download               |
| `/`               | GET    | Health check                                 |
| `/docs`           | GET    | Interactive Swagger UI                       |

For detailed API documentation, start the backend server and visit:
`http://localhost:8000/docs`

See `backend/Backenr_README.md` for full endpoint schemas and usage examples.

---

## Model Training

For information on training the machine learning model, see `notebooks/README.md`.

---

## License

None

---

## Contributors

- Zadock Mosonik Kiprono
- Farid Nahadi Muigu
