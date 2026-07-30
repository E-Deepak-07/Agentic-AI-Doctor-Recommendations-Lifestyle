import React, { useState } from 'react';

const LIFESTYLE_ICONS = {
  diet: '🥗',
  hydration: '💧',
  exercise: '🏃',
  sleep: '😴',
  stress_management: '🧘',
  healthy_habits: '✅',
};

const renderFormattedItem = (item) => {
  const prefixes = [
    { prefix: 'DO NOT:', label: 'DO NOT', bg: '#ef4444' },
    { prefix: 'DO:', label: 'DO', bg: '#10b981' },
    { prefix: 'AVOID:', label: 'AVOID', bg: '#dc2626' },
    { prefix: 'EAT:', label: 'EAT', bg: '#059669' },
    { prefix: 'REST PROTOCOL:', label: 'REST PROTOCOL', bg: '#f59e0b' },
    { prefix: 'CHILD NUTRITION:', label: 'CHILD NUTRITION', bg: '#8b5cf6' },
  ];

  for (const { prefix, label, bg } of prefixes) {
    if (item.startsWith(prefix)) {
      const restText = item.substring(prefix.length).trim();
      return (
        <span>
          <span style={{
            background: bg, color: '#fff', padding: '0.15rem 0.45rem',
            borderRadius: '4px', fontSize: '0.72rem', fontWeight: '700',
            marginRight: '0.5rem', display: 'inline-block'
          }}>
            {label}
          </span>
          {restText}
        </span>
      );
    }
  }
  return item;
};

const defaultBiomarker = () => ({
  test: '', value: '', unit: '', reference_range: '', status: 'Normal',
});

