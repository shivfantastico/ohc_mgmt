import React, { useEffect, useState } from 'react'
import api from './api';
import '../css/StylePages.css'

const API_BASE = process.env.REACT_APP_API_URL;

const AddNewUser = () => {

  const [roles, setRoles] = useState([]);
  const [alloPages, setAlloPages] = useState([]);

  const [formData, setFormData] = useState({

    Name: '',
    PhoneNo: '',
    Designation: '',
    EmailId: '',
    Password: '',
    RoleId: '',
    PageId: [],
  });


  useEffect(() => {
    const getRoles = async () => {
      try {
        const res = await api.get('/Pages/getRoles');
        setRoles(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    getRoles();
  }, []);



  useEffect(() => {
    const getAlloPages = async () => {
      try {
        const res = await api.get('/pages/getPages');
        setAlloPages(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    getAlloPages();
  }, []);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handlePageChange = (e) => {
    const selectedPageIds = Array.from(e.target.selectedOptions, (option) => option.value);
    setFormData({ ...formData, PageId: selectedPageIds });
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_BASE}/Pages/saveuser`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const raw = await response.text();
      const message = String(raw ?? '').trim().replace(/^"|"$/g, '');

      if (!response.ok) {
        alert(message || `Save failed with status ${response.status}`);
        return;
      }

      alert(message || 'User saved successfully.');
      setFormData({
        Name: '',
        PhoneNo: '',
        Designation: '',
        EmailId: '',
        Password: '',
        RoleId: '',
        PageId: [],
      });
    } catch (error) {
      console.error('Save user API error:', error);
      alert('Unable to save user right now.');
    }
  };

  return (
    <div className="add-user-page">
      <div className="add-user-shell">
        <div className="add-user-hero">
          <div className="hero-mark" aria-hidden="true">
            <span className="hero-plus" />
          </div>
          <div className="hero-text">
            <div className="hero-title">Add New User</div>
            <div className="hero-subtitle">Create secure access for clinical staff and administrators</div>
          </div>
        </div>

        <div className='form-header'>
          <h2>Account Details</h2>
        </div>

        <div className="form-body">
          <form className="custom-form" onSubmit={handleSaveUser}>
          <div className="form-row">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="Name" value={formData.Name} onChange={handleChange} placeholder="Enter Full Name" />
            </div>
            
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone No.</label>
              <input type="text" name="PhoneNo" value={formData.PhoneNo} onChange={handleChange} placeholder="Enter Phone No." />
            </div>
            <div className="form-group">
              <label>Designation</label>
              <input type="text" name="Designation" value={formData.Designation} onChange={handleChange} placeholder="Enter Designation" />
            </div>
            
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Email ID</label>
              <input type="email" name="EmailId" value={formData.EmailId} onChange={handleChange} placeholder="Enter Email ID" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" name="Password" value={formData.Password} onChange={handleChange} placeholder="Enter Password" />
            </div>
            
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Role</label>
              <select name="RoleId" value={formData.RoleId} onChange={handleChange}>
                <option value="">Select Role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Pages</label>
              <select name="PageId" multiple value={formData.PageId} onChange={handlePageChange}>
                {alloPages.map((page) => (
                  <option key={page.id} value={page.id}>{page.name}</option>
                ))}
              </select>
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

export default AddNewUser
