import React, {useState} from 'react'
import api, {setToken} from './api';


const Login = ({ setPages }) => {

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleLogin = async () => {
        console.log("hi, I am here !");
    if (!username || !password) {
        setError('Please enter username and password');
        return;
    }

    setLoading(true);
    setError('');

    try {
        const res = await api.post('/auth/login', { username, password });

        // ✅ SAVE TOKEN
        localStorage.setItem('token', res.data.token);

        // ✅ ATTACH TOKEN TO AXIOS
        setToken(res.data.token);

        // ✅ NOW AUTHORIZED REQUEST WILL WORK
        const pagesRes = await api.get('/pages/role-pages');
        setPages(pagesRes.data);

    } catch (err) {
        console.error(err);
        setError('Login failed. Please check your credentials.');
    } finally {
        setLoading(false);
    }
};


  return (
    <>
            <div className="login-container">
                <div className="login-card">
                    <div className="login-brand">
                        <div className="brand-mark" aria-hidden="true">
                            <span className="brand-plus" />
                        </div>
                        <div className="brand-text">
                            <div className="brand-title">Occupational Health Center</div>
                            <div className="brand-subtitle">Secure clinical access portal</div>
                        </div>
                    </div>

                    <h2>Sign In</h2>
                    
                        <div className="input-group">
                            <label htmlFor="login-username">Username</label>
                            <input id="login-username" placeholder="Enter your username" onChange={e => setUsername(e.target.value)} />
                        </div>
                        <div className="input-group">
                            <label htmlFor="login-password">Password</label>
                            <input id="login-password" placeholder="Enter your password" type="password" onChange={e => setPassword(e.target.value)} />
                        </div>

                        <button className="login-btn" type='button' onClick={handleLogin} disabled={loading}>
                            {loading ? 'Signing in...' : 'Login'}
                        </button>
                        {/* <button type="submit">Login</button> */}

                        <p className="footer-text">� Lloyds Metals OHC</p>
                    
                </div>
            </div>
        </>

  )
}

export default Login

