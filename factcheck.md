# Project Report Fact Check

## Scope

This fact check compares the LaTeX report in `Project Report/` against:

- the core notebook pipeline in `notebooks/01_Data_Exploration_Cleaning.ipynb`
- `notebooks/02_Feature_Engineering_Preprocessing.ipynb`
- `notebooks/03_Model_Training_Tuning.ipynb`
- `notebooks/04_Model_Explainability_Export.ipynb`
- the extra research notebook `notebooks/AIMS Model Comparison.ipynb`
- the shipped backend and frontend implementation

## Executive Summary

The report is partly aligned with the project, but it mixes three different states of the work:

1. What is actually implemented in the main 4-notebook LightGBM pipeline.
2. What was planned or added later in notebook markdown/comments but not fully wired into the saved artifacts.
3. What exists in the separate `AIMS Model Comparison.ipynb`, which is a broader experimentation notebook with engineered features, XGBoost, and time-series ideas.

The strongest alignment is around:

- dataset size and 8-class fault prediction
- use of `StandardScaler`
- 80/20 stratified split
- use of SMOTE in preprocessing
- LightGBM as the deployed model
- SHAP-based explainability
- full-stack app with FastAPI + React + PDF report generation

The main problems are:

- the report claims some things more strongly than the notebooks support
- parts of the report describe features that are not actually present in the current app
- the notebook story itself has drift, especially in notebook 03

## Verified Facts

These statements are supported by the repo as it exists now.

| Claim | Verdict | Evidence |
| --- | --- | --- |
| Dataset has 10,000 rows and 8 fault classes | Accurate | `data/marine_engine_fault_dataset.csv` has shape `(10000, 20)` with `Fault_Label` values `0-7` |
| Main deployment uses 18 sensor inputs | Accurate | Backend predictor feature list in `backend/services/predictor.py:39-59` |
| Train/test split is 80/20 with stratification | Accurate | `notebooks/02_Feature_Engineering_Preprocessing.ipynb`, cell 8 |
| Feature scaling uses `StandardScaler` fit on training data only | Accurate | `notebooks/02_Feature_Engineering_Preprocessing.ipynb`, cells 12-14 |
| SMOTE is applied only to the training data and test data is preserved | Accurate | `notebooks/02_Feature_Engineering_Preprocessing.ipynb`, cells 26-29 |
| Artifacts are exported for deployment | Accurate | `backend/artifacts/` contains `preprocessor.pkl`, `lgbm_model.pkl`, `shap_explainer.pkl`, train/test arrays, and `feature_importance.csv` |
| Backend serves predictions with probabilities and SHAP values | Accurate | `backend/main.py:130-174`, `backend/services/predictor.py:80-185` |
| Frontend can fetch the latest ESP32 reading and re-run prediction | Accurate | `frontend/src/components/SensorInputForm.jsx:149-194` and `backend/main.py:100-127` |
| Reported held-out performance is close to the deployed artifact | Mostly accurate | Current `backend/artifacts/lgbm_model.pkl` gives `accuracy=0.89`, `macro F1=0.8058`; report says macro F1 `0.8019` in `Project Report/structure/04-results.tex:9` |

## Findings

### 1. The report workflow diagram says `Min-Max`, but the notebooks use `StandardScaler`

Status: False

Evidence:

- Report methodology figure says `Data Preprocessing (Min-Max)` in `Project Report/structure/03-methodology.tex:27`.
- The actual preprocessing notebook uses `StandardScaler`, not Min-Max scaling:
  - `notebooks/02_Feature_Engineering_Preprocessing.ipynb`, cell 12
  - `preprocessor.pkl` is a fitted standard scaler

Impact:

- This is a direct methodological mismatch.
- It weakens confidence in the report because the implementation does not match the stated pipeline diagram.

### 2. Notebook 03 narrative says balanced training + class weights, but the saved deployed model is not that model

Status: Misaligned

Evidence:

- Notebook 03 first trains and saves `final_model` on `X_train_scaled, y_train`:
  - `notebooks/03_Model_Training_Tuning.ipynb`, cell 14
  - `notebooks/03_Model_Training_Tuning.ipynb`, cell 27
- Later, notebook 03 loads SMOTE-balanced data and defines a new `objective_with_class_weights`:
  - `notebooks/03_Model_Training_Tuning.ipynb`, cells 30-31
- But there is no later cell that retrains and re-saves `final_model` with those balanced data + class weights.
- The deployed model confirms this drift:
  - `backend/artifacts/lgbm_model.pkl` has `class_weight=None`

Impact:

