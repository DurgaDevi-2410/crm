import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./AddStudent.css";

export default function AddStudent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    studentID: "",
    studentName: "",
    gender: "",
    dob: "",
    photo: null,
    contact: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    course: "",
    batch: "",
    enrollDate: "",
    previousEducation: "",
    feePlan: "",
    package: "",

    // ✅ NEW FIELD
    studentType: "Full-Time",

    totalFee: "",
    amountPaid: "",
    dueAmount: "",
    paymentStatus: "",
    idProof: null,
    resume: null,
    leadSource: "",
    counselor: "",
    courseCompletedStatus: "",
  });

  const [courses, setCourses] = useState([]);

  // Fetch courses
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/courses/")
      .then((res) => setCourses(res.data))
      .catch((err) => console.error("Error fetching courses:", err));
  }, []);

  // Fetch student if editing
  useEffect(() => {
    if (id) {
      axios
        .get(`http://127.0.0.1:8000/api/students/${id}/`)
        .then((res) => {
          const student = res.data;

          setFormData({
            studentID: student.studentID || "",
            studentName: student.studentName || "",
            gender: student.gender || "",
            dob: student.dob || "",
            photo: null,
            contact: student.contact || "",
            email: student.email || "",
            address: student.address || "",
            city: student.city || "",
            state: student.state || "",
            pincode: student.pincode || "",
            course: student.course || "",
            batch: student.batch || "",
            enrollDate: student.enrollDate || "",
            previousEducation: student.previousEducation || "",
            feePlan: student.feePlan || "",
            package: student.package || "",

            // ✅ PREFILL STUDENT TYPE
            studentType: student.studentType || "Full-Time",

            totalFee: student.totalFee || "",
            amountPaid: student.amountPaid || "",
            dueAmount: student.dueAmount || "",
            paymentStatus: student.paymentStatus || "",
            idProof: null,
            resume: null,
            leadSource: student.leadSource || "",
            counselor: student.counselor || "",
            courseCompletedStatus: student.courseCompletedStatus || "",
          });
        })
        .catch((err) => console.error("Error fetching student:", err));
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null && formData[key] !== "") {
        data.append(key, formData[key]);
      }
    });

    try {
      if (id) {
        await axios.put(`http://127.0.0.1:8000/api/students/${id}/`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("✅ Student updated successfully!");
      } else {
        await axios.post("http://127.0.0.1:8000/api/students/", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("✅ Student added successfully!");
      }
      navigate("/students-dash");
    } catch (err) {
      console.error("❌ Error:", err.response?.data || err.message);
      alert("❌ Failed to submit student.");
    }
  };

  return (
    <div className="add-student-container">
      <h2>{id ? "✏️ Edit Student" : "🎓 Add Student"}</h2>

      <form onSubmit={handleSubmit} className="student-form">
        <div className="form-grid">
          <input
            name="studentID"
            placeholder="Student ID"
            value={formData.studentID}
            onChange={handleChange}
            required
          />
          <input
            name="studentName"
            placeholder="Student Name"
            value={formData.studentName}
            onChange={handleChange}
            required
          />

          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            required
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          <input
            type="date"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
          />
          <input
            type="file"
            name="photo"
            accept="image/*"
            onChange={handleChange}
          />

          <input
            name="contact"
            placeholder="Contact"
            value={formData.contact}
            onChange={handleChange}
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
          />

          <textarea
            name="address"
            placeholder="Address"
            value={formData.address}
            onChange={handleChange}
          ></textarea>

          <input
            name="city"
            placeholder="City"
            value={formData.city}
            onChange={handleChange}
          />
          <input
            name="state"
            placeholder="State"
            value={formData.state}
            onChange={handleChange}
          />
          <input
            name="pincode"
            placeholder="Pincode"
            value={formData.pincode}
            onChange={handleChange}
          />

          <select
            name="course"
            value={formData.course}
            onChange={handleChange}
            required
          >
            <option value="">Select Course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.courseName}>
                {c.courseName}
              </option>
            ))}
          </select>

          <input
            name="batch"
            placeholder="Batch"
            value={formData.batch}
            onChange={handleChange}
          />
          <input
            type="date"
            name="enrollDate"
            value={formData.enrollDate}
            onChange={handleChange}
          />

          <input
            name="previousEducation"
            placeholder="Previous Education"
            value={formData.previousEducation}
            onChange={handleChange}
          />
          <input
            name="feePlan"
            placeholder="Fee Plan"
            value={formData.feePlan}
            onChange={handleChange}
          />
          <input
            name="package"
            placeholder="Package"
            value={formData.package}
            onChange={handleChange}
          />

          {/* ✅ STUDENT TYPE */}
          <select
            name="studentType"
            value={formData.studentType}
            onChange={handleChange}
            required
            className="full-width"
          >
            <option value="Full-Time">Full-Time</option>
            <option value="Part-Time">Part-Time</option>
          </select>

          <input
            type="number"
            name="totalFee"
            placeholder="Total Fee"
            value={formData.totalFee}
            onChange={handleChange}
            className="full-width"
          />
          <input
            type="number"
            name="amountPaid"
            placeholder="Amount Paid"
            value={formData.amountPaid}
            onChange={handleChange}
            className="full-width"
          />

          <input type="file" name="idProof" onChange={handleChange} />
          <input type="file" name="resume" onChange={handleChange} />

          <input
            name="leadSource"
            placeholder="Lead Source"
            value={formData.leadSource}
            onChange={handleChange}
          />
          <input
            name="counselor"
            placeholder="Counselor"
            value={formData.counselor}
            onChange={handleChange}
          />

          <select
            name="courseCompletedStatus"
            value={formData.courseCompletedStatus}
            onChange={handleChange}
            required
            className="full-width"
          >
            <option value="">Course Status</option>
            <option value="Not Started">Not Started</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <button type="submit" className="submit-btn">
          {id ? "✏️ Update Student" : "➕ Add Student"}
        </button>
      </form>
    </div>
  );
}
