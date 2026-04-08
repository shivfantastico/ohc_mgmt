import React, { useState } from 'react'

const API_BASE = process.env.REACT_APP_API_URL;

const PPersonalInfoForm = () => {
  const [workerType, setWorkerType] = useState('Employee');
  const [employeeId, setEmployeeId] = useState('');
  const [smoking, setSmoking] = useState(false);
  const [drinking, setDrinking] = useState(false);
  const [showOtherLifestyle, setShowOtherLifestyle] = useState(false);

  const handleUppercaseInput = (e) => {
    const target = e.target;
    if (!(target instanceof HTMLInputElement)) return;

    if (target.name === 'email') return;

    const upperCaseEligibleTypes = ['text', 'search', 'tel', 'url', 'password'];
    if (!upperCaseEligibleTypes.includes(target.type)) return;

    const upper = target.value.toUpperCase();
    if (target.value !== upper) {
      target.value = upper;
    }
  };

  const handleSavePersonalInfo = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const normalizedEmployeeId = employeeId.trim();
    const contractorName = (formData.get('contractorName') || '').toString().trim();
    const employeeFirstName = (formData.get('employeeFirstName') || '').toString().trim();
    const employeeLastName = (formData.get('employeeLastName') || '').toString().trim();
    const department = (formData.get('department') || '').toString().trim();
    const designation = (formData.get('designation') || '').toString().trim();
    const jobProfile = (formData.get('jobProfile') || '').toString().trim();
    const location = (formData.get('location') || '').toString().trim();
    const dateOfJoining = (formData.get('dateOfJoining') || '').toString().trim();
    const birthDate = (formData.get('birthDate') || '').toString().trim();
    const age = (formData.get('age') || '').toString().trim();
    const gender = (formData.get('gender') || '').toString().trim();
    const bloodGroup = (formData.get('bloodGroup') || '').toString().trim();
    const phone = (formData.get('phone') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const emergencyContactNumber = (formData.get('emergencyContactNumber') || '').toString().trim();
    const address = (formData.get('address') || '').toString().trim();
    const insuranceDetails = (formData.get('insuranceDetails') || '').toString().trim();
    const pastMedicalHistory = (formData.get('pastMedicalHistory') || '').toString().trim();
    const otherLifestyleText = (formData.get('otherLifestyleText') || '').toString().trim();
    const allergyDetails = (formData.get('allergyDetails') || '').toString().trim();
    const provisionalDiagnosis = (formData.get('provisionalDiagnosis') || '').toString().trim();
    const finalDiagnosis = (formData.get('finalDiagnosis') || '').toString().trim();

    if (
      !normalizedEmployeeId ||
      !department ||
      !designation ||
      !jobProfile ||
      !location ||
      !dateOfJoining ||
      !birthDate ||
      !age ||
      !gender ||
      !bloodGroup ||
      !phone ||
      !email ||
      !emergencyContactNumber ||
      !address ||
      !insuranceDetails ||
      !pastMedicalHistory ||
      !allergyDetails ||
      !provisionalDiagnosis ||
      !finalDiagnosis ||
      (workerType === 'Contractor' && !contractorName) ||
      (workerType === 'Employee' && (!employeeFirstName || !employeeLastName)) ||
      (!smoking && !drinking && !showOtherLifestyle) ||
      (showOtherLifestyle && !otherLifestyleText)
    ) {
      alert('Please fill all required fields.');
      return;
    }

    const personalInfo = {
      workerType,
      employeeId: normalizedEmployeeId,
      contractorName,
      employeeFirstName,
      employeeLastName,
      department,
      designation,
      jobProfile,
      location,
      dateOfJoining,
      birthDate,
      age,
      gender,
      bloodGroup,
      phone,
      email,
      emergencyContactNumber,
      address,
      insuranceDetails,
      pastMedicalHistory,
      lifestyle: {
        smoking,
        drinking,
        other: showOtherLifestyle,
        otherText: otherLifestyleText,
      },
      allergyDetails,
      provisionalDiagnosis,
      finalDiagnosis,
    };

    try {
      const response = await fetch(`${API_BASE}/Patient/savepersonalinfo?employeeId=${encodeURIComponent(normalizedEmployeeId)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(personalInfo),
      });

      const contentType = response.headers.get('content-type') || '';
      const result = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

      const responseMessage =
        typeof result === 'string'
          ? result
          : result?.message || result?.title || '';

      if (!response.ok) {
        alert(responseMessage || `Save failed with status ${response.status}`);
        return;
      }

      alert(responseMessage || 'Personal information saved successfully.');
    } catch (error) {
      console.error('Save API error:', error);
      localStorage.setItem('personalInfoData', JSON.stringify(personalInfo));
      alert(error?.message || 'Server save failed. Data is saved locally.');
    }
  };


  return (
    <div className="personal-info-page">
      <div className="personal-info-shell">
        <div className="personal-info-hero">
          <div className="hero-mark" aria-hidden="true">
            <span className="hero-plus" />
          </div>
          <div className="hero-text">
            <div className="hero-title">Personal Information</div>
            <div className="hero-subtitle">Clinical intake profile for occupational health records</div>
          </div>
        </div>

        <div className='form-header'>
          <h2>Patient Details</h2>
        </div>

        <div className="form-body">
          <form className="custom-form" onSubmit={handleSavePersonalInfo} onInput={handleUppercaseInput}>

          <div className="form-row">
            <div className="form-group">
              <label>Work Type</label>
              <select value={workerType} onChange={(e) => setWorkerType(e.target.value)}>
                <option value="Employee">Employee</option>
                <option value="Contractor">Worker</option>
              </select>
            </div>
            <div className="form-group">
              <label>Employee ID</label>
              <input
                type="text"
                name="employeeId"
                placeholder="Enter Employee ID"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                required
              />
            </div>
            
          </div>

          {workerType === 'Contractor' && (
            <div className="form-row">
              <div className="form-group">
                <label>Worker Name</label>
                <input type="text" name="contractorName" placeholder="Enter Worker Name" required={workerType === 'Contractor'} />
              </div>
            </div>
          )}

          {workerType === 'Employee' && (
            <div className="form-row">
              <div className="form-group">
                <label>Employee First Name</label>
                <input type="text" name="employeeFirstName" placeholder="Enter First Name" required={workerType === 'Employee'} />
              </div>
              <div className="form-group">
                <label>Employee Last Name</label>
                <input type="text" name="employeeLastName" placeholder="Enter Last Name" required={workerType === 'Employee'} />
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Department</label>
              <input type="text" name="department" placeholder="Enter Department" required />
            </div>
            <div className="form-group">
              <label>Designation</label>
              <input type="text" name="designation" placeholder="Enter Designation" required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Job Profile</label>
              <select name="jobProfile" defaultValue="" required>
                <option value="">Select Job Profile</option>
                <option value="HAZARDOUS ACTIVITY">HAZARDOUS ACTIVITY</option>
                <option value="NON-HAZARDOUS ACTIVITY">NON-HAZARDOUS ACTIVITY</option>
              </select>
            </div>
            <div className="form-group">
              <label>Location</label>
              <input type="text" name="location" placeholder="Enter Location" required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date of Joining</label>
              <input type="date" name="dateOfJoining" required />
            </div>
            <div className="form-group">
              <label>Birth Date</label>
              <input type="date" name="birthDate" required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Age</label>
              <input type="number" name="age" placeholder="Enter Age" required />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select name="gender" required>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Blood Group</label>
              <select name="bloodGroup" required>
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input type="text" name="phone" placeholder="Enter Phone" required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" placeholder="Enter Email" required />
            </div>
            <div className="form-group">
              <label>Emergency Contact Number</label>
              <input type="text" name="emergencyContactNumber" placeholder="Enter Emergency Contact Number" required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Address</label>
              <textarea name="address" placeholder="Enter Address" rows="3" required></textarea>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Insurance Details</label>
              <textarea name="insuranceDetails" placeholder="Enter Insurance Details" rows="3" required></textarea>
            </div>
          </div>

          

          <div className="form-row">
            <div className="form-group">
              <label>Past Medical History</label>
              <textarea name="pastMedicalHistory" placeholder="Enter Past Medical History" rows="3" required></textarea>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Life Style</label>
              <div className="lifestyle-options">
                <label><input type="checkbox" checked={smoking} onChange={(e) => setSmoking(e.target.checked)} /> Smoking</label>
                <label><input type="checkbox" checked={drinking} onChange={(e) => setDrinking(e.target.checked)} /> Drinking</label>
                <label>
                  <input
                    type="checkbox"
                    checked={showOtherLifestyle}
                    onChange={(e) => setShowOtherLifestyle(e.target.checked)}
                  /> Others
                </label>
              </div>
              {showOtherLifestyle && (
                <input type="text" name="otherLifestyleText" placeholder="Please specify" className="lifestyle-other-input" required={showOtherLifestyle} />
              )}
            </div>
            <div className="form-group">
              <label>Allergy Details</label>
              <textarea name="allergyDetails" placeholder="Enter Allergy Details" rows="3" required></textarea>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Provisional Diagnosis</label>
              <textarea name="provisionalDiagnosis" placeholder="Enter Provisional Diagnosis" rows="3" required></textarea>
            </div>
            <div className="form-group">
              <label>Final Diagnosis</label>
              <textarea name="finalDiagnosis" placeholder="Enter Final Diagnosis" rows="3" required></textarea>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-submit">
              Save
            </button>
          </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PPersonalInfoForm
