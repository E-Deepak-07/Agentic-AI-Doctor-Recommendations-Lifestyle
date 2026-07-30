from app import AnalyzePerson2Request, BiomarkerInput, recommend_person2
import json

req = AnalyzePerson2Request(
    age=45,
    gender="MALE",
    pregnant=False,
    report_type="CBC",
    biomarkers=[
        BiomarkerInput(test="Hemoglobin", value=11.2, unit="g/dL", reference_range="13.8 - 17.2", status="Low"),
        BiomarkerInput(test="Fasting Blood Sugar", value=135.0, unit="mg/dL", reference_range="70 - 100", status="High")
    ]
)

try:
    res = recommend_person2(req)
    print(json.dumps(res, indent=2))
except Exception as e:
    print("ERROR:", str(e))
