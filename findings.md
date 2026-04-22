# Findings

## Scope

I reviewed the repository structure, backend and frontend code, the LaTeX project report, README/docs, and the executed notebook outputs. I also checked the raw dataset shape and class distribution from `data/marine_engine_fault_dataset.csv`.

## Executive Summary

The project is reasonably well structured and the codebase shows a clear split between notebooks, backend API, and frontend dashboard. The main issue is not the overall direction of the project; it is consistency. The repository currently contains three different versions of the project story:

1. The executed training notebook supports a lower-performing model:
   - Accuracy: `0.8810`
   - Macro F1: `0.801436`
2. The LaTeX project report, poster, and presentation are broadly aligned with that notebook result.
3. The `README.md`, `documentation.md`, notebook README, and some implementation docs describe a newer/improved pipeline with roughly:
   - Accuracy: `0.94`
   - Macro F1: `0.91`

That mismatch is the biggest fact-check issue in the repo.

## What Aligns

- The raw dataset claim is correct:
  - `10000` rows
  - `20` columns
  - `18` sensor features plus `Timestamp` and `Fault_Label`
- The project uses the expected stack:
  - FastAPI backend
  - React frontend
  - LightGBM model
  - SHAP explainability
  - Optuna appears in the training notebook
- The notebook pipeline order in `backend/run_notebooks.py` matches the repo layout.
- The report’s lower-performance narrative is consistent with the executed output in `notebooks/03_Model_Training_Tuning.ipynb`:
  - `accuracy = 0.8810`
  - `macro avg f1 = 0.801436`
  - `Bearing Wear = 1.000000`
  - `Fuel Injection Fault = 0.304636`
- The report’s class distribution is close to the actual dataset:
  - Actual counts: `6507, 509, 498, 488, 481, 499, 519, 499`
  - Actual percentages: `65.07%, 5.09%, 4.98%, 4.88%, 4.81%, 4.99%, 5.19%, 4.99%`

## Fact-Check Issues

### 1. Project metrics are inconsistent across the repo

- `notebooks/03_Model_Training_Tuning.ipynb` shows:
  - Accuracy `0.8810`
  - Macro F1 `0.801436`
- `Project Report/main.tex`, `Project Report/structure/04-results.tex`, `Project Report/structure/05-conclusion.tex`, `poster.tex`, and `Presentation/presentation.tex` all describe the lower-performing model, which is consistent with the executed notebook.
- `README.md`, `documentation.md`, `notebooks/Notebooks_README.md`, and several `docs/*.md` files describe a different, improved result around `94% accuracy` and `0.91 macro F1`.

Conclusion: the report is closer to the actual executed notebook than the main repo documentation is.

### 2. The repo does not currently contain the artifacts needed to run the advertised system

- `backend/artifacts/` is missing in this checkout.
- The backend startup in `backend/main.py` explicitly depends on:
  - `lgbm_model.pkl`
  - `preprocessor.pkl`
  - `shap_explainer.pkl`
- Many tests also assume those files exist.

Conclusion: the project is not runnable from a fresh clone without re-executing notebooks, despite documentation reading like the system is ready-to-run.

### 3. Several documentation claims are outdated or unsupported by the code

- `README.md` says prediction completes in `under 100ms`, while the report says `under 2ms`, and the results chapter mentions `<20ms`.
- There is no benchmark script or committed benchmark output supporting any of those latency claims.
- `README.md` project structure mentions `thesis/` and `Draft_Proposal/`, which are not present in this repo.
- `README.md` points to `notebooks/README.md`, but the actual file is `notebooks/Notebooks_README.md`.
- `backend/Backenr_README.md` says predictor caching uses an LRU cache of 128 entries. The actual implementation in `backend/services/predictor.py` uses a manual dict cache with `_SHAP_CACHE_MAX = 256`, and the `_cached_shap_values` LRU function is dead code.
- `backend/Backenr_README.md` says chart generation includes a “Sensor Heatmap”, but `backend/services/chart_generator.py` generates a radar chart instead.

### 4. API examples do not match the modeled dataset well

- `backend/models/request.py` uses example values like:
  - `Shaft_RPM = 1800.0`
  - `Fuel_Flow = 15.2`
  - `Vibration_X = 2.1`
- Those are far outside the ranges described elsewhere in the project and inconsistent with the dataset scale used by the model.

Conclusion: the examples shown in the API schema can mislead users into sending unrealistic values relative to the trained data distribution.

### 5. Frontend UI text still contains old model assumptions

