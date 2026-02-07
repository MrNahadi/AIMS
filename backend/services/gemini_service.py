
import os
from google import genai
from typing import Optional, List
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

MODEL_NAME = 'gemini-2.5-flash-lite'

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if self.api_key:
            self.client = genai.Client(api_key=self.api_key)
        else:
            self.client = None

    def generate_maintenance_recommendations(self, fault_type: str, sensor_data: dict, shap_values: Optional[dict] = None) -> str:
        """
        Generates maintenance recommendations using Google Gemini.
        
        Args:
            fault_type: The predicted fault type.
            sensor_data: Dictionary of sensor readings.
            shap_values: Optional dictionary of feature importance values.
            
        Returns:
            A string containing the recommendations.
            
        Raises:
            Exception: If API key is missing or generation fails.
        """
        if not self.client:
            raise Exception("Gemini API key not configured.")

        # Construct prompt
        prompt = f"""
        You are an expert marine engineer AI assistant.
        The system has detected a potential fault in a marine diesel engine: "{fault_type}".
        
        Sensor Readings:
        {sensor_data}
        
        """
        
        if shap_values:
            prompt += f"\nKey contributing factors (SHAP values):\n{shap_values}\n"
            
        prompt += """
        Based on these readings and the fault type, provide a concise, actionable list of maintenance recommendations.
        Format the output as a bulleted list of specific actions the crew should take immediately.
        Do not include generic advice if possible; focus on the specific sensor anomalies.
        Keep the tone professional and urgent if the fault is critical.
        """

        try:
            response = self.client.models.generate_content(
                model=MODEL_NAME,
                contents=prompt,
            )
            return response.text
        except Exception as e:
            raise Exception(f"Gemini generation failed: {str(e)}")

# Singleton instance
gemini_service = GeminiService()
