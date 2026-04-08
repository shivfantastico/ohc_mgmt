import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom';

const API_BASE = process.env.REACT_APP_API_URL;

const Token = () => {
  const navigate = useNavigate();
  const [tokenEntries, setTokenEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadTokens = async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch(`${API_BASE}/Patient/gettokens`);
      if (!response.ok) {
        setErrorMessage(`Unable to load tokens. Status: ${response.status}`);
        setTokenEntries([]);
        return;
      }

      const data = await response.json();
      setTokenEntries(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Get tokens API error:', error);
      setErrorMessage('Unable to load tokens right now.');
      setTokenEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTokens();
  }, []);

  const handleUseToken = (item) => {
    const selectedEmployeeId = String(item?.employeeNo ?? item?.EmployeeNo ?? '').trim();
    if (!selectedEmployeeId) {
      alert('Employee ID not found for this token.');
      return;
    }

    navigate('./PrescribeTreatment', {
      state: { employeeId: selectedEmployeeId },
    });
  };

  return(
    <div className="token-page">
      <div className="token-shell">
        <div className="token-hero">
          <div className="hero-mark" aria-hidden="true">
            <span className="hero-plus" />
          </div>
          <div className="hero-text">
            <div className="hero-title">Token List</div>
            <div className="hero-subtitle">Live queue for clinical intake and consultation</div>
          </div>
        </div>

        <div className='form-header'>
          <h2>Patient Tokens</h2>
        </div>

        <div className="form-body">
          {loading && <p className="token-status">Loading tokens...</p>}
          {errorMessage && <p className="token-status error">{errorMessage}</p>}

          {!loading && !errorMessage && (
            <div className="table-wrapper token-table">
              <table className="custom-table">
            <thead>
              <tr>
                <th>Token No.</th>
                <th>Name</th>
                <th>Employee No.</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tokenEntries.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    No token data available.
                  </td>
                </tr>
              )}
              {tokenEntries.map((item, index) => (
                <tr key={`${item.tokenNo ?? item.TokenNo ?? index}-${index}`}>
                  <td>{item.tokenNo ?? item.TokenNo}</td>
                  <td>{item.name ?? item.Name ?? item.label ?? item.Label}</td>
                  <td>{item.employeeNo ?? item.EmployeeNo}</td>
                  <td>{item.date ?? item.Date}</td>
                  <td>
                    <button type="button" className="btn-submit token-action" onClick={() => handleUseToken(item)}>
                      Attend
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Token
