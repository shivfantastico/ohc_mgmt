import React, { useEffect, useState } from 'react'

const API_BASE = process.env.REACT_APP_API_URL;

const AddToken = () => {
  const [Name, setName] = useState('');
  const [employeeNo, setEmployeeNo] = useState('');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFetchingEmployeeName, setIsFetchingEmployeeName] = useState(false);

  const extractEmployeeName = (payload) => {
    if (!payload) return '';
    if (typeof payload === 'string') return payload.trim();
    if (Array.isArray(payload)) return extractEmployeeName(payload[0]);
    if (typeof payload !== 'object') return '';

    const directName = String(payload.employeeName ?? payload.name ?? payload.Name ?? '').trim();
    if (directName) return directName;

    const firstName = String(payload.employeeFirstName ?? payload.firstName ?? '').trim();
    const lastName = String(payload.employeeLastName ?? payload.lastName ?? '').trim();
    const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
    if (fullName) return fullName;

    return '';
  };

  const loadRows = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/Patient/gettokens`);
      if (!response.ok) {
        alert(`Unable to load data. Status: ${response.status}`);
        setRows([]);
        return;
      }

      const data = await response.json();
      setRows(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Get tokens API error:', error);
      alert('Unable to load data right now.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRows();
  }, []);

  useEffect(() => {
    const normalizedEmployeeNo = employeeNo.trim();
    if (!normalizedEmployeeNo) {
      setName('');
      return;
    }

    const timer = setTimeout(async () => {
      setIsFetchingEmployeeName(true);
      try {
        const response = await fetch(`${API_BASE}/Patient/getName?employeeNo=${encodeURIComponent(normalizedEmployeeNo)}`, {
          method: 'GET',
        });

        if (!response.ok) {
          return;
        }

        const contentType = response.headers.get('content-type') || '';
        const result = contentType.includes('application/json')
          ? await response.json()
          : await response.text();

        const resolvedName = extractEmployeeName(result);
        if (resolvedName) {
          setName(resolvedName);
        }
      } catch (error) {
        console.error('Get name API error:', error);
      } finally {
        setIsFetchingEmployeeName(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [employeeNo]);

  const handleSave = async (e) => {
    e.preventDefault();

    const normalizedName = Name.trim();
    const normalizedEmployeeNo = employeeNo.trim();

    if (!normalizedEmployeeNo) {
      alert('Please enter Employee No.');
      return;
    }

    if (!/^[A-Za-z0-9_-]+$/.test(normalizedEmployeeNo)) {
      alert('Employee No. can contain only letters, numbers, underscore (_) and hyphen (-).');
      return;
    }

    if (!normalizedName) {
      alert('Employee is not present in the system. Please add personal details.');
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/Patient/savetoken`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: normalizedName,
          employeeNo: normalizedEmployeeNo,
        }),
      });

      const raw = await response.text();
      let message = raw;
      try {
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed === 'object') {
          if (parsed.message) {
            message = parsed.message;
          } else if (parsed.title || parsed.errors) {
            const validationErrors = parsed.errors
              ? Object.values(parsed.errors).flat().join(' ')
              : '';
            message = [parsed.title, validationErrors].filter(Boolean).join(' - ');
          } else {
            message = '';
          }
        }
      } catch {
        message = String(raw ?? '').replace(/^"|"$/g, '');
      }

      if (!response.ok) {
        console.error('Save token failed:', response.status, raw);
        alert(message || `Save failed with status ${response.status}`);
        return;
      }

      alert(message || 'Saved successfully.');
      setName('');
      setEmployeeNo('');
      await loadRows();
    } catch (error) {
      console.error('Save token API error:', error);
      alert('Unable to save right now.');
    }
  };

  return (
    <div className="add-token-page">
      <div className="add-token-shell">
        <div className="add-token-hero">
          <div className="hero-mark" aria-hidden="true">
            <span className="hero-plus" />
          </div>
          <div className="hero-text">
            <div className="hero-title">Add Employee Token</div>
            <div className="hero-subtitle">Register a patient visit and queue for consultation</div>
          </div>
        </div>

        <div className='form-header'>
          <h2>Token Intake</h2>
        </div>

        <div className="form-body">
          <form className="custom-form" onSubmit={handleSave}>
          <div className="form-row token-inline-row">

            <div className="form-group">
              <label>Employee No.</label>
              <input
                type="text"
                placeholder="Enter Employee No."
                value={employeeNo}
                onChange={(e) => setEmployeeNo(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Employee Name</label>
              <input
                type="text"
                placeholder={isFetchingEmployeeName ? 'Fetching Employee Name...' : 'Enter Employee Name'}
                value={Name}
                onChange={(e) => setName(e.target.value)}
                disabled
              />
            </div>



          </div>

          <div className="form-actions">
            <button type="submit" className="btn-submit">Save</button>
          </div>
        </form>

        <div className="token-table-section">
          {loading && <p className="token-status">Loading data...</p>}
          <div className="table-wrapper">
            <table className="custom-table">
            <thead>
              <tr>
                <th>Token No.</th>
                <th>Employee Name</th>
                <th>Employee No.</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4}>
                    No data available.
                  </td>
                </tr>
              )}
              {rows.map((item, index) => (
                <tr key={`${item.tokenNo ?? item.TokenNo ?? index}-${index}`}>
                  <td>{item.tokenNo ?? item.TokenNo ?? '-'}</td>
                  <td>{item.name ?? item.Name ?? '-'}</td>
                  <td>{item.employeeNo ?? item.EmployeeNo ?? item.employeeId ?? item.EmployeeId ?? '-'}</td>
                  <td>{item.date ?? item.Date ?? '-'}</td>
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </div>
        </div>
      </div>
    </div>
  )
}

export default AddToken
