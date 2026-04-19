import axios from "axios";
import { useState, useEffect } from "react";

export default function AddEnquiry() {
  const [courses, setCourses] = useState([]);

  // Load all courses
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/courses/")
      .then((res) => {
        setCourses(res.data);
      })
      .catch((err) => console.log(err));
  }, []);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    course_interested: "",
    source: "Walk-in",
    status: "New",
    notes: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    axios
      .post("http://localhost:8000/api/enquiry/", form)
      .then(() => {
        alert("Enquiry Saved");
        setForm({
          name: "",
          phone: "",
          email: "",
          course_interested: "",
          source: "Walk-in",
          status: "New",
          notes: "",
        });
      })
      .catch((err) => console.log(err));
  };

  return (
    <div className="container mt-4">
      <h3 className="mb-3">Add Enquiry</h3>

      <form onSubmit={handleSubmit} className="p-3 bg-dark text-white rounded">

        {/* Name */}
        <label>Name</label>
        <input
          className="form-control mb-3"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />

        {/* Phone */}
        <label>Phone</label>
        <input
          className="form-control mb-3"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          required
        />

        {/* Email */}
        <label>Email</label>
        <input
          className="form-control mb-3"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        {/* Course Dropdown */}
        <label>Course Interested</label>
        <select
          className="form-control mb-3"
          value={form.course_interested}
          onChange={(e) =>
            setForm({ ...form, course_interested: e.target.value })
          }
          required
        >
          <option value="">Select Course</option>

          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.courseName}
            </option>
          ))}
        </select>

        {/* Source */}
        <label>Lead Source</label>
        <select
          className="form-control mb-3"
          value={form.source}
          onChange={(e) => setForm({ ...form, source: e.target.value })}
        >
          <option>Walk-in</option>
          <option>Instagram</option>
          <option>WhatsApp</option>
          <option>Website</option>
          <option>Referral</option>
        </select>

        {/* Notes */}
        <label>Notes</label>
        <textarea
          className="form-control mb-3"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        ></textarea>

        {/* Submit */}
        <button className="btn btn-primary w-100">Save Enquiry</button>
      </form>
    </div>
  );
}
