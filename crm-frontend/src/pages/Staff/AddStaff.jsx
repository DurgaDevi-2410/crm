import React, { useState, useEffect } from "react";
import axios from "axios";
import "./AddStaff.css";

export default function AddStaff() {
  const [staffData, setStaffData] = useState([]); // not required but kept if needed later
  const [editId, setEditId] = useState(null);
  const [existingPhotoUrl, setExistingPhotoUrl] = useState(null);

  const [formData, setFormData] = useState({
    // Personal Info
    name: "",
    email: "",
    phone: "",
    address: "",
    dob: "",
    gender: "",
    photo: null, // file object

    // Job Details
    role: "",
    expertise: "",
    joiningDate: "",
    status: "Active",

    // Courses & Batches
    assignedCourses: [],
    assignedBatches: [],

    // Salary
    salary: "",
    paymentType: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
  });

  const API_URL = "http://127.0.0.1:8000/api/staff/";

  // Read query param id and fetch staff if editing
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id) {
      loadStaffForEdit(id);
    }
    // also load staff list if you need
    // fetchStaffList();
    // eslint-disable-next-line
  }, []);

  const loadStaffForEdit = async (id) => {
    try {
      const res = await axios.get(`${API_URL}${id}/`);
      const s = res.data;
      setEditId(id);

      // Set form values — ensure fields exist and use defaults
      setFormData({
        name: s.name || "",
        email: s.email || "",
        phone: s.phone || "",
        address: s.address || "",
        dob: s.dob || "",
        gender: s.gender || "",
        photo: null, // user will re-upload if they want
        role: s.role || "",
        expertise: s.expertise || "",
        joiningDate: s.joiningDate || "",
        status: s.status || "Active",
        assignedCourses: s.assignedCourses || [],
        assignedBatches: s.assignedBatches || [],
        salary: s.salary || "",
        paymentType: s.paymentType || "",
        bankName: s.bankName || "",
        accountNumber: s.accountNumber || "",
        ifscCode: s.ifscCode || "",
      });

      // show existing photo preview if available
      if (s.photo) {
        setExistingPhotoUrl(`http://127.0.0.1:8000${s.photo}`);
      } else {
        setExistingPhotoUrl(null);
      }
    } catch (error) {
      console.error("Error loading staff:", error);
      alert("❌ Failed to load staff for editing.");
    }
  };

  // Fetch all staff (if needed)
  const fetchStaff = async () => {
    try {
      const res = await axios.get(API_URL);
      setStaffData(res.data);
    } catch (error) {
      console.error("Error fetching staff:", error);
    }
  };

  // Input change
  const handleChange = (e) => {
    const { name, value, type, selectedOptions } = e.target;

    if (type === "select-multiple") {
      const values = Array.from(selectedOptions, (option) => option.value);
      setFormData({ ...formData, [name]: values });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Photo upload
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    setFormData({ ...formData, photo: file });
  };

  // Submit (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const dataToSend = new FormData();

      // append fields; arrays are JSON-stringified
      Object.entries(formData).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          dataToSend.append(key, JSON.stringify(value));
        } else if (value !== null && value !== undefined && value !== "") {
          // For photo, we append file object only if user selected a file
          if (key === "photo") {
            if (value instanceof File) {
              dataToSend.append("photo", value);
            }
          } else {
            dataToSend.append(key, value);
          }
        }
      });

      // If editing and user did NOT upload a new photo, we DON'T append 'photo' so existing photo stays
      if (editId) {
        await axios.put(`${API_URL}${editId}/`, dataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("✅ Staff updated successfully!");
        // after update, remove query param and optionally navigate to list
        window.location.href = "/staff_list"; // change to your staff list route
      } else {
        await axios.post(API_URL, dataToSend, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("✅ Staff added successfully!");
        resetForm();
        fetchStaff();
      }
    } catch (error) {
      console.error("Error saving staff:", error.response?.data || error);
      alert("❌ Failed to save staff data. See console for details.");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
      dob: "",
      gender: "",
      photo: null,
      role: "",
      expertise: "",
      joiningDate: "",
      status: "Active",
      assignedCourses: [],
      assignedBatches: [],
      salary: "",
      paymentType: "",
      bankName: "",
      accountNumber: "",
      ifscCode: "",
    });
    setEditId(null);
    setExistingPhotoUrl(null);
  };

  // Delete (if used here)
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this staff member?")) {
      try {
        await axios.delete(`${API_URL}${id}/`);
        alert("🗑️ Staff deleted successfully!");
        fetchStaff();
      } catch (error) {
        console.error("Error deleting staff:", error);
      }
    }
  };

  return (
    <div className="AddStaff-container">
      <h2>👨‍🏫 Add / Edit Staff</h2>

      {/* Form */}
      <form onSubmit={handleSubmit} className="AddStaff-form" encType="multipart/form-data">
        <h3>👤 Personal Information</h3>
        <input name="name" placeholder="Name" value={formData.name} onChange={handleChange} required />
        <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
        <input name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required />
        <input name="address" placeholder="Address" value={formData.address} onChange={handleChange} />
        <input type="date" name="dob" value={formData.dob} onChange={handleChange} />
        <select name="gender" value={formData.gender} onChange={handleChange}>
          <option value="">Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <label className="photo-label">Upload Photo:</label>
        <input type="file" accept="image/*" onChange={handlePhotoChange} />
        {existingPhotoUrl && !formData.photo && (
          <div style={{ marginTop: 8 }}>
            <small>Existing photo:</small>
            <br />
            <img src={existingPhotoUrl} alt="existing" width="100" style={{ marginTop: 6 }} />
          </div>
        )}

        <h3>💼 Job Details</h3>
        <input name="role" placeholder="Role (e.g., Teacher, Admin)" value={formData.role} onChange={handleChange} required />
        <input name="expertise" placeholder="Expertise (e.g., Math, Science)" value={formData.expertise} onChange={handleChange} />
        <input type="date" name="joiningDate" value={formData.joiningDate} onChange={handleChange} required />
        <select name="status" value={formData.status} onChange={handleChange}>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="On Leave">On Leave</option>
        </select>

        <h3>💰 Salary Details</h3>
        <input type="number" name="salary" placeholder="Salary" value={formData.salary} onChange={handleChange} />
        <input name="paymentType" placeholder="Payment Type (e.g., Bank, Cash)" value={formData.paymentType} onChange={handleChange} />
        <input name="bankName" placeholder="Bank Name" value={formData.bankName} onChange={handleChange} />
        <input name="accountNumber" placeholder="Account Number" value={formData.accountNumber} onChange={handleChange} />
        <input name="ifscCode" placeholder="IFSC Code" value={formData.ifscCode} onChange={handleChange} />

        <div style={{ marginTop: 12 }}>
          <button type="submit" className="AddStaff-button">
            {editId ? "✅ Update Staff" : "➕ Add Staff"}
          </button>
          {editId && (
            <button type="button" className="AddStaff-button cancel-button" onClick={resetForm} style={{ marginLeft: 8 }}>
              ❌ Cancel Edit
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
