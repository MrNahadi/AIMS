"""
Chart generation for AIMS PDF reports.
Produces matplotlib-based visuals saved as PNG files.
"""
import os
import numpy as np
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.gridspec import GridSpec


# ── Color Palette — Deep Maritime (matches report template) ────────────────────
NAVY      = '#0a192f'
COPPER    = '#b87333'
COPPER_LT = '#deae75'
STEEL     = '#4682b4'
CHARCOAL  = '#23272e'
MID_GRAY  = '#78788c'
SUCCESS   = '#228b5e'
WARNING   = '#c88c14'
DANGER    = '#be3232'
LIGHT_BG  = '#f8f6f1'
GRID_CLR  = '#e0ddd6'
WARM_BG   = '#fefcf8'

# Positive / Negative SHAP colours
SHAP_POS  = '#be3232'   # red  – pushes toward fault
SHAP_NEG  = '#4682b4'   # steel blue – pushes away from fault


def _apply_base_style(fig, ax):
    """Apply shared styling to every chart — refined maritime aesthetic."""
    import matplotlib
    matplotlib.rcParams['font.family'] = 'serif'
    matplotlib.rcParams['font.size'] = 10

    fig.patch.set_facecolor('white')
    ax.set_facecolor('white')
    ax.spines['top'].set_visible(False)
    ax.spines['right'].set_visible(False)
    ax.spines['left'].set_color(GRID_CLR)
    ax.spines['bottom'].set_color(GRID_CLR)
    ax.spines['left'].set_linewidth(0.6)
    ax.spines['bottom'].set_linewidth(0.6)
    ax.tick_params(colors=CHARCOAL, labelsize=9, width=0.6)


def generate_shap_waterfall(shap_values: dict, prediction_label: str,
                            output_path: str, top_n: int = 12) -> str:
    """
    Diverging horizontal bar chart for SHAP feature importance.
    Positive values (red) push toward the predicted fault;
    negative values (blue) push away.

    Returns the path to the saved PNG.
    """
    # Sort by absolute value, take top N
    sorted_items = sorted(shap_values.items(),
                          key=lambda x: abs(float(x[1])), reverse=True)[:top_n]
    # Reverse so largest bar is at top
    sorted_items = list(reversed(sorted_items))

    features = [item[0].replace('_', ' ') for item in sorted_items]
    values   = [float(item[1]) for item in sorted_items]
    colors   = [SHAP_POS if v >= 0 else SHAP_NEG for v in values]

    fig, ax = plt.subplots(figsize=(7, max(3.5, len(features) * 0.38)))
    _apply_base_style(fig, ax)

    bars = ax.barh(features, values, color=colors, height=0.65,
                   edgecolor='white', linewidth=0.5, zorder=3)

    # Zero line
    ax.axvline(0, color=CHARCOAL, linewidth=0.8, zorder=2)

    # Value labels
    for bar, val in zip(bars, values):
        x_pos = bar.get_width()
        offset = max(abs(max(values, key=abs)) * 0.03, 0.001)
        ha = 'left' if val >= 0 else 'right'
        x_text = x_pos + offset if val >= 0 else x_pos - offset
        ax.text(x_text, bar.get_y() + bar.get_height() / 2,
                f'{val:+.4f}', va='center', ha=ha,
                fontsize=8, color=CHARCOAL, fontweight='500')

    ax.set_xlabel('SHAP Value (impact on prediction)', fontsize=10,
                  color=CHARCOAL, labelpad=10, fontstyle='italic')
    ax.set_title(f'Feature Importance — "{prediction_label}"',
                 fontsize=13, fontweight='bold', color=NAVY, pad=16,
                 fontfamily='sans-serif')

    # Legend
    pos_patch = mpatches.Patch(color=SHAP_POS, label='Pushes toward fault')
    neg_patch = mpatches.Patch(color=SHAP_NEG, label='Pushes away from fault')
    ax.legend(handles=[pos_patch, neg_patch], loc='lower right',
              fontsize=8, framealpha=0.95, edgecolor=GRID_CLR,
              facecolor='white', fancybox=False)

    ax.grid(axis='x', linestyle='--', alpha=0.4, color=GRID_CLR, zorder=0)
    ax.set_xlim(auto=True)
    plt.tight_layout()

    filepath = os.path.join(output_path, 'shap_chart.png')
    fig.savefig(filepath, dpi=200, bbox_inches='tight',
                facecolor='white', edgecolor='none')
    plt.close(fig)
    return filepath


