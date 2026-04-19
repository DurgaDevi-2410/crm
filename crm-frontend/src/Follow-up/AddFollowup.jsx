import axios from "axios";
import { useState, useEffect } from "react";

export default function AddFollowup() {
  const [enquiries, setEnquiries] = useState([]);
  const [staffList, setStaffList] = useState([]);

  const [form, setForm] = useState({
    enquiry: "",
    followup_date: "",
    response: "",
    next_followup_date: "",
    status: "Pending",
    staff: ""
  });

  // Load enquiries + staff
  useEffect(() => {
    axios.get("http://localhost:8000/api/enquiry/")
      .then(res => setEnquiries(res.data));

    axios.get("http://localhost:8000/api/staff/")
      .then(res => setStaffList(res.data));
  }, []);

  // Submit follow-up
  const handleSubmit = (e) => {
    e.preventDefault();

    axios.post("http://localhost:8000/api/followup/", form)
      .then(() => {
        alert("Follow-up Saved Successfully");
        window.location.href = "/followup-list";  // redirect after save
      })
      .catch(err => console.log(err));
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-3">Add Follow-up</h3>

      <form onSubmit={handleSubmit} className="p-3 bg-dark text-white rounded">

        {/* Select Enquiry */}
        <label>Enquiry</label>
        <select
          className="form-control mb-3"
          onChange={(e)=>setForm({...form, enquiry:e.target.value})}
        >
          <option>Select Enquiry</option>
          {enquiries.map((e)=>(
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>

        {/* Follow-up Date */}
        <label>Follow-up Date</label>
        <input 
          type="date" 
          className="form-control mb-3"
          onChange={(e)=>setForm({...form, followup_date:e.target.value})}
        />

        {/* Response */}
        <label>Response</label>
        <textarea
          className="form-control mb-3"
          placeholder="Response"
          onChange={(e)=>setForm({...form, response:e.target.value})}
        />

        {/* Next Follow-up Date */}
        <label>Next Follow-up Date</label>
        <input 
          type="date" 
          className="form-control mb-3"
          onChange={(e)=>setForm({...form, next_followup_date:e.target.value})}
        />

        {/* Staff Name */}
        <label>Staff</label>
        <select
          className="form-control mb-3"
          onChange={(e)=>setForm({...form, staff:e.target.value})}
        >
          <option>Select Staff</option>
          {staffList.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        {/* Status */}
        <label>Status</label>
        <select 
          className="form-control mb-3"
          onChange={(e)=>setForm({...form, status:e.target.value})}
        >
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>

        <button className="btn btn-primary w-100">Save Follow-up</button>

      </form>
    </div>
  );
}
