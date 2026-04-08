import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import '../css/print.css';
import api from './api';

const API_BASE = process.env.REACT_APP_API_URL;

const normalizePrescribeData = (raw) => {
  if (!raw || typeof raw !== 'object') return null;

  let injections = raw.injections || raw.Injections || [];
  if ((!Array.isArray(injections) || injections.length === 0) && (raw.injectionsJson || raw.InjectionsJson)) {
    try {
      const parsed = JSON.parse(raw.injectionsJson || raw.InjectionsJson);
      injections = Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.error('Invalid injections JSON:', err);
      injections = [];
    }
  }

  return {
    medicineName: raw.medicineName ?? raw.MedicineName ?? '',
    frequency: raw.frequency ?? raw.Frequency ?? '',
    ointment: raw.ointment ?? raw.Ointment ?? '',
    eyedrop: raw.eyedrop ?? raw.Eyedrop ?? '',
    injections,
    bloodTest: raw.bloodTest ?? raw.BloodTest ?? '',
    scan: raw.scan ?? raw.Scan ?? '',
    testScanRecommendation: raw.testScanRecommendation ?? raw.TestScanRecommendation ?? '',
    chiefComplaints: raw.chiefComplaints ?? raw.ChiefComplaints ?? '',
    findingNotes: raw.findingNotes ?? raw.FindingNotes ?? raw.noteFinding ?? raw.NoteFinding ?? '',
    treatmentPlan: raw.treatmentPlan ?? raw.TreatmentPlan ?? '',
    instructions: raw.instructions ?? raw.Instructions ?? '',
    icdDiagnosis: raw.icdDiagnosis ?? raw.IcdDiagnosis ?? raw.ICDDiagnosis ?? '',
    reviewNotes: raw.reviewNotes ?? raw.ReviewNotes ?? '',
    referredHospitalType: raw.referredHospitalType ?? raw.ReferredHospitalType ?? '',
    selectedPrivateHospital: raw.selectedPrivateHospital ?? raw.SelectedPrivateHospital ?? '',
    medicalFitnessStatus: raw.medicalFitnessStatus ?? raw.MedicalFitnessStatus ?? '',
  };
};

