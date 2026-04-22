import shutil
import os
import re
import tempfile
import subprocess
from datetime import datetime
from jinja2 import Environment, FileSystemLoader
from backend.services.chart_generator import generate_all_charts


def _escape_latex(text):
    """Escape LaTeX special characters in a string."""
    if not isinstance(text, str):
        text = str(text)
    # Replace backslash first, then other specials
    conv = {
        '&': r'\&',
        '%': r'\%',
        '$': r'\$',
        '#': r'\#',
        '_': r'\_\allowbreak{}',
        '{': r'\{',
        '}': r'\}',
        '~': r'\textasciitilde{}',
        '^': r'\^{}',
    }
    regex = re.compile('|'.join(re.escape(key) for key in conv))
    return regex.sub(lambda match: conv[match.group()], text)


def _markdown_to_latex(text):
    """
    Convert Gemini markdown recommendations to LaTeX.
    Handles bold (**text**), bullet points (* / - / •), and numbered lists.
    """
    if not isinstance(text, str) or not text.strip():
        return ""

    lines = text.strip().split('\n')
    latex_lines = []
    in_itemize = False

    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue

        # Detect bullet / numbered list items
        is_bullet = re.match(r'^[\*\-•]\s+', stripped)
        is_numbered = re.match(r'^\d+[\.\)]\s+', stripped)

        if is_bullet or is_numbered:
            # Strip the bullet marker
            if is_bullet:
                content = re.sub(r'^[\*\-•]\s+', '', stripped)
            else:
                content = re.sub(r'^\d+[\.\)]\s+', '', stripped)

            # Convert bold markdown **text** to \textbf{text}
            content = re.sub(r'\*\*(.+?)\*\*', r'\\textbf{\1}', content)
            # Escape LaTeX special chars (but not our \textbf commands)
            content = _escape_latex_preserving_commands(content)

            if not in_itemize:
                latex_lines.append(r'\begin{itemize}')
                in_itemize = True
            latex_lines.append(f'  \\item {content}')
        else:
            # Close any open list
            if in_itemize:
                latex_lines.append(r'\end{itemize}')
                in_itemize = False

            # Handle headings (### text or ** text **)
            heading_match = re.match(r'^#{1,4}\s+(.+)$', stripped)
            if heading_match:
                heading = _escape_latex(heading_match.group(1))
                latex_lines.append(f'\\textbf{{{heading}}}\\\\')
            else:
                # Convert bold markdown and escape
                content = re.sub(r'\*\*(.+?)\*\*', r'\\textbf{\1}', stripped)
                content = _escape_latex_preserving_commands(content)
                latex_lines.append(content + '\\\\')

    if in_itemize:
        latex_lines.append(r'\end{itemize}')

    return '\n'.join(latex_lines)


def _escape_latex_preserving_commands(text):
    """
    Escape LaTeX special characters while preserving already-inserted
    LaTeX commands like \\textbf{...}.
    """
    # Temporarily replace LaTeX commands with placeholders
    commands = []
    def _save_command(match):
        commands.append(match.group(0))
        return f'\x00LATEXCMD{len(commands) - 1}\x00'

    text = re.sub(r'\\textbf\{[^}]*\}', _save_command, text)

    # Escape special chars
    text = _escape_latex(text)

    # Restore commands
    for i, cmd in enumerate(commands):
        text = text.replace(f'\x00LATEXCMD{i}\x00', cmd)

    return text


