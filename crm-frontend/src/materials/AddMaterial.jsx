import React, { useState, useEffect } from "react";
import axios from "axios";

export default function AddMaterial() {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    course: "",       // course id
    visibility: "all",
    file: null
  });

  useEffect(() => {
    // load courses for dropdown (optional)
    axios.get("http://127.0.0.1:8000/api/courses/")
      .then(res => setCourses(res.data))
      .catch(err => console.log(err));
  }, []);

  const handleFile = (e) => {
    setForm({...form, file: e.target.files[0]});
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
          "Content-Type": "multipart/form-data"
        },
        withCredentials: true
      });
      alert("Uploaded");
      setForm({title:"", description:"", course:"", visibility:"all", file:null});
      // optionally redirect or refresh list
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  return (
   
      <form onSubmit={handleSubmit} className="form-box" style={{ marginTop: "20px" }}>
        <h3 style={{ borderBottom: "2px solid #14b8ff", paddingBottom: "15px", marginBottom: "30px", color: "#0f2733", textAlign: "center", fontWeight: "600" }}>
          Add Study Material
        </h3>

        <div className="mb-3">
          <label style={{ fontWeight: "500", marginBottom: "8px", color: "#374151" }}>Title</label>
          <input
            className="form-control"
            placeholder="Enter material title..."
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            style={{ padding: "12px 15px", borderRadius: "8px" }}
          />
        </div>

        <div className="mb-3">
          <label style={{ fontWeight: "500", marginBottom: "8px", color: "#374151" }}>Description</label>
          <textarea
            className="form-control"
            placeholder="Enter a brief description..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={{ padding: "12px 15px", borderRadius: "8px", minHeight: "120px" }}
          ></textarea>
        </div>

        <div className="row mb-3">
          <div className="col-md-6">
            <label style={{ fontWeight: "500", marginBottom: "8px", color: "#374151" }}>Course (Optional)</label>
            <select
              className="form-select"
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              style={{ padding: "12px 15px", borderRadius: "8px" }}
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
            <label style={{ fontWeight: "500", marginBottom: "8px", color: "#374151" }}>Visibility</label>
            <select
              className="form-select"
              value={form.visibility}
              onChange={(e) => setForm({ ...form, visibility: e.target.value })}
              style={{ padding: "12px 15px", borderRadius: "8px" }}
            >
              <option value="all">Everyone</option>
              <option value="students">Students Only</option>
              <option value="staff">Staff Only</option>
            </select>
          </div>
        </div>

        <div className="mb-4">
          <label style={{ fontWeight: "500", marginBottom: "8px", color: "#374151" }}>Upload File</label>
          <input 
            type="file" 
            className="form-control" 
            onChange={handleFile}
            style={{ padding: "10px 15px", borderRadius: "8px", background: "#f8fafc" }} 
          />
        </div>

        <div className="text-center mt-4">
          <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: "16px", borderRadius: "8px", fontWeight: "600" }}>
            Upload Material
          </button>
        </div>
      </form>
   
  );
}