- The report and notebook markdown imply the final system benefits from both SMOTE and class weighting during training.
- The shipped artifact does not prove that. It appears to come from the earlier unbalanced `final_model` path.

### 3. The report’s comparison table is not backed by the main pipeline

Status: Weakly supported / likely copied from a different experiment

Evidence:

- Report includes a benchmark table for SVM, Random Forest, and LightGBM in `Project Report/structure/04-results.tex:117-131`.
- The main 4-notebook pipeline does not run SVM or Random Forest benchmarking.
- The only benchmark notebook is `notebooks/AIMS Model Comparison.ipynb`, but that notebook:
  - uses engineered features
  - includes XGBoost and other models
  - later adds time-series features and SMOTE
  - is not the same pipeline as the deployed 18-feature LightGBM notebook flow

Impact:

- The comparative results in the report are not traceable to the same experimental setup as the deployed model.
- That makes the table unsuitable as a clean “results” section unless the experimental branch is explicitly described as separate.

### 4. The SHAP section overstates certainty and contains an internal mismatch

Status: Partly supported, partly inconsistent

Evidence:

- The explainability notebook does generate SHAP summary plots and bar plots per class:
  - `notebooks/04_Model_Explainability_Export.ipynb`, cells 13 and 15
- It also computes PDPs:
  - `notebooks/04_Model_Explainability_Export.ipynb`, cell 18
- But the report’s “force plot” section is inconsistent:
  - text says “Turbocharger Failure” in `Project Report/structure/04-results.tex:101-102`
  - figure caption says `C_2` in `Project Report/structure/04-results.tex:113`
  - the inserted image is `images/shap_bar.png`, not a force plot, in `Project Report/structure/04-results.tex:106-110`

Impact:

- The report currently presents a mislabeled explainability figure.
- That is easy for an examiner to catch.

### 5. The report says the UI shows SHAP force plots directly, but the frontend shows a custom SHAP bar view instead

Status: False

Evidence:

- Report claims “Explainability Panel: Integrates SHAP force plots directly into the UI” in `Project Report/structure/04-results.tex:149-153`.
- Actual UI:
  - modal wrapper: `frontend/src/components/ExplainabilityModal.jsx:5-19`
  - display component renders a sorted top-8 diverging bar chart from the SHAP dict: `frontend/src/components/ExplainabilityDisplay.jsx:17-137`

Impact:

- The frontend does expose explainability, but not as force plots.
- The report should describe the actual UI, not the intended UI.

### 6. The report says “Live Sensor Streams,” but the current app only keeps and polls the latest reading

Status: Overstated

Evidence:

- Backend only stores one latest reading in memory:
  - `backend/main.py:100-127`
- Frontend polls `/sensor-latest` every 2 seconds when enabled:
  - `frontend/src/components/SensorInputForm.jsx:183-194`
- There is no timeseries chart, stream buffer, or persisted sensor history in the current app.

Impact:

- “Live sensor feed” is fair.
- “Live sensor streams” with visualization is too strong for the present implementation.

### 7. The report claims `<20 ms` real-time inference for preprocessing + inference + SHAP, but the predictor code says SHAP is the bottleneck at about 1-3 seconds

Status: False for end-to-end explainable prediction

Evidence:

- Report claims the edge node performs scaling, inference, and SHAP in real time `(<20 ms)` in `Project Report/structure/04-results.tex:141-143`.
- Predictor service comments say:
  - `SHAP TreeExplainer.shap_values() is the main bottleneck (~1-3s per call)`
  - `backend/services/predictor.py:5-10`

Impact:

- Raw model prediction may be fast.
- Explainable prediction as currently implemented is not sub-20ms end-to-end.
- This is one of the biggest factual risks in the report.

### 8. The report makes domain-specific engine claims that are not demonstrated by the notebooks

Status: Plausible but not evidenced in the project

Evidence:

- The report states the dataset is representative of a “Medium-Speed 4-Stroke Marine Diesel Engine” and discusses thermodynamic/vibration mechanisms in `Project Report/structure/03-methodology.tex:7-20`.
- The notebooks treat the dataset as a labeled CSV and do not validate the physical provenance of the data.
- The dataset itself is synthetic, and there is no data-generation note in the repo that proves those engineering specifics.

Impact:

- These claims may be acceptable as domain framing if cited from literature.
- They should not be presented as something validated by the project’s notebooks.

### 9. The repo contains mixed modeling narratives: deployed LightGBM vs experimental XGBoost/time-series work

Status: Needs cleanup

Evidence:

- Main system uses LightGBM artifacts:
  - `backend/main.py:32-43`
  - `backend/artifacts/lgbm_model.pkl`
