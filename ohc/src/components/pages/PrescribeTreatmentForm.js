import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom';

const API_BASE = process.env.REACT_APP_API_URL;

const PrescribeTreatmentForm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [employeeId, setEmployeeId] = useState('');
  const [isEmployeeVerified, setIsEmployeeVerified] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState('');
  const [selectedFrequency, setSelectedFrequency] = useState('');
  const [selectedOintment, setSelectedOintment] = useState('');
  const [selectedEyedrop, setSelectedEyedrop] = useState('');
  const [injectionRows, setInjectionRows] = useState([{ injection: '', dose: '' }]);
  const [selectedBloodTest, setSelectedBloodTest] = useState('');
  const [selectedScan, setSelectedScan] = useState('');
  const [testScanRecommendation, setTestScanRecommendation] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [referredHospitalType, setReferredHospitalType] = useState('');
  const [selectedPrivateHospital, setSelectedPrivateHospital] = useState('');
  const [medicalFitnessStatus, setMedicalFitnessStatus] = useState('');
  const [chiefComplaints, setChiefComplaints] = useState('');
  const [instructions, setInstructions] = useState('');
  const [noteFinding, setNoteFinding] = useState('');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  const [icdQuery, setIcdQuery] = useState('');
  const [icdOptions, setIcdOptions] = useState([]);
  const [isTranslating, setIsTranslating] = useState(false);
  const [errors, setErrors] = useState({});
  const [injectionOptions, setInjectionOptions] = useState([]);
  const [medicineOptions, setMedicineOptions] = useState([]);
  const [eyedropOptions, setEyedropOptions] = useState([]);
  const [injectionOptionsLoading, setInjectionOptionsLoading] = useState(false);
  const [medicineOptionsLoading, setMedicineOptionsLoading] = useState(false);
  const [eyedropOptionsLoading, setEyedropOptionsLoading] = useState(false);
  const ICD_MAX_LENGTH = 1000;

  useEffect(() => {
    const routeEmployeeId = String(location.state?.employeeId ?? '').trim();
    if (!routeEmployeeId) return;

    setEmployeeId(routeEmployeeId);
    setIsEmployeeVerified(false);
  }, [location.state]);

  useEffect(() => {
    let isMounted = true;

    const loadIcdCodes = async () => {
      try {
        const response = await fetch(`${API_BASE}/Patient/getICDCode`);
        if (!response.ok) {
          throw new Error(`ICD fetch failed with status ${response.status}`);
        }

        const data = await response.json();
        const list = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
        const normalizeItem = (item) => {
          if (typeof item === 'string') return item.trim();
          if (!item || typeof item !== 'object') return '';

          const condition = item.condition || item.conditionName || item.name || item.Condition || item.ConditionName;
          const code = item.icdCode || item.code || item.ICDCode || item.ICD || item.Code;
          const notes = item.notes || item.Notes || '';
          const label = [condition, code].filter(Boolean).join(' - ');

          if (!label) return '';
          return notes ? `${label} (${notes})` : label;
        };

        const options = list.map(normalizeItem).filter(Boolean);
        if (isMounted) setIcdOptions(options);
      } catch (error) {
        console.error('ICD fetch error:', error);
      }
    };

    loadIcdCodes();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const normalizeRows = (payload) => {
      if (Array.isArray(payload)) return payload;
      if (Array.isArray(payload?.data)) return payload.data;
      if (Array.isArray(payload?.items)) return payload.items;
      if (Array.isArray(payload?.result)) return payload.result;
      if (Array.isArray(payload?.rows)) return payload.rows;
      if (payload && typeof payload === 'object') return [payload];
      return [];
    };

    const normalizeMedicineOptions = (payload) => {
      const items = normalizeRows(payload);
      return items
        .map((item) => {
          if (typeof item === 'string') {
            const trimmed = item.trim();
            return trimmed ? { value: trimmed, label: trimmed } : null;
          }

          const name =
            item?.name ??
            item?.Name ??
            item?.medicine ??
            item?.Medicine ??
            item?.medicineName ??
            item?.MedicineName ??
            item?.existingMedicine ??
            item?.ExistingMedicine ??
            item?.newMedicine ??
            item?.NewMedicine ??
            '';

          const trimmed = String(name || '').trim();
          return trimmed ? { value: trimmed, label: trimmed } : null;
        })
        .filter(Boolean);
    };

    const loadMedicinesByType = async (type, setOptions, setLoading) => {
      setLoading(true);
      try {
        const response = await fetch(
          `${API_BASE}/Medicine/getmedicinebytype?type=${encodeURIComponent(type)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          setOptions([]);
          return;
        }

        const data = await response.json();
        setOptions(normalizeMedicineOptions(data));
      } catch (error) {
        if (error?.name !== 'AbortError') {
          console.error(`Get medicine by type (${type}) API error:`, error);
          setOptions([]);
        }
      } finally {
        setLoading(false);
      }
    };

    loadMedicinesByType('injection', setInjectionOptions, setInjectionOptionsLoading);
    loadMedicinesByType('medicine', setMedicineOptions, setMedicineOptionsLoading);
    loadMedicinesByType('eyedrop & eardrop', setEyedropOptions, setEyedropOptionsLoading);

    return () => controller.abort();
  }, []);

  const doseOptions = ['1ml', '2ml', '3ml', '4ml'];

  const handleInjectionChange = (index, value) => {
    const updatedRows = [...injectionRows];
    updatedRows[index] = { injection: value, dose: '' };
    setInjectionRows(updatedRows);
  };

  const handleDoseChange = (index, value) => {
    const updatedRows = [...injectionRows];
    updatedRows[index] = { ...updatedRows[index], dose: value };
    setInjectionRows(updatedRows);
  };

  const addInjectionRow = () => {
    setInjectionRows([...injectionRows, { injection: '', dose: '' }]);
  };

  const handleReferredHospitalTypeChange = (value) => {
    setReferredHospitalType(value);
    if (value !== 'Private Hospital') {
      setSelectedPrivateHospital('');
    }
  };

  const handleTranslate = async (targetLang) => {
    if (!instructions.trim()) return;

    setIsTranslating(true);
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(instructions)}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Translation request failed');
      }

      const data = await response.json();
      const translatedText = Array.isArray(data?.[0])
        ? data[0].map((part) => part[0]).join('')
        : '';

      if (translatedText) {
        setInstructions(translatedText);
      }
    } catch (error) {
      console.error('Translation error:', error);
      alert('Unable to translate right now. Please try again.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSavePrescribeData = async (e) => {
    e.preventDefault();
    const normalizedEmployeeId = employeeId.trim();

    const nextErrors = {};
    if (!chiefComplaints.trim()) {
      nextErrors.chiefComplaints = 'Chief complaints is required.';
    }
    if (!instructions.trim()) {
      nextErrors.instructions = 'Instructions is required.';
    }
    if (icdQuery.trim().length > ICD_MAX_LENGTH) {
      nextErrors.icdDiagnosis = `ICD diagnosis must be ${ICD_MAX_LENGTH} characters or less.`;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!normalizedEmployeeId) {
      alert('Please enter Employee ID.');
      return;
    }

    if (!isEmployeeVerified) {
      alert('Please search and verify Employee ID first.');
      return;
    }

    const normalizedIcdDiagnosis = icdQuery.trim().slice(0, ICD_MAX_LENGTH);

    const prescribeTreatment = {
      employeeId: normalizedEmployeeId,
      medicineName: selectedMedicine,
      frequency: selectedFrequency,
      ointment: selectedOintment,
      eyedrop: selectedEyedrop,
      injections: injectionRows,
      bloodTest: selectedBloodTest,
      scan: selectedScan,
      testScanRecommendation,
      chiefComplaints,
      instructions,
      findingNotes: noteFinding,
      treatmentPlan,
      icdDiagnosis: normalizedIcdDiagnosis,
      reviewNotes,
      referredHospitalType,
      selectedPrivateHospital,
      medicalFitnessStatus,
    };

    try {
      const response = await fetch(`${API_BASE}/Patient/saveprescribetreatment?employeeId=${encodeURIComponent(normalizedEmployeeId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(prescribeTreatment),
      });

      const message = (await response.text()).trim().replace(/^"|"$/g, '');

      if (!response.ok) {
        alert(message || `Save failed with status ${response.status}`);
        return;
      }

      alert(message || 'Prescribe treatment data saved successfully.');
      localStorage.setItem('reportEmployeeId', normalizedEmployeeId);
      navigate('/report', {
        state: {
          employeeId: normalizedEmployeeId,
          prescribeTreatment,
        },
      });
    } catch (error) {
      console.error('Save API error:', error);
      localStorage.setItem('prescribeTreatmentData', JSON.stringify(prescribeTreatment));
      alert(error?.message || 'Server save failed. Data is saved locally.');
    }
  };



  const handleSearchEmployee = async () => {
    const normalizedEmployeeId = employeeId.trim();

    if (!normalizedEmployeeId) {
      alert('Please enter Employee ID.');
      setIsEmployeeVerified(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/Patient/searchemployee?employeeId=${encodeURIComponent(normalizedEmployeeId)}`, {
        method: 'GET',
      });

      const message = (await response.text()).trim().replace(/^"|"$/g, '');
      const normalizedMessage = message.toLowerCase();
      const isNotPresentMessage = normalizedMessage.includes('not present');
      setIsEmployeeVerified(!isNotPresentMessage && !!message);
      alert(message || 'No response from server.');
    } catch (error) {
      console.error('Employee search API error:', error);
      setIsEmployeeVerified(false);
      alert('Unable to search employee right now.');
    }
  };

  const filteredIcdOptions = (icdQuery.trim()
    ? icdOptions.filter((option) => option.toLowerCase().includes(icdQuery.toLowerCase()))
    : icdOptions
  ).slice(0, 20);

  return (
    <div className="prescribe-page">
      <div className="prescribe-shell">
        <div className="prescribe-hero">
          <div className="hero-mark" aria-hidden="true">
            <span className="hero-plus" />
          </div>
          <div className="hero-text">
            <div className="hero-title">Prescribe Treatment</div>
            <div className="hero-subtitle">Clinical workflow for diagnosis, medication, and review</div>
          </div>
        </div>

        <div className='form-header notranslate'>
          <h2>Prescribe Treatment</h2>
        </div>

        <div className="form-body">
          <form className="custom-form" onSubmit={handleSavePrescribeData}>
          <div className="form-row search-row">
            <div className="form-group search-input-group">
              <label>Search Employee ID</label>
              <input
                type="text"
                placeholder="Search Employee ID"
                className="search-box"
                value={employeeId}
                onChange={(e) => {
                  setEmployeeId(e.target.value);
                  setIsEmployeeVerified(false);
                }}
              />
            </div>
            <div className="form-group search-button-group">
              <button type="button" className="btn-submit search-btn" onClick={handleSearchEmployee}>
                Search
              </button>
            </div>
          </div>
          <fieldset disabled={!isEmployeeVerified} style={{ border: 'none', padding: 0, margin: 0 }}>
            <div className="notranslate">
              <div className='inner-form-header notranslate'>
                <h2>Instructions</h2>
              </div>
              <div className="form-row">

                <div className="form-group">
                  <label>Chief Complaints</label>
                  <textarea
                    name="chiefComplaints"
                    placeholder="Enter Chief Complaints"
                    rows="3"
                    value={chiefComplaints}
                    onChange={(e) => {
                      setChiefComplaints(e.target.value);
                      if (errors.chiefComplaints) {
                        setErrors((prev) => ({ ...prev, chiefComplaints: '' }));
                      }
                    }}
                  ></textarea>
                  {errors.chiefComplaints && (
                    <p className="prescribe-error">
                      {errors.chiefComplaints}
                    </p>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <div className="prescribe-inline-head">
                    <label className="notranslate">Instructions</label>
                    <div className="prescribe-translate-actions">
                      <button
                        type="button"
                        onClick={() => handleTranslate('hi')}
                        disabled={!instructions.trim() || isTranslating}
                        className="translate-btn"
                      >
                        Hindi
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTranslate('mr')}
                        disabled={!instructions.trim() || isTranslating}
                        className="translate-btn"
                      >
                        Marathi
                      </button>
                    </div>
                  </div>
                  <textarea
                    placeholder="Enter Instructions"
                    rows="3"
                    value={instructions}
                    onChange={(e) => {
                      setInstructions(e.target.value);
                      if (errors.instructions) {
                        setErrors((prev) => ({ ...prev, instructions: '' }));
                      }
                    }}
                  ></textarea>
                  {errors.instructions && (
                    <p className="prescribe-error">
                      {errors.instructions}
                    </p>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Note Finding</label>
                  <textarea
                    name="noteFinding"
                    placeholder="Enter Note Finding"
                    rows="3"
                    value={noteFinding}
                    onChange={(e) => setNoteFinding(e.target.value)}
                  ></textarea>
                </div>
              </div>

              <div className='inner-form-header'>
                <h2>Injection or IV Fluids</h2>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Treatment Plan</label>
                  <textarea
                    name="treatmentPlan"
                    placeholder="Enter Treatment Plan"
                    rows="3"
                    value={treatmentPlan}
                    onChange={(e) => setTreatmentPlan(e.target.value)}
                  ></textarea>
                </div>
              </div>

              {injectionRows.map((row, index) => {
                const availableDoseOptions = row.injection ? doseOptions : [];

                return (
                  <div className="form-row" key={index}>
                    <div className="form-group">
                      <label>Injection</label>
                      <select
                        value={row.injection}
                        onChange={(e) => handleInjectionChange(index, e.target.value)}
                      >
                        <option value="">
                          {injectionOptionsLoading ? 'Loading injections...' : 'Select Injection'}
                        </option>
                        {injectionOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {row.injection && (
                      <div className="form-group">
                        <label>Dose</label>
                        <select value={row.dose} onChange={(e) => handleDoseChange(index, e.target.value)}>
                          <option value="">Select Dose</option>
                          {availableDoseOptions.map((dose) => (
                            <option key={dose} value={dose}>
                              {dose}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="add-injection-actions">
                <div className="form-group">
                  <button type="button" className="add-injection-btn" onClick={addInjectionRow}>
                    Add Injection
                  </button>
                </div>
              </div>

              <div className='inner-form-header'>
                <h2>Medicine Dose and Frequency</h2>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Medicine Name</label>
                  <select value={selectedMedicine} onChange={(e) => setSelectedMedicine(e.target.value)}>
                    <option value="">
                      {medicineOptionsLoading ? 'Loading medicines...' : 'Select Medicine'}
                    </option>
                    {medicineOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedMedicine && (
                  <div className="form-group">
                    <label>Frequency</label>
                    <select value={selectedFrequency} onChange={(e) => setSelectedFrequency(e.target.value)}>
                      <option value="">Select Frequency</option>
                      <option value="Once a day">Once a day</option>
                      <option value="Twice a day">Twice a day</option>
                      <option value="Three times a day">Three times a day</option>
                    </select>
                  </div>
                )}


              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Ointment</label>
                  <select value={selectedOintment} onChange={(e) => setSelectedOintment(e.target.value)}>
                    <option value="">Select Ointment</option>
                    <option value="Mupirocin Ointment">Mupirocin Ointment</option>
                    <option value="Betamethasone Ointment">Betamethasone Ointment</option>
                    <option value="Clotrimazole Ointment">Clotrimazole Ointment</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Eyedrop and Eardrop</label>
                  <select value={selectedEyedrop} onChange={(e) => setSelectedEyedrop(e.target.value)}>
                    <option value="">
                      {eyedropOptionsLoading ? 'Loading eyedrop/eardrop...' : 'Select Eyedrop & Eardrop'}
                    </option>
                    {eyedropOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>



              <div className='inner-form-header'>
                <h2>ICD-Diagnosis</h2>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Search ICD Diagnosis</label>
                  <input
                    type="text"
                    name="icdDiagnosis"
                    placeholder="Search ICD Diagnosis"
                    list="icd-diagnosis-list"
                    value={icdQuery}
                    onChange={(e) => {
                      const nextValue = e.target.value.slice(0, ICD_MAX_LENGTH);
                      setIcdQuery(nextValue);
                      if (errors.icdDiagnosis) {
                        setErrors((prev) => ({ ...prev, icdDiagnosis: '' }));
                      }
                    }}
                  />
                  <datalist id="icd-diagnosis-list">
                    {filteredIcdOptions.map((option) => (
                      <option key={option} value={option} />
                    ))}
                  </datalist>
                  {errors.icdDiagnosis && (
                    <p className="prescribe-error">
                      {errors.icdDiagnosis}
                    </p>
                  )}
               <p className="icd-preview">
                    ICD Diagnosis: {icdQuery || '-'}
                  </p>
                 
                </div>
              </div>

              <div className='inner-form-header'>
                <h2>Review and Finalize</h2>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <h3 className="review-alert">Review after 7 days</h3>
                  <textarea
                    placeholder="Enter Review Notes"
                    rows="3"
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                  ></textarea>
                </div>
              </div>

              <div className='inner-form-header'>
                <h2>Test and Scan Recommendation</h2>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Blood Test</label>
                  <select value={selectedBloodTest} onChange={(e) => setSelectedBloodTest(e.target.value)}>
                    <option value="">Select Blood Test</option>
                    <option value="CBC">CBC</option>
                    <option value="Blood Sugar">Blood Sugar</option>
                    <option value="Lipid Profile">Lipid Profile</option>
                    <option value="LFT">LFT</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Scan</label>
                  <select value={selectedScan} onChange={(e) => setSelectedScan(e.target.value)}>
                    <option value="">Select Scan</option>
                    <option value="CT Scan">CT Scan</option>
                    <option value="MRI">MRI</option>
                    <option value="X-Ray">X-Ray</option>
                    <option value="Ultrasonography">Ultrasonography</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Test and Scan Recommendation</label>
                  <textarea
                    placeholder="Enter Test and Scan Recommendation"
                    rows="3"
                    value={testScanRecommendation}
                    onChange={(e) => setTestScanRecommendation(e.target.value)}
                  ></textarea>
                </div>
              </div>

              <div className='inner-form-header'>
                <h2>Medical Fit or Unfit</h2>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Medical Status</label>
                  <select
                    value={medicalFitnessStatus}
                    onChange={(e) => setMedicalFitnessStatus(e.target.value)}
                  >
                    <option value="">Select Medical Status</option>
                    <option value="Medically fit without restriction">Medically fit without prescription</option>
                    <option value="Medically unfit with restriction">Medically unfit with prescription</option>
                    <option value="Medically fit with restriction">Medically fit with prescription</option>
                  </select>
                </div>
              </div>

              <div className='inner-form-header'>
                <h2>Reffer</h2>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Refer Hospital</label>
                  <select
                    value={referredHospitalType}
                    onChange={(e) => handleReferredHospitalTypeChange(e.target.value)}
                  >
                    <option value="">Select Hospital Type</option>
                    <option value="Government Hospital">Government Hospital</option>
                    <option value="Private Hospital">Private Hospital</option>
                  </select>
                </div>

                {referredHospitalType === 'Private Hospital' && (
                  <div className="form-group">
                    <label>Private Hospital List</label>
                    <select
                      value={selectedPrivateHospital}
                      onChange={(e) => setSelectedPrivateHospital(e.target.value)}
                    >
                      <option value="">Select Private Hospital</option>
                      <option value="Apollo Hospital">Apollo Hospital</option>
                      <option value="Fortis Hospital">Fortis Hospital</option>
                      <option value="Kokilaben Hospital">Kokilaben Hospital</option>
                      <option value="Manipal Hospital">Manipal Hospital</option>
                    </select>
                  </div>
                )}
              </div>

            </div>

            <div className="form-actions notranslate">
              <button type="submit" className="btn-submit">
                Save
              </button>
            </div>
          </fieldset>
        </form>
        </div>
      </div>
    </div>
  )
}

export default PrescribeTreatmentForm