const Report = () => {
  const location = useLocation();
  const [data, setData] = useState(null);
  const [prescribeData, setPrescribeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [manualSendingEmail, setManualSendingEmail] = useState(false);
  const [error, setError] = useState('');
  const [loggedInUser, setLoggedInUser] = useState({ name: '', designation: '' });

  const normalizeUser = (payload) => {
    if (!payload) return { name: '', designation: '' };
    if (typeof payload === 'string') return { name: payload, designation: '' };
    if (typeof payload === 'object') {
      return {
        name:
          payload.name ||
          payload.userName ||
          payload.username ||
          payload.fullName ||
          payload.employeeName ||
          '',
        designation: payload.designation || payload.role || payload.title || '',
      };
    }
    return { name: '', designation: '' };
  };

  const decodeJwtPayload = (token) => {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        atob(base64)
          .split('')
          .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
          .join('')
      );
      return JSON.parse(json);
    } catch (err) {
      return null;
    }
  };

  const mergeUser = (...candidates) => {
    const result = { name: '', designation: '' };
    candidates.forEach((candidate) => {
      if (!candidate) return;
      if (!result.name && candidate.name) result.name = candidate.name;
      if (!result.designation && candidate.designation) result.designation = candidate.designation;
    });
    return result;
  };

  const handlePrint = () => {
    if (loading) return;
    if (!data) {
      alert('Report data is not ready yet.');
      return;
    }
    // Ensure layout has settled before opening the print dialog.
    window.requestAnimationFrame(() => window.print());
  };

  const handleEmail = async () => {
    const employeeId = location.state?.employeeId || localStorage.getItem('reportEmployeeId');
    if (!employeeId) {
      alert('Employee ID not found for email.');
      return;
    }

    setManualSendingEmail(true);
    try {
      const response = await fetch(`${API_BASE}/Email/emailreport`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employeeId,
          subject: 'Medical Report',
          includePdf: true,
        }),
      });

      const message = (await response.text()).trim().replace(/^"|"$/g, '');
      if (!response.ok) {
        alert(message || `Email failed with status ${response.status}`);
        return;
      }

      alert(message || 'Report email with PDF sent successfully.');
    } catch (err) {
      console.error('Manual email API error:', err);
      alert('Unable to send email right now.');
    } finally {
      setManualSendingEmail(false);
    }
  };

  useEffect(() => {
    const tokenPayload = decodeJwtPayload(localStorage.getItem('token'));
    const storedUserRaw = localStorage.getItem('user');
    let storedUser = null;
    if (storedUserRaw) {
      try {
        storedUser = JSON.parse(storedUserRaw);
      } catch (err) {
        storedUser = storedUserRaw;
      }
    }

    const localUser = mergeUser(normalizeUser(storedUser), normalizeUser(tokenPayload));
    if (localUser.name || localUser.designation) {
      setLoggedInUser(localUser);
    }

    const fetchLoggedInUser = async () => {
      try {
        const res = await api.get('/pages/getUserName');
        setLoggedInUser((prev) => mergeUser(normalizeUser(res.data), prev));
      } catch (err) {
        console.error('Unable to fetch logged-in user:', err);
      }
    };

    fetchLoggedInUser();

    const employeeId = location.state?.employeeId || localStorage.getItem('reportEmployeeId');
    const routePrescribeData = location.state?.prescribeTreatment;

    if (!employeeId) {
      setError('No Employee ID provided to generate a report.');
      return;
    }
    localStorage.setItem('reportEmployeeId', employeeId);

    if (routePrescribeData) {
      const normalizedRouteData = normalizePrescribeData(routePrescribeData);
      setPrescribeData(normalizedRouteData);
      localStorage.setItem('prescribeTreatmentData', JSON.stringify(normalizedRouteData));
    } else {
      const savedPrescribeData = localStorage.getItem('prescribeTreatmentData');
      if (savedPrescribeData) {
        try {
          setPrescribeData(normalizePrescribeData(JSON.parse(savedPrescribeData)));
        } catch (e) {
          console.error('Invalid prescribeTreatmentData in localStorage:', e);
        }
      }
    }

    const fetchReportData = async () => {
      setLoading(true);
      setError('');
      setData(null);

      try {
        const personalInfoResponse = await fetch(`${API_BASE}/Patient/getpersonalinfo?employeeId=${encodeURIComponent(employeeId)}`);

        if (!personalInfoResponse.ok) {
          const result = await personalInfoResponse.json().catch(() => ({ message: 'Personal information not found or API error.' }));
          throw new Error(result.message);
        }

        const result = await personalInfoResponse.json();
        setData(result);

        try {
          const prescribeResponse = await fetch(`${API_BASE}/Patient/getprescribetreatment?employeeId=${encodeURIComponent(employeeId)}`);

          if (prescribeResponse.ok) {
            const prescribeResult = await prescribeResponse.json();
            if (prescribeResult && typeof prescribeResult === 'object') {
              const normalizedPrescribeResult = normalizePrescribeData(prescribeResult);
              setPrescribeData(normalizedPrescribeResult);
              localStorage.setItem('prescribeTreatmentData', JSON.stringify(normalizedPrescribeResult));
            }
          }
        } catch (prescribeErr) {
          console.error('Unable to fetch prescribe treatment from API:', prescribeErr);
        }
      } catch (err) {
        console.error(err);
        setError(err.message || 'Unable to fetch report data.');
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [location.state]);

  return (
    <div className="report-page print-area">
      <div className="report-shell">
        <div className="report-hero">
          <div className="hero-mark" aria-hidden="true">
            <span className="hero-plus" />
          </div>
          <div className="hero-text">
            <div className="hero-title">Medical Report</div>
            <div className="hero-subtitle">Patient summary and treatment plan overview</div>
          </div>
        </div>

        <div className="report-card">
          <div className="report-card-header">
            <h2 className="title">Medical Report</h2>
          </div>

          {loading && <p className="report-status">Loading report data...</p>}
          {error && <p className="report-status error">{error}</p>}

          {data && (
            <>
              <div className="form-actions notranslate report-actions">
                <button type="button" className="btn-submit" onClick={handlePrint}>
                  Print
                </button>
                <button type="button" className="btn-submit" onClick={handleEmail}>
                  {manualSendingEmail ? 'Sending...' : 'Email'}
                </button>
              </div>

              {/* <div className="report-row">
            <span className="label">WORKER TYPE</span>
            <span className="value">{data.workerType || '-'}</span>
          </div>

          <div className="report-row">
            <span className="label">EMPLOYEE ID</span>
            <span className="value">{data.employeeId || '-'}</span>
          </div> */}

              <div className="report-personal-grid">
                <div className="report-column">
                  <div className="report-row">
                    <span className="label">NAME</span>
                    <span className="value">
                      {data.workerType === 'Contractor'
                        ? (data.contractorName || '-')
                        : `${data.employeeFirstName || ''} ${data.employeeLastName || ''}`}
                    </span>
                  </div>

                  <div className="report-row">
                    <span className="label">DEPARTMENT</span>
                    <span className="value">{data.department || '-'}</span>
                  </div>

                  <div className="report-row">
                    <span className="label">DESIGNATION</span>
                    <span className="value">{data.designation || '-'}</span>
                  </div>

                  <div className="report-row">
                    <span className="label">JOB PROFILE</span>
                    <span className="value">{data.jobProfile || '-'}</span>
                  </div>

                  <div className="report-row">
                    <span className="label">LOCATION</span>
                    <span className="value">{data.location || '-'}</span>
                  </div>
                </div>

                <div className="report-column">
                  <div className="report-row">
                    <span className="label">AGE</span>
                    <span className="value">{data.age || '-'}</span>
                  </div>

                  <div className="report-row">
                    <span className="label">GENDER</span>
                    <span className="value">{data.gender || '-'}</span>
                  </div>

                  <div className="report-row">
                    <span className="label">BLOOD GROUP</span>
                    <span className="value">{data.bloodGroup || '-'}</span>
                  </div>

                  <div className="report-row">
                    <span className="label">PHONE</span>
                    <span className="value">{data.phone || '-'}</span>
                  </div>
                </div>
              </div>

              {/* <div className="report-row">
            <span className="label">DATE OF JOINING</span>
            <span className="value">{data.dateOfJoining ? new Date(data.dateOfJoining).toLocaleDateString() : '-'}</span>
          </div>

          <div className="report-row">
            <span className="label">BIRTH DATE</span>
            <span className="value">{data.birthDate ? new Date(data.birthDate).toLocaleDateString() : '-'}</span>
          </div> */}

              <h3 className="report-section-title">Prescribe Treatment</h3>

              <div className="report-row">
                <span className="label">CHIEF COMPLAINTS</span>
                <span className="value">{prescribeData?.chiefComplaints || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">FINDING NOTES</span>
                <span className="value">{prescribeData?.findingNotes || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">TREATMENT PLAN</span>
                <span className="value">{prescribeData?.treatmentPlan || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">ICD DIAGNOSIS</span>
                <span className="value">{prescribeData?.icdDiagnosis || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">REVIEW NOTES</span>
                <span className="value">{prescribeData?.reviewNotes || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">INSTRUCTIONS</span>
                <span className="value">{prescribeData?.instructions || '-'}</span>
              </div>




              <div className="report-row">
                <span className="label">MEDICINE NAME</span>
                <span className="value">{prescribeData?.medicineName || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">FREQUENCY</span>
                <span className="value">{prescribeData?.frequency || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">OINTMENT</span>
                <span className="value">{prescribeData?.ointment || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">EYE DROP</span>
                <span className="value">{prescribeData?.eyedrop || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">INJECTIONS</span>
                <span className="value">
                  {Array.isArray(prescribeData?.injections) && prescribeData.injections.length > 0
                    ? prescribeData.injections
                      .filter((item) => item?.injection || item?.dose)
                      .map((item) => `${item.injection || '-'} (${item.dose || '-'})`)
                      .join(', ') || '-'
                    : '-'}
                </span>
              </div>

              <div className="report-row">
                <span className="label">BLOOD TEST</span>
                <span className="value">{prescribeData?.bloodTest || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">SCAN</span>
                <span className="value">{prescribeData?.scan || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">TEST/SCAN RECOMMENDATION</span>
                <span className="value">{prescribeData?.testScanRecommendation || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">REFERRED HOSPITAL TYPE</span>
                <span className="value">{prescribeData?.referredHospitalType || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">PRIVATE HOSPITAL</span>
                <span className="value">{prescribeData?.selectedPrivateHospital || '-'}</span>
              </div>

              <div className="report-row">
                <span className="label">MEDICAL STATUS</span>
                <span className="value">{prescribeData?.medicalFitnessStatus || '-'}</span>
              </div>

              <div className="report-user-footer">
                <div className="report-user-row">
                  <span className="label">NAME</span>
                  <span className="value">{loggedInUser.name || '-'}</span>
                </div>
                <div className="report-user-row">
                  <span className="label">DESIGNATION</span>
                  <span className="value">{loggedInUser.designation || '-'}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Report
