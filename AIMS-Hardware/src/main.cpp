#include <WiFi.h>
#include <HTTPClient.h>

const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* API_URL = "http://192.168.1.100:8000/sensor-ingest";

const unsigned long POST_INTERVAL_MS = 5000;
const unsigned long PROFILE_ROTATION_MS = 45000;

struct SensorPayload {
  float Shaft_RPM;
  float Engine_Load;
  float Fuel_Flow;
  float Air_Pressure;
  float Ambient_Temp;
  float Oil_Temp;
  float Oil_Pressure;
  float Vibration_X;
  float Vibration_Y;
  float Vibration_Z;
  float Cylinder1_Pressure;
  float Cylinder1_Exhaust_Temp;
  float Cylinder2_Pressure;
  float Cylinder2_Exhaust_Temp;
  float Cylinder3_Pressure;
  float Cylinder3_Exhaust_Temp;
  float Cylinder4_Pressure;
  float Cylinder4_Exhaust_Temp;
};

SensorPayload profiles[] = {
  {950, 70, 130, 1.2, 28, 80, 3.5, 0.05, 0.05, 0.06, 145, 420, 145, 420, 145, 420, 145, 420},
  {1000, 84, 146, 1.15, 29, 83, 3.1, 0.06, 0.07, 0.08, 145, 440, 145, 438, 145, 439, 145, 441},
  {960, 72, 128, 1.2, 28, 99, 1.9, 0.06, 0.06, 0.07, 145, 448, 145, 447, 145, 449, 145, 448},
  {940, 68, 118, 0.92, 27, 82, 3.4, 0.05, 0.05, 0.06, 145, 432, 145, 431, 145, 430, 145, 433},
  {930, 66, 126, 1.18, 28, 81, 2.2, 0.11, 0.10, 0.42, 145, 478, 145, 474, 145, 476, 145, 475}
};

const char* profileNames[] = {
  "Normal Cruise",
  "Cooling Stress",
  "Oil Degradation",
  "Air Intake Restriction",
  "Vibration Anomaly"
};

const int profileCount = sizeof(profiles) / sizeof(profiles[0]);
int currentProfileIndex = 0;
unsigned long lastPostTime = 0;
unsigned long lastProfileRotationTime = 0;

float jitter(float baseValue, float percentage) {
  long scaled = random(-1000, 1001);
  float ratio = scaled / 1000.0;
  return baseValue + (baseValue * percentage * ratio);
}

float clampFloat(float value, float minimumValue, float maximumValue) {
  if (value < minimumValue) {
    return minimumValue;
  }
  if (value > maximumValue) {
    return maximumValue;
  }
  return value;
}

SensorPayload buildPayload() {
  SensorPayload base = profiles[currentProfileIndex];
  SensorPayload payload;

  payload.Shaft_RPM = clampFloat(jitter(base.Shaft_RPM, 0.015), 700, 1200);
  payload.Engine_Load = clampFloat(jitter(base.Engine_Load, 0.02), 0, 100);
  payload.Fuel_Flow = clampFloat(jitter(base.Fuel_Flow, 0.03), 0, 250);
  payload.Air_Pressure = clampFloat(jitter(base.Air_Pressure, 0.02), 0.5, 2.5);
  payload.Ambient_Temp = clampFloat(jitter(base.Ambient_Temp, 0.02), 10, 60);
  payload.Oil_Temp = clampFloat(jitter(base.Oil_Temp, 0.015), 20, 130);
  payload.Oil_Pressure = clampFloat(jitter(base.Oil_Pressure, 0.04), 0.5, 6.0);
  payload.Vibration_X = clampFloat(jitter(base.Vibration_X, 0.10), 0.0, 1.5);
  payload.Vibration_Y = clampFloat(jitter(base.Vibration_Y, 0.10), 0.0, 1.5);
  payload.Vibration_Z = clampFloat(jitter(base.Vibration_Z, 0.10), 0.0, 1.5);
  payload.Cylinder1_Pressure = clampFloat(jitter(base.Cylinder1_Pressure, 0.01), 80, 200);
  payload.Cylinder1_Exhaust_Temp = clampFloat(jitter(base.Cylinder1_Exhaust_Temp, 0.015), 250, 650);
  payload.Cylinder2_Pressure = clampFloat(jitter(base.Cylinder2_Pressure, 0.01), 80, 200);
  payload.Cylinder2_Exhaust_Temp = clampFloat(jitter(base.Cylinder2_Exhaust_Temp, 0.015), 250, 650);
  payload.Cylinder3_Pressure = clampFloat(jitter(base.Cylinder3_Pressure, 0.01), 80, 200);
  payload.Cylinder3_Exhaust_Temp = clampFloat(jitter(base.Cylinder3_Exhaust_Temp, 0.015), 250, 650);
  payload.Cylinder4_Pressure = clampFloat(jitter(base.Cylinder4_Pressure, 0.01), 80, 200);
  payload.Cylinder4_Exhaust_Temp = clampFloat(jitter(base.Cylinder4_Exhaust_Temp, 0.015), 250, 650);

  return payload;
}

