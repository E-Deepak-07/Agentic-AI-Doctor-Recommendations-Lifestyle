# 👤 Person 2 Workstation — Doctor Recommendations & Lifestyle Guidance (Agents 3 & 4)

## 📌 Assigned Agents
- **Agent 3** (`DoctorRecommendationAgent`): Maps abnormal biomarkers to medical specialists with priority ranking and urgency level (`Routine`, `Schedule Soon`, `Urgent`, `Emergency`).
- **Agent 4** (`LifestyleAgent`): Generates 6-category preventive health guidance (Diet, Hydration, Exercise, Sleep, Stress, Healthy Habits).

---

## 🚀 Run Commands for Person 2 PC

### **Option 1: One-Click Startup (Windows)**
Double click `run_person2.bat` in this folder.

### **Option 2: Terminal Commands**

#### **Terminal 1 — Backend API**
```bash
cd backend
python app.py
```
*(Backend runs at http://localhost:8002)*

#### **Terminal 2 — Frontend Dashboard**
```bash
cd frontend
npm run dev
```
*(Frontend runs at http://localhost:5175)*

---

## 🎯 Presentation Talking Points for Person 2
1. **Agent 3**: Enter biomarker data with abnormal flags (Low, High, Critical) and show how the engine maps to the correct specialist (Endocrinologist, Hematologist, Cardiologist, etc.), assigns priority order, determines urgency level, and recommends follow-up tests.
2. **Agent 4**: Show how the 6-card lifestyle grid adapts its recommendations based on the patient's specific clinical findings (e.g. iron-rich foods for low Hemoglobin, low-sugar diet for high HbA1c).