def generate_probability_chart(probabilities: dict, prediction_label: str,
                               output_path: str) -> str:
    """
    Horizontal bar chart showing confidence distribution across fault types.
    The predicted class is highlighted.

    Returns the path to the saved PNG.
    """
    sorted_items = sorted(probabilities.items(),
                          key=lambda x: x[1], reverse=True)

    labels  = [item[0].replace('_', ' ') for item in sorted_items]
    values  = [item[1] * 100 for item in sorted_items]
    colors  = []
    for item in sorted_items:
        if item[0] == prediction_label:
            if prediction_label == 'Normal':
                colors.append(SUCCESS)
            else:
                colors.append(COPPER)
        else:
            colors.append('#d5d0c8')  # warm muted gray

    # Reverse for top-down display
    labels.reverse(); values.reverse(); colors.reverse()

    fig, ax = plt.subplots(figsize=(7, max(3, len(labels) * 0.4)))
    _apply_base_style(fig, ax)

    bars = ax.barh(labels, values, color=colors, height=0.6,
                   edgecolor='white', linewidth=0.5, zorder=3)

    for bar, val in zip(bars, values):
        ax.text(bar.get_width() + 0.8, bar.get_y() + bar.get_height() / 2,
                f'{val:.1f}%', va='center', ha='left',
                fontsize=8.5, color=CHARCOAL, fontweight='500')

    ax.set_xlabel('Probability (%)', fontsize=10, color=CHARCOAL,
                  labelpad=10, fontstyle='italic')
    ax.set_title('Fault Classification Confidence',
                 fontsize=13, fontweight='bold', color=NAVY, pad=16,
                 fontfamily='sans-serif')
    ax.set_xlim(0, max(values) * 1.18)
    ax.grid(axis='x', linestyle='--', alpha=0.4, color=GRID_CLR, zorder=0)

    plt.tight_layout()
    filepath = os.path.join(output_path, 'probability_chart.png')
    fig.savefig(filepath, dpi=200, bbox_inches='tight',
                facecolor='white', edgecolor='none')
    plt.close(fig)
    return filepath