- `frontend/src/components/PredictionDisplay.jsx` standby card says:
  - `Sensors: 16`
  - `Model: XGB`
- The project actually uses `18` features and LightGBM, not XGBoost.

This is a direct user-facing inconsistency.

### 6. Encoding problems are widespread

There are mojibake characters in multiple files, for example:

- `âœ“`
- `âš `
- `Â°C`
- broken tree characters in markdown

This appears in the README, backend docs, frontend text, and comments. It hurts polish and can make the report/docs look unreliable.

### 7. Report claims that are not verifiable from the repository alone

The report includes claims such as:

- real-time edge deployment
- under `2ms` inference
- quantified business savings / ROI
- regulatory and fleet-scale deployment outcomes

These may be reasonable discussion points, but they are not demonstrated by code, tests, or committed experiment artifacts in this repository. They should be clearly framed as projected impact or future work, not as repository-verified results.

## Code Quality Findings

### Backend

- Good:
  - Clear separation of models, services, and app entrypoint
  - `asyncio.to_thread(...)` in `/predict` is a sensible choice for CPU-bound inference
  - Report generation is modularized cleanly
- Issues:
  - `backend/services/predictor.py` contains dead code: `_cached_shap_values`
  - Logging is inconsistent; some places use `print`, others use `logger`
  - Broad `except Exception` blocks hide failure modes and reduce debuggability
  - Request validation is type-only; there are no domain/range guards for obviously invalid inputs
  - The cache implementation is undocumented relative to the actual behavior
  - Report generation depends on external `pdflatex` but the failure path is only partly tested

### Frontend

- Good:
  - Component boundaries are sensible
  - The UI covers prediction, explainability, recommendations, and reporting
- Issues:
  - Hard-coded URLs (`http://localhost:8000`) should be environment-driven
  - Old labels remain in the UI (`16` sensors, `XGB`)
  - Some scenario comments claim alignment with dataset statistics, but these values are hand-tuned and not generated from notebook artifacts
  - Error handling is minimal and mostly alert/console based
  - There are visible encoding issues in labels/icons

### Tests

- The backend test suite could not be run in this checkout because `pytest` is not installed in the available Python environment.
- Even with pytest installed, several tests depend on local model artifacts that are not committed.
- The property tests are very heavy and tightly coupled to trained artifacts, which makes them fragile for CI unless artifact generation is automated.

## Report vs Project Assessment

If the question is specifically whether the "Project Report" aligns with the implementation and notebooks, the answer is:

- Mostly yes for the modeling results, because the report matches the executed notebook outputs much more closely than the README/docs do.
- Not fully, because the report still overstates some operational claims:
  - deployment maturity
  - inference latency certainty
  - business impact / ROI
- Not fully, because the repository itself currently ships an improved-documentation narrative (`94% / 0.91`) that conflicts with the report and notebook evidence.

## Suggested Improvements

### High priority

- Pick one canonical project state and update all docs to match it:
  - either the current executed notebook result (`0.881 / 0.801`)
  - or rerun notebooks, save new artifacts and outputs, then update the report to the improved metrics
- Commit a reproducible artifact workflow:
  - `Makefile` or script for dataset check, notebook execution, artifact export, and tests
- Fix the frontend standby panel:
  - `18` sensors
  - `LightGBM`, not `XGB`
- Replace unrealistic API example payloads with values from the dataset distribution
- Remove or reframe unsupported claims in the report/docs as future work or projected impact

### Medium priority

- Add Pydantic constraints to `SensorInput`:
  - numeric ranges
  - maybe soft validation warnings for out-of-distribution values
- Replace `print(...)` with structured logging across backend services
- Delete dead cache code and document the actual cache behavior
- Move backend/frontend URLs and feature flags to env config
- Add a benchmark script for:
  - model load time
  - prediction latency
  - SHAP latency
  - report generation latency

### Low priority

- Fix encoding issues across the repo
- Rename `Backenr_README.md` to `Backend_README.md`
- Clean up outdated structure references in `README.md`
- Standardize terminology:
  - “fault type” vs “fault label”
  - “Normal” vs “Normal Operation”
  - “Air Intake Restriction” vs “Air Intake Blockage”

## Recommended Next Steps

1. Decide whether the repo should represent the old notebook result or the improved notebook result.
2. Re-run notebooks and export artifacts in a controlled environment.
3. Update the report, README, docs, backend examples, and frontend copy from that single source of truth.
4. Add CI that validates:
   - notebooks/artifacts exist or are generated
   - backend tests run
   - frontend tests run
   - documentation references real files
