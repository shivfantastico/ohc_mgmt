import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom';

const Logout = ({ setPages }) => {

  const navigate = useNavigate();

  useEffect(() => {
    // Clear user session/pages
    setPages([]);
    localStorage.removeItem('user'); // if you're storing user info in localStorage
    // Redirect to login
    navigate("/", { replace: true });
  }, [setPages, navigate]);

  return (
    <div>
      <div style={{ textAlign: 'center', marginTop: '100px' }}>
        <h2>You have been logged out successfully.</h2>
        <p>Redirecting to login page...</p>
      </div>

    </div>
  )
}

export default Logout
