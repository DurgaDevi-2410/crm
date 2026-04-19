import React, { useState, useEffect } from "react";
import axios from "axios";

export default function AddMaterial() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    course: "",
    visibility: "all",
    file: null,
  });

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/courses/")
      .then((res) => setCourses(res.data));
  }, []);

  const handleFile = (e) => {
    setForm({ ...form, file: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.file) return alert("Select a file");

    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("description", form.description);
    if (form.course) fd.append("course", form.course);
    fd.append("visibility", form.visibility);
    fd.append("file", form.file);

    try {
      await axios.post("http://127.0.0.1:8000/api/study-materials/", fd, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Uploaded Successfully!");

      setForm({
        title: "",
        description: "",
        course: "",
        visibility: "all",
        file: null,
      });

    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  return (
    <div className="container">
      <h3 style={{ borderBottom: "2px solid #14b8ff", paddingBottom: "10px", marginBottom: "25px", color: "#0f2733" }}>
        Add Study Material
      </h3>

      <form onSubmit={handleSubmit} className="form-box">
        <div className="mb-3">
          <label>Title</label>
          <input
            className="form-control"
            placeholder="Enter material title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        <div className="mb-3">
          <label>Description</label>
          <textarea
            className="form-control"
            placeholder="Enter description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          ></textarea>
        </div>

        <div className="row mb-3">
          <div className="col-md-6">
            <label>Course (optional)</label>
            <select
              className="form-select"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseName}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label>Visibility</label>
            <select
              className="form-select"
              value={form.visibility}
              onChange={(e) => setForm({ ...form, visibility: e.target.value })}
            >
              <option value="all">All</option>
              <option value="students">Students</option>
              <option value="staff">Staff</option>
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label>Upload File</label>
          <input type="file" className="form-control" onChange={handleFile} />
        </div>

        <div className="text-center">
          <button type="submit" className="btn btn-primary" style={{ width: "200px" }}>
            Upload Material
          </button>
        </div>
      </form>
    </div>
  );
}
