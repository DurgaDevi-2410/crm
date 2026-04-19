import React, { useState } from "react";
import axios from "axios";
import "./AddCourse.css";

export default function AddCourse() {
  const [courseData, setCourseData] = useState({
    courseName: "",
    duration: "",
    fees: "",
    description: "",
    mode: "",
    trainer: "",
  });

  const handleCourseChange = (e) => {
    const { name, value } = e.target;
    setCourseData({ ...courseData, [name]: value });
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();

    try {
      // 👇 Replace with your Django API endpoint
      await axios.post("http://127.0.0.1:8000/api/courses/", courseData);

      alert("✅ Course Added Successfully!");

      // Clear form
      setCourseData({
        courseName: "",
        duration: "",
        fees: "",
        description: "",
        mode: "",
        trainer: "",
      });
    } catch (error) {
      console.error("Error adding course:", error);
      alert("❌ Failed to add course. Please try again.");
    }
  };

  return (
    <div className="wrapper">
      <div className="form-box">
        <h2>Add New Course</h2>
        <form onSubmit={handleCourseSubmit}>
          {/* ROW 1: Course Name & Duration */}
          <div className="form-row">
            <div>
              <label>Course Name:</label>
              <input
                type="text"
                name="courseName"
                value={courseData.courseName}
                onChange={handleCourseChange}
                required
              />
            </div>
            <div>
              <label>Course Duration:</label>
              <input
                type="text"
                name="duration"
                value={courseData.duration}
                onChange={handleCourseChange}
                placeholder="e.g., 3 Months"
                required
              />
            </div>
          </div>

          {/* ROW 2: Fees & Mode */}
          <div className="form-row">
            <div>
              <label>Course Fees (₹):</label>
              <input
                type="number"
                name="fees"
                value={courseData.fees}
                onChange={handleCourseChange}
                required
              />
            </div>
            <div>
              <label>Mode of Training:</label>
              <select
                name="mode"
                value={courseData.mode}
                onChange={handleCourseChange}
                required
              >
                <option value="">-- Select Mode --</option>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
          </div>

          {/* Trainer Name */}
          <label>Trainer Name:</label>
          <input
            type="text"
            name="trainer"
            value={courseData.trainer}
            onChange={handleCourseChange}
            required
          />

          {/* Description */}
          <label>Description / Syllabus:</label>
          <textarea
            name="description"
            value={courseData.description}
            onChange={handleCourseChange}
            required
          />

          <button className="btn" type="submit">
            Add Course
          </button>
        </form>
      </div>
    </div>
  );
}