export default function App() {
  const [age, setAge] = useState(45);
  const [gender, setGender] = useState('MALE');
  const [pregnant, setPregnant] = useState(false);
  const [reportType, setReportType] = useState('CBC');
  const [biomarkers, setBiomarkers] = useState([
    { test: 'Hemoglobin', value: '11.5', unit: 'g/dL', reference_range: '13.8 - 17.2', status: 'Low' },
    { test: 'WBC Count', value: '12.5', unit: 'K/uL', reference_range: '4.5 - 11.0', status: 'High' },
  ]);
  const [loading3, setLoading3] = useState(false);
  const [loading4, setLoading4] = useState(false);
  const [agent3Data, setAgent3Data] = useState(null);
  const [agent4Data, setAgent4Data] = useState(null);
  const [error3, setError3] = useState('');
  const [error4, setError4] = useState('');

  const addBiomarker = () => setBiomarkers([...biomarkers, defaultBiomarker()]);

  const removeBiomarker = (idx) => {
    const updated = biomarkers.filter((_, i) => i !== idx);
    setBiomarkers(updated);
  };

  const updateBiomarker = (idx, field, value) => {
    const updated = [...biomarkers];
    updated[idx][field] = value;
    setBiomarkers(updated);
  };

  const getPayload = () => ({
    age: parseFloat(age),
    gender,
    pregnant,
    report_type: reportType,
    biomarkers: biomarkers
      .filter(b => b.test.trim())
      .map(b => ({
        test: b.test,
        value: parseFloat(b.value) || 0,
        unit: b.unit,
        reference_range: b.reference_range,
        status: b.status,
      })),
  });

  const handleRunAgent3 = async (e) => {
    e.preventDefault();
    setLoading3(true);
    setError3('');
    setAgent3Data(null);

    try {
      const res = await fetch('http://localhost:8002/run-agent3', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(getPayload()),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Agent 3 failed');
      }

      const result = await res.json();
      setAgent3Data(result.agent3_output);
    } catch (err) {
      setError3(err.message || 'An error occurred with Agent 3.');
    } finally {
      setLoading3(false);
    }
  };

  const handleRunAgent4 = async (e) => {
    e.preventDefault();
    setLoading4(true);
    setError4('');
    setAgent4Data(null);

    try {
      const res = await fetch('http://localhost:8002/run-agent4', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(getPayload()),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Agent 4 failed');
      }

      const result = await res.json();
      setAgent4Data(result.agent4_output);
    } catch (err) {
      setError4(err.message || 'An error occurred with Agent 4.');
    } finally {
      setLoading4(false);
    }
  };

  const getUrgencyClass = (urgency = '') => {
    const u = urgency.toLowerCase();
    if (u.includes('emergency')) return 'urgency-emergency';
    if (u.includes('urgent')) return 'urgency-urgent';
    if (u.includes('schedule') || u.includes('soon')) return 'urgency-schedule';
    return 'urgency-routine';
  };

  return (
    <div className="container">
      <header>
        <h1>Person 2 Workstation — Recommendations & Lifestyle</h1>
        <p className="subtitle">Powered by Agent 3 (Doctor Recommendations) & Agent 4 (Lifestyle Guidance)</p>
      </header>

      <div className="card">
        <h2>Patient Information & Biomarkers</h2>
        <form>
          <div className="form-grid">
            <div className="form-group">
              <label>Patient Age</label>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="ANY">Any</option>
              </select>
            </div>
            <div className="form-group">
              <label>Report Type</label>
              <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                {[
                  'CBC', 'Blood Sugar', 'Lipid Profile', 'Liver Function Test (LFT)', 
                  'Kidney Function Test (KFT)', 'Thyroid Profile', 'Vitamin Reports',
                  'Urinalysis', 'Hormone Panel', 'Coagulation Profile', 
                  'Iron Studies', 'Cardiac Biomarkers', 'Immunology/Allergy Panel'
                ].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="section-title">Biomarker Inputs (from Agent 2)</p>
          {biomarkers.map((b, idx) => (
            <div className="biomarker-row" key={idx}>
              <input placeholder="Test Name" value={b.test} onChange={(e) => updateBiomarker(idx, 'test', e.target.value)} />
              <input placeholder="Value" type="number" value={b.value} onChange={(e) => updateBiomarker(idx, 'value', e.target.value)} />
              <input placeholder="Unit" value={b.unit} onChange={(e) => updateBiomarker(idx, 'unit', e.target.value)} />
              <input placeholder="Ref Range (e.g. 13.8 - 17.2)" value={b.reference_range} onChange={(e) => updateBiomarker(idx, 'reference_range', e.target.value)} />
              <select value={b.status} onChange={(e) => updateBiomarker(idx, 'status', e.target.value)}>
                {['Normal', 'Low', 'High', 'Borderline', 'Critical'].map(s => <option key={s}>{s}</option>)}
              </select>
              <button type="button" className="btn-danger" onClick={() => removeBiomarker(idx)}>✕</button>
            </div>
          ))}

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <button type="button" className="btn-sm" onClick={addBiomarker}>+ Add Biomarker</button>
            <button type="button" className="btn" onClick={handleRunAgent3} disabled={loading3}>
              {loading3 ? 'Running Agent 3...' : 'Run Agent 3 (Doctor)'}
            </button>
            <button type="button" className="btn" onClick={handleRunAgent4} disabled={loading4}>
              {loading4 ? 'Running Agent 4...' : 'Run Agent 4 (Lifestyle)'}
            </button>
          </div>
          {error3 && <p className="error">{error3}</p>}
          {error4 && <p className="error">{error4}</p>}
        </form>
      </div>

      {/* Agent 3 Output */}
      {agent3Data && (
        <div className="card">
          <h2>Agent 3 — Doctor Recommendations</h2>
          <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <p className="subtitle" style={{ marginBottom: '0.4rem' }}>Urgency Level</p>
              <span className={`urgency-badge ${getUrgencyClass(agent3Data.urgency)}`}>
                {agent3Data.urgency}
              </span>
            </div>
            <div>
              <p className="subtitle" style={{ marginBottom: '0.4rem' }}>Overall Health Status</p>
              <strong style={{ fontSize: '1rem' }}>{agent3Data.overall_health_status}</strong>
            </div>
          </div>

          {agent3Data.mandatory_doctor_visit_notice && (
            <div style={{
              background: agent3Data.urgency === 'Normal' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
              borderLeft: `4px solid ${agent3Data.urgency === 'Normal' ? '#10b981' : '#ef4444'}`,
              padding: '1rem 1.25rem',
              borderRadius: '0.5rem',
              marginBottom: '1.5rem',
              color: agent3Data.urgency === 'Normal' ? '#34d399' : '#f87171',
              fontWeight: '600',
              fontSize: '0.95rem',
              lineHeight: '1.4'
            }}>
              {agent3Data.mandatory_doctor_visit_notice}
            </div>
          )}

          <p className="section-title">Recommended Specialists (Priority Order)</p>
          <div className="specialist-grid">
            {agent3Data.doctor_recommendations?.map((rec, idx) => (
              <div className="specialist-card" key={idx}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span className="priority-badge">{rec.priority}</span>
                  <strong style={{ fontSize: '1rem' }}>{rec.specialist}</strong>
                </div>
                <p style={{ color: 'var(--text-sub)', fontSize: '0.88rem' }}>{rec.reason}</p>
              </div>
            ))}
          </div>

          {agent3Data.recommended_follow_up_tests?.length > 0 && (
            <>
              <p className="section-title" style={{ marginTop: '1.5rem' }}>Recommended Follow-up Tests</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {agent3Data.recommended_follow_up_tests.map((test, i) => (
                  <span key={i} style={{
                    background: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: '1px solid #a78bfa',
                    padding: '0.3rem 0.8rem', borderRadius: '2rem', fontSize: '0.82rem'
                  }}>{test}</span>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Agent 4 Output */}
      {agent4Data && (
        <div className="card">
          <h2>Agent 4 — Lifestyle & Preventive Guidance</h2>
          <div className="lifestyle-grid">
            {Object.entries(agent4Data.recommendations || {}).map(([category, items]) => (
              items && items.length > 0 && (
                <div className="lifestyle-card" key={category}>
                  <h4>{LIFESTYLE_ICONS[category] || '📌'} {category.replace(/_/g, ' ')}</h4>
                  <ul>
                    {items.map((item, i) => <li key={i}>{renderFormattedItem(item)}</li>)}
                  </ul>
                </div>
              )
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
