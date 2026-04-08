import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { FaBars, FaSignOutAlt } from 'react-icons/fa'
import '../css/Style.css'
import lloydsLogo from '../images/lloyds-metals-logo.svg'
import api from '../pages/api'



const Header = ({ toggleSidebar }) => {

    const [name, setName] = useState('User');

    useEffect(() => {
        const getName = async () => {
            try {
                const res = await api.get('/pages/getUserName');
                const payload = res?.data;
                if (typeof payload === 'string') {
                    setName(payload);
                } else if (payload && typeof payload === 'object') {
                    setName(
                        payload.name ||
                        payload.userName ||
                        payload.username ||
                        payload.fullName ||
                        payload.employeeName ||
                        'User'
                    );
                } else {
                    setName('User');
                }
            } catch (err) {
                console.error(err);
            }
        }
        getName();
    }, []);

    return (
        <>
            <header className="header hospital-header">
                <div className="header-left">
                    <button className="menu-btn" onClick={toggleSidebar}>
                        <FaBars />
                    </button>

                    <div className="logo">
                        <img src={lloydsLogo} alt="Logo" />
                    </div>
                </div>

                <div className="header-center">
                    <div className="header-title">
                        <span className="header-pill">OHC</span>
                        <span>Health Management System</span>
                    </div>
                    <p className="header-subtitle">Clinical operations and patient workflow</p>
                </div>

                <div className="header-right">
                    <NavLink to="/logout" className="header-logout">
                        <FaSignOutAlt aria-hidden="true" />
                        <span>Logout</span>
                    </NavLink>
                    <div className="header-user">
                        <div className="user-avatar" aria-hidden="true">
                            {name?.slice(0, 2)?.toUpperCase()}
                        </div>
                        <div>
                            <div className="user-greeting">Welcome</div>
                            <div className="user-name">{name}</div>
                        </div>
                    </div>
                    
                </div>
            </header>

        </>
    )
}

export default Header
