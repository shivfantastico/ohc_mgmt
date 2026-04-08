import React from 'react'
import Header from './Header'
import Sidebar from './Sidebar'
import Footer from './Footer'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'

const Layout = ({ pages, children }) => {

    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    return (
        <div className="app-container">
            <Header toggleSidebar={toggleSidebar} />

            <div className="main-container">
                <Sidebar pages={pages} isOpen={isSidebarOpen} />

                {/* MAIN PAGE CONTENT */}
                <div className={`content ${isSidebarOpen ? "content-shift" : "content-full"}`}>
                    <Outlet />                               {/* 👈 This is where child pages render */}
                </div>
            </div>

            
        </div>
    )
}

export default Layout