def generate_sensor_deviation_chart(sensor_data: dict, output_path: str) -> str:
    """
    Radar / polar chart showing sensor readings normalised to their
    typical operating range.  Gives a quick 'health silhouette'.

    Returns the path to the saved PNG.
    """
    # Typical baseline ranges (mid-values) aligned with normal operating presets
    baselines = {
        'Shaft_RPM': 950, 'Engine_Load': 70, 'Fuel_Flow': 130,
        'Air_Pressure': 1.2, 'Ambient_Temp': 28, 'Oil_Temp': 80,
        'Oil_Pressure': 3.5, 'Vibration_X': 0.05, 'Vibration_Y': 0.05,
        'Vibration_Z': 0.06,
        'Cylinder1_Pressure': 145, 'Cylinder1_Exhaust_Temp': 420,
        'Cylinder2_Pressure': 145, 'Cylinder2_Exhaust_Temp': 420,
        'Cylinder3_Pressure': 145, 'Cylinder3_Exhaust_Temp': 420,
        'Cylinder4_Pressure': 145, 'Cylinder4_Exhaust_Temp': 420,
    }

    features = list(sensor_data.keys())
    values   = []
    for f in features:
        baseline = baselines.get(f, 1)
        if baseline == 0:
            baseline = 1
        values.append(float(sensor_data[f]) / baseline)

    N = len(features)
    angles = np.linspace(0, 2 * np.pi, N, endpoint=False).tolist()
    # Close the polygon
    values += values[:1]
    angles += angles[:1]

    fig, ax = plt.subplots(figsize=(6, 6), subplot_kw=dict(polar=True))
    fig.patch.set_facecolor('white')

    # ── Polygon grid instead of circular ──
    # Completely suppress the default circular grid and spines
    ax.grid(False)
    ax.spines['polar'].set_visible(False)
    ax.set_yticklabels([])
    ax.set_rticks([])

    # Draw polygon grid rings at several radii
    grid_angles = np.linspace(0, 2 * np.pi, N, endpoint=False).tolist()
    grid_angles_closed = grid_angles + grid_angles[:1]
    r_max = max(max(values), 1.0) * 1.15
    n_rings = 5
    for i in range(1, n_rings + 1):
        r = r_max * i / n_rings
        ring_vals = [r] * (N + 1)
        ax.plot(grid_angles_closed, ring_vals, color=GRID_CLR,
                linewidth=0.5, linestyle='-', zorder=0)

    # Draw spoke lines
    for a in grid_angles:
        ax.plot([a, a], [0, r_max], color=GRID_CLR, linewidth=0.5, zorder=0)

    ax.set_ylim(0, r_max)

    # Baseline ring (ideal = 1.0) — octagonal
    ax.plot(grid_angles_closed, [1.0] * (N + 1), color=COPPER_LT,
            linewidth=1.5, linestyle='--', label='Baseline', zorder=2)
    ax.fill(grid_angles_closed, [1.0] * (N + 1), color=COPPER_LT, alpha=0.06)

    # Actual readings
    ax.plot(angles, values, color=STEEL, linewidth=2.2, zorder=3)
    ax.fill(angles, values, color=STEEL, alpha=0.12)

    # Markers
    ax.scatter(angles[:-1], values[:-1], color=STEEL, s=32, zorder=4,
               edgecolors='white', linewidths=1.0)

    # Labels
    short_labels = [f.replace('_', '\n').replace('Cylinder', 'Cyl') for f in features]
    ax.set_xticks(angles[:-1])
    ax.set_xticklabels(short_labels, fontsize=7, color=CHARCOAL)

    ax.set_title('Sensor Health Profile',
                 fontsize=13, fontweight='bold', color=NAVY, pad=22,
                 fontfamily='sans-serif')

    ax.legend(loc='upper right', bbox_to_anchor=(1.25, 1.1),
              fontsize=8, framealpha=0.95, edgecolor=GRID_CLR,
              facecolor='white', fancybox=False)

    plt.tight_layout()
    filepath = os.path.join(output_path, 'sensor_radar.png')
    fig.savefig(filepath, dpi=200, bbox_inches='tight',
                facecolor='white', edgecolor='none')
    plt.close(fig)
    return filepath


def generate_all_charts(data: dict, output_dir: str) -> dict:
    """
    Generate all report charts and return a dict of chart name -> file path.
    Only generates charts for which data is available.
    """
    charts = {}

    prediction_label = data.get('prediction_label', 'Unknown')

    # 1. SHAP waterfall
    shap_values = data.get('shap_values')
    if shap_values and isinstance(shap_values, dict) and len(shap_values) > 0:
        try:
            charts['shap_chart'] = generate_shap_waterfall(
                shap_values, prediction_label, output_dir)
        except Exception as e:
            print(f"SHAP chart generation failed: {e}")

    # 2. Probability distribution
    probabilities = data.get('probabilities')
    if probabilities and isinstance(probabilities, dict) and len(probabilities) > 0:
        try:
            charts['probability_chart'] = generate_probability_chart(
                probabilities, prediction_label, output_dir)
        except Exception as e:
            print(f"Probability chart generation failed: {e}")

    # 3. Sensor radar
    sensor_data = data.get('sensor_data')
    if sensor_data and isinstance(sensor_data, dict) and len(sensor_data) > 0:
        try:
            charts['sensor_radar'] = generate_sensor_deviation_chart(
                sensor_data, output_dir)
        except Exception as e:
            print(f"Sensor radar generation failed: {e}")

    return charts
