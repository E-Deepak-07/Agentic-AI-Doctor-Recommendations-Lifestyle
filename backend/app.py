import os
import logging
import sys
from pathlib import Path
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Ensure project root is in sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.append(str(PROJECT_ROOT))

from src.agents.doctor_recommendation_agent import DoctorRecommendationAgent
from src.agents.lifestyle_agent import LifestyleAgent
from src.schemas import PatientMetadata, Agent2Output, Agent2Parameter, Agent3Output, Agent4Output
from src.state import GraphState

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("Person2API")

app = FastAPI(
    title="Person 2 API — Doctor Recommendations & Lifestyle Guidance (Agents 3 & 4)",
    description="Backend API for specialist matching, urgency level determination, and 6-category lifestyle recommendations.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class BiomarkerInput(BaseModel):
    test: str
    value: float
    unit: str
    reference_range: str
    status: str

class AnalyzePerson2Request(BaseModel):
    age: float = Field(30.0, description="Patient age in years")
    gender: str = Field("ANY", description="Patient gender (MALE, FEMALE, ANY)")
    pregnant: bool = Field(False, description="Whether female patient is pregnant")
    report_type: str = Field("CBC", description="Report category")
    biomarkers: List[BiomarkerInput] = Field(default_factory=list, description="Interpreted biomarkers from Agent 2")

doctor_agent = DoctorRecommendationAgent()
lifestyle_agent = LifestyleAgent()

@app.get("/health")
def health_check():
    return {"status": "ok", "workstation": "Person 2 (Agents 3 & 4)", "port": 8002}

def build_initial_state(req: AnalyzePerson2Request) -> GraphState:
    patient = PatientMetadata(
        age=req.age,
        gender=req.gender.upper(),
        pregnancy_status=req.pregnant
    )

    agent2_parameters = []
    for b in req.biomarkers:
        agent2_parameters.append(Agent2Parameter(
            test=b.test,
            value=b.value,
            unit=b.unit,
            reference_range=b.reference_range,
            status=b.status,
            severity="High" if b.status in ["High", "Critical"] else "Normal",
            explanation=f"Measures {b.test} level",
            importance="Clinical baseline",
            possible_reasons=[],
            general_health_implications=f"Observed value is {b.status}"
        ))

    has_abnormal = any(b.status != "Normal" for b in req.biomarkers)
    overall_status = "Needs Medical Review" if has_abnormal else "Normal"

    agent2_out = Agent2Output(
        report_type=req.report_type,
        overall_status=overall_status,
        parameters=agent2_parameters
    )

    return {
        "patient_metadata": patient,
        "agent2_output": agent2_out,
        "errors": []
    }

@app.post("/recommend-person2")
def recommend_person2(req: AnalyzePerson2Request):
    try:
        state = build_initial_state(req)

        # Run Agent 3
        res3 = doctor_agent(state)
        state.update(res3)

        # Run Agent 4
        res4 = lifestyle_agent(state)
        state.update(res4)

        agent3_out: Agent3Output = state.get("agent3_output")
        agent4_out: Agent4Output = state.get("agent4_output")

        return {
            "agent3_output": agent3_out.model_dump() if agent3_out else None,
            "agent4_output": agent4_out.model_dump() if agent4_out else None,
            "errors": state.get("errors", [])
        }
    except Exception as e:
        logger.error(f"Person 2 processing error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/run-agent3")
def run_agent3(req: AnalyzePerson2Request):
    try:
        state = build_initial_state(req)
        res3 = doctor_agent(state)
        state.update(res3)
        agent3_out: Agent3Output = state.get("agent3_output")
        return {
            "agent3_output": agent3_out.model_dump() if agent3_out else None,
            "errors": state.get("errors", [])
        }
    except Exception as e:
        logger.error(f"Agent 3 processing error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/run-agent4")
def run_agent4(req: AnalyzePerson2Request):
    try:
        state = build_initial_state(req)
        res4 = lifestyle_agent(state)
        state.update(res4)
        agent4_out: Agent4Output = state.get("agent4_output")
        return {
            "agent4_output": agent4_out.model_dump() if agent4_out else None,
            "errors": state.get("errors", [])
        }
    except Exception as e:
        logger.error(f"Agent 4 processing error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)