String toJson(const SensorPayload& payload) {
  String json = "{";
  json += "\"Shaft_RPM\":" + String(payload.Shaft_RPM, 2) + ",";
  json += "\"Engine_Load\":" + String(payload.Engine_Load, 2) + ",";
  json += "\"Fuel_Flow\":" + String(payload.Fuel_Flow, 2) + ",";
  json += "\"Air_Pressure\":" + String(payload.Air_Pressure, 3) + ",";
  json += "\"Ambient_Temp\":" + String(payload.Ambient_Temp, 2) + ",";
  json += "\"Oil_Temp\":" + String(payload.Oil_Temp, 2) + ",";
  json += "\"Oil_Pressure\":" + String(payload.Oil_Pressure, 3) + ",";
  json += "\"Vibration_X\":" + String(payload.Vibration_X, 3) + ",";
  json += "\"Vibration_Y\":" + String(payload.Vibration_Y, 3) + ",";
  json += "\"Vibration_Z\":" + String(payload.Vibration_Z, 3) + ",";
  json += "\"Cylinder1_Pressure\":" + String(payload.Cylinder1_Pressure, 2) + ",";
  json += "\"Cylinder1_Exhaust_Temp\":" + String(payload.Cylinder1_Exhaust_Temp, 2) + ",";
  json += "\"Cylinder2_Pressure\":" + String(payload.Cylinder2_Pressure, 2) + ",";
  json += "\"Cylinder2_Exhaust_Temp\":" + String(payload.Cylinder2_Exhaust_Temp, 2) + ",";
  json += "\"Cylinder3_Pressure\":" + String(payload.Cylinder3_Pressure, 2) + ",";
  json += "\"Cylinder3_Exhaust_Temp\":" + String(payload.Cylinder3_Exhaust_Temp, 2) + ",";
  json += "\"Cylinder4_Pressure\":" + String(payload.Cylinder4_Pressure, 2) + ",";
  json += "\"Cylinder4_Exhaust_Temp\":" + String(payload.Cylinder4_Exhaust_Temp, 2);
  json += "}";
  return json;
}

void connectToWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.print("Connected. ESP32 IP: ");
  Serial.println(WiFi.localIP());
}

void postSensorPayload(const String& jsonPayload) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected. Reconnecting.");
    connectToWiFi();
  }

  HTTPClient http;
  http.begin(API_URL);
  http.addHeader("Content-Type", "application/json");

  int responseCode = http.POST(jsonPayload);
  Serial.print("Profile: ");
  Serial.print(profileNames[currentProfileIndex]);
  Serial.print(" | HTTP status: ");
  Serial.println(responseCode);

  if (responseCode > 0) {
    String responseBody = http.getString();
    Serial.println(responseBody);
  } else {
    Serial.print("POST failed: ");
    Serial.println(http.errorToString(responseCode));
  }

  http.end();
}

void rotateProfileIfNeeded() {
  unsigned long currentTime = millis();
  if (currentTime - lastProfileRotationTime < PROFILE_ROTATION_MS) {
    return;
  }

  currentProfileIndex = (currentProfileIndex + 1) % profileCount;
  lastProfileRotationTime = currentTime;

  Serial.print("Switched simulation profile to: ");
  Serial.println(profileNames[currentProfileIndex]);
}

void setup() {
  Serial.begin(115200);
  delay(1000);

  randomSeed((uint32_t) esp_random());
  connectToWiFi();

  Serial.println("ESP32 sensor simulator started.");
  Serial.print("Posting to: ");
  Serial.println(API_URL);
  Serial.print("Starting profile: ");
  Serial.println(profileNames[currentProfileIndex]);

  lastProfileRotationTime = millis();
}

void loop() {
  rotateProfileIfNeeded();

  unsigned long currentTime = millis();
  if (currentTime - lastPostTime < POST_INTERVAL_MS) {
    delay(50);
    return;
  }

  SensorPayload payload = buildPayload();
  String jsonPayload = toJson(payload);

  Serial.println(jsonPayload);
  postSensorPayload(jsonPayload);

  lastPostTime = currentTime;
}