- Extra notebook explores engineered features, model benchmarking, XGBoost, SMOTE, and time-series windows:
  - `notebooks/AIMS Model Comparison.ipynb`, cells 23, 29, 39, 45, 48
- Frontend standby text still says `Sensors: 16` and `Model: XGB`:
  - `frontend/src/components/PredictionDisplay.jsx:96-108`

Impact:

- The project story is currently fragmented.
- An examiner reading the report alongside the app can easily spot that the UI and notebooks still carry leftovers from earlier experimentation.

## Notebook-Specific Alignment

### `01_Data_Exploration_Cleaning.ipynb`

Good alignment:

- dataset loading
- class distribution analysis
- histograms
- boxplots
- correlation analysis

Note:

- notebook contains repeated/extended sections later in the file, which makes the workflow look patched over time rather than cleanly curated

### `02_Feature_Engineering_Preprocessing.ipynb`

Good alignment:

- stratified 80/20 split
- `StandardScaler`
- SMOTE after scaling
- export of arrays and preprocessor

Important correction:

- despite the report’s terminology, this notebook is more preprocessing than feature engineering; it does not create new engineered predictor columns

### `03_Model_Training_Tuning.ipynb`

Partial alignment:

- Optuna exists
- LightGBM exists
- confusion matrix and classification report exist
- feature importance export exists

Main problem:

- the notebook mixes older and newer training logic, and the saved model appears to come from the earlier path, not the later “balanced + class weights” story

### `04_Model_Explainability_Export.ipynb`

Good alignment:

- SHAP TreeExplainer
- SHAP summary plots
- SHAP bar plots
- PDPs
- explainer export

Correction needed:

- the deployed frontend consumes per-prediction SHAP values as a simple feature-importance bar view, not notebook-style SHAP force plots

### `AIMS Model Comparison.ipynb`

Important but separate:

- this notebook is not just another version of the main pipeline
- it is an experimental branch with engineered features, model benchmarking, XGBoost, and time-series concepts

Recommendation:

- treat it as an appendix or future-work experiment, not as the core evidence for the deployed system unless you fully integrate it

## Suggested Way Forward

### Best immediate option: align the report to the project that actually exists

This is the safest route if the report is due soon.

Do this:

1. Update the methodology figure to say `StandardScaler`, not `Min-Max`.
2. Remove or soften any claim that the deployed model definitely used both SMOTE and class weights unless you retrain and re-export the artifact to prove it.
3. Keep the reported held-out LightGBM result around macro F1 `0.80`, because that is close to the current artifact.
4. Rewrite the dashboard section to describe what is actually implemented:
   - latest sensor feed polling
   - prediction probabilities
   - SHAP feature-importance modal
   - PDF report generation
5. Replace the fake/mislabeled SHAP force plot with either:
   - a true force/waterfall plot exported from the notebook, or
   - a correctly labeled SHAP bar figure
6. Move SVM/RF/XGBoost comparison results into a separate “exploratory benchmarking” subsection, with a note that those experiments come from `AIMS Model Comparison.ipynb` and are not the deployed pipeline.

### Better technical option: bring the notebooks and deployed artifact back into sync

Do this if you want the report to claim the stronger modeling story.

1. Clean notebook 03 so there is one canonical training path.
2. Explicitly choose one final recipe:
   - `StandardScaler + LightGBM`
   - `StandardScaler + SMOTE + LightGBM`
   - `StandardScaler + SMOTE + class-weighted LightGBM`
3. Retrain the final model with that exact recipe.
4. Re-export:
   - `lgbm_model.pkl`
   - `feature_importance.csv`
   - SHAP figures
   - confusion matrix
   - classification report
5. Regenerate the metrics in the report from those exported artifacts only.

### Longer-term option: separate “core system” from “research extensions”

This would make the whole repo easier to defend.

Recommended structure:

- Core system:
  - the 4 LightGBM notebooks
  - backend artifacts
  - frontend/backend app
- Research extensions:
  - `AIMS Model Comparison.ipynb`
  - engineered features
  - time-series windows
  - XGBoost and other benchmark models

## Final Verdict

The report is not fabricated, but it is not fully disciplined either.

It mostly matches the broad intention of the project, and several important claims are true. But it currently overstates deployment capabilities, contains a few direct factual mismatches, and blends together experimental notebook work with the deployed LightGBM system.

If this were being submitted as-is, the highest-risk points to fix first are:

1. `Min-Max` vs `StandardScaler`
2. `<20 ms` explainable inference claim
3. SHAP force-plot claim and mislabeled figure
4. “live sensor streams” wording
5. unclear evidence for the benchmark comparison table
6. notebook 03 drift between stated and saved final model
