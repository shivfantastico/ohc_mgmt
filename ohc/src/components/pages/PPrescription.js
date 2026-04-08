import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import '../css/StylePages.css'

const PPrescription = () => {
  return (
    <div>
      <div className="wrapper">
        <div className="horizontal-nav">
          
          <NavLink to="token" className="nav-link">
            Token
          </NavLink>
          
          <NavLink to="PrescribeTreatment" className="nav-link">
            Prescribe Treatment
          </NavLink>

        </div>

        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default PPrescription