class ReportService:
    def __init__(self):
        self.template_dir = os.path.join(os.path.dirname(__file__), '..', 'templates')
        self.template_dir = os.path.abspath(self.template_dir)
        self.env = Environment(
            loader=FileSystemLoader(self.template_dir),
            block_start_string='\\BLOCK{',
            block_end_string='}',
            variable_start_string='\\VAR{',
            variable_end_string='}',
            comment_start_string='\\#{',
            comment_end_string='}',
            line_statement_prefix='%%',
            line_comment_prefix='%#',
            trim_blocks=True,
            autoescape=False,
        )

    def _prepare_data(self, data: dict) -> dict:
        """Prepare and sanitize data for LaTeX rendering."""
        prepared = {}

        prediction_label = str(data.get("prediction_label", "Unknown"))
        confidence_value = str(data.get("confidence", "N/A"))

        prepared["date"] = _escape_latex(
            data.get("date", datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
        )
        prepared["prediction_label"] = _escape_latex(
            prediction_label
        )
        prepared["confidence"] = _escape_latex(
            confidence_value
        )

        if prediction_label == "Normal":
            prepared["severity_label"] = "Nominal"
            prepared["severity_color"] = "goodgreen"
            prepared["executive_statement"] = (
                "The submitted engine telemetry is consistent with nominal operating "
                "conditions. No immediate fault condition has been identified by the model."
            )
        elif prediction_label in {
            "Fuel Injection Fault",
            "Cooling System Fault",
            "Turbocharger Fault",
            "Air Intake Restriction",
        }:
            prepared["severity_label"] = "Advisory"
            prepared["severity_color"] = "amber"
            prepared["executive_statement"] = (
                "The model detected a non-critical but actionable fault signature. "
                "Engineering review and targeted corrective action are recommended."
            )
        else:
            prepared["severity_label"] = "Critical"
            prepared["severity_color"] = "dangerred"
            prepared["executive_statement"] = (
                "The model detected a high-risk fault signature that may affect engine "
                "reliability or safe operation. Immediate engineering attention is advised."
            )

        prepared["executive_statement"] = _escape_latex(prepared["executive_statement"])

        # sensor_data: convert dict to list of (escaped_key, escaped_value) tuples
        sensor_data = data.get("sensor_data", {})
        if isinstance(sensor_data, dict):
            prepared["sensor_data"] = [
                (_escape_latex(str(k)), _escape_latex(str(v)))
                for k, v in sensor_data.items()
            ]
        else:
            prepared["sensor_data"] = []

        # shap_values: convert dict to sorted list of (escaped_key, escaped_value) tuples
        shap_values = data.get("shap_values")
        if shap_values and isinstance(shap_values, dict):
            sorted_shap = sorted(shap_values.items(), key=lambda x: abs(float(x[1])), reverse=True)
            prepared["shap_values"] = [
                (_escape_latex(str(k)), _escape_latex(f"{float(v):.4f}"))
                for k, v in sorted_shap
            ]
            prepared["top_features"] = [
                _escape_latex(str(k).replace("_", " "))
                for k, _ in sorted_shap[:3]
            ]
        else:
            prepared["shap_values"] = None
            prepared["top_features"] = []

        recommendations = data.get("recommendations")
        if recommendations:
            prepared["recommendations"] = _markdown_to_latex(str(recommendations))
        else:
            prepared["recommendations"] = None

        return prepared

    def generate_report(self, data: dict) -> str:
        """
        Generates a PDF report from the data.
        
        Args:
            data: Dictionary containing prediction_label, confidence,
                  sensor_data, shap_values, probabilities,
                  and optionally recommendations.
            
        Returns:
            Path to the generated PDF file.
            
        Raises:
            Exception: If LaTeX compilation fails.
        """
        template = self.env.get_template("report_template.tex")
        prepared = self._prepare_data(data)

        # Create a temporary directory for compilation
        with tempfile.TemporaryDirectory() as temp_dir:
            # ── Generate charts ────────────────────────────────────────
            try:
                charts = generate_all_charts(data, temp_dir)
                for chart_name, chart_path in charts.items():
                    # Use the filename only (files are in the same dir as .tex)
                    prepared[f"{chart_name}_path"] = os.path.basename(chart_path)
            except Exception as e:
                print(f"Chart generation failed (non-fatal): {e}")

            # ── Resolve logo path ──────────────────────────────────────
            logo_candidates = [
                os.path.abspath(os.path.join(
                    os.path.dirname(__file__), '..', 'templates', 'HDlogo.png')),
                os.path.abspath(os.path.join(
                    os.path.dirname(__file__), '..', 'templates', 'Union.png')),
            ]
            prepared['logo_path'] = None
            for logo_src in logo_candidates:
                if os.path.exists(logo_src):
                    logo_dest = os.path.join(temp_dir, 'logo.png')
                    shutil.copy2(logo_src, logo_dest)
                    prepared['logo_path'] = 'logo.png'
                    break

            rendered_tex = template.render(prepared)

            tex_file_path = os.path.join(temp_dir, "report.tex")
            with open(tex_file_path, "w") as f:
                f.write(rendered_tex)

            # Compile LaTeX to PDF (two passes for references)
            for i in range(2):
                result = subprocess.run(
                    [
                        "pdflatex",
                        "-interaction=nonstopmode",
                        "-output-directory", temp_dir,
                        tex_file_path,
                    ],
                    check=False,
                    cwd=temp_dir,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                )
                if result.returncode != 0:
                    print(f"pdflatex pass {i+1} returned code {result.returncode}")
                    if result.stdout:
                        print(f"stdout: {result.stdout.decode(errors='replace')[-2000:]}")

            temp_pdf_path = os.path.join(temp_dir, "report.pdf")
            if not os.path.exists(temp_pdf_path):
                # Grab the log for debugging
                log_path = os.path.join(temp_dir, "report.log")
                log_tail = ""
                if os.path.exists(log_path):
                    with open(log_path) as lf:
                        log_tail = lf.read()[-3000:]
                raise Exception(f"PDF was not generated. LaTeX log tail:\n{log_tail}")

            # Copy PDF to persistent output directory
            output_dir = os.path.join(os.path.dirname(__file__), '..', 'generated_reports')
            output_dir = os.path.abspath(output_dir)
            os.makedirs(output_dir, exist_ok=True)
            final_pdf_path = os.path.join(
                output_dir,
                f"report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
            )
            shutil.move(temp_pdf_path, final_pdf_path)
            return final_pdf_path


report_service = ReportService()
