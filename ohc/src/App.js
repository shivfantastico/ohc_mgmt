import React, { useState } from "react";
import Layout from "./components/hfs_pages/Layout";
import Login from "./components/pages/Login";
import Logout from "./components/pages/Logout";
import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./components/pages/Dashboard";
import Footer from "./components/hfs_pages/Footer";
import PPersonalInfoForm from "./components/pages/PPersonalInfoForm";
import PrescribeTreatmentForm from "./components/pages/PrescribeTreatmentForm";
import PRegistration from "./components/pages/PPrescription";
import AddNewUser from "./components/pages/AddNewUser";
import Token from "./components/pages/Token";
import AddToken from "./components/pages/AddToken";
import MedicineStock from "./components/pages/MedicineStock";
import Report from "./components/pages/Report";




const App = () => {
  const [pages, setPages] = useState([]);

  const hasPage = (pageName) => pages.some(p => p.name === pageName);

  return (
    <>
      <Routes>
        {/* If not logged in */}
        {pages.length === 0 && (
          <Route path="*" element={<Login setPages={setPages} />} />
        )}

        {/* If logged in */}
        {pages.length > 0 && (
          <Route path="/" element={<Layout pages={pages} />}>


            {/* Default page */}
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />


            {hasPage("Add New User") && (
              <Route path="addNewUser" element={<AddNewUser />} />
            )}

            {hasPage("Patient Prescription") && (
              <Route path="pregistration" element={<PRegistration />} >

                <Route index element={<Token />} />
                {/* <Route path="personal" element={<PPersonalInfoForm />} /> */}
                <Route path="token" element={<Token />} />
                <Route path="PrescribeTreatment" element={<PrescribeTreatmentForm />} />
                

              </Route>
            )}

            {hasPage("Patient Personal Details") && (
              <Route path="personaldetails" element={<PPersonalInfoForm />} />
            )}

            {hasPage("Add Token") && (
              <Route path="addtoken" element={<AddToken />} />
            )}

            {hasPage("Medicine Stock") && (
              <Route path="medicinestock" element={<MedicineStock />} />
            )}

            {hasPage("Report") && (
              <Route path="report" element={<Report />} />
            )}

            <Route path="logout" element={<Logout setPages={setPages} />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />    {/* Fallback */}

          </Route>
        )}
      </Routes>

      <Footer />
    </>
  );
};


export default App;