import React from 'react'
import { NavLink } from 'react-router-dom'
import { FaUser, FaCalendarAlt, FaSignOutAlt } from "react-icons/fa";
import { LuNotepadText } from "react-icons/lu";
import { MdNoteAdd } from "react-icons/md";
import { MdSpaceDashboard } from "react-icons/md";
import { AiOutlineStock } from "react-icons/ai";
import '../css/Style.css';

const Sidebar = ({ pages = [], isOpen }) => {

    const menu = [
        { name: "Dashboard", url: "/dashboard", label: "Dashboard", icon: <MdSpaceDashboard /> },
        { name: "Patient Personal Details", url: "/personaldetails", label: "Patient Personal Details", icon: <MdNoteAdd /> },
        { name: "Patient Prescription", url: "/pregistration", label: "Patient Prescription", icon: <LuNotepadText /> },  
        { name: "Add New User", url: "/addNewUser", label: "Add New User", icon: <FaUser  /> },
        { name: "Add Token", url: "/addtoken", label: "Add Token", icon: <FaCalendarAlt /> },
        { name: "Medicine Stock", url: "/medicinestock", label: "Medicine Stock", icon: <AiOutlineStock /> },
        // { name: "Report", url: "/report", label: "Report", icon: <FaSignOutAlt /> },
    ];

    const allowedPages = new Set(pages.map(p => p.name));

    return (

        <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
            <div className="sidebar-brand">
                <div className="brand-mark" aria-hidden="true">
                    <span className="brand-plus" />
                </div>
                <div className="brand-text">
                    <div className="brand-title">OHC</div>
                    <div className="brand-subtitle">Clinical Console</div>
                </div>
            </div>

            {menu
                .filter(item => allowedPages.has(item.name))
                .map(item => (
                    <NavLink
                        key={item.name}
                        to={item.url}
                        className="side-item"
                    >
                        <span className='icon'>{item.icon}</span>
                        <span className="text">{item.label}</span>
                    </NavLink>
                ))}

            <NavLink to="/logout" className="side-item logout">                
                <span className="icon"><FaSignOutAlt /></span>
                <span className="text">Logout</span>
            </NavLink>

        </aside>




        // <aside className={`sidebar ${isOpen ? "open" : "closed"}`}>
        //     <NavLink to="/dashboard">DashBoard</NavLink>
        //     <NavLink to="/users">Users</NavLink>
        //     <NavLink to="/reports">Reports</NavLink>
        //     <NavLink to="/settings">Settings</NavLink>
        // </aside>
    )
}

export default Sidebar
