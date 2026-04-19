import React, { useState, useEffect } from "react";

export default function AssignmentMaterials() {
  const [formData, setFormData] = useState({
    courseName: "",
    title: "",
    description: "",
    file: "",
    fileURL: "",
    dueDate: "",
  });

  const [materials, setMaterials] = useState([]);
  const [editId, setEditId] = useState(null);
  const [filterCourse, setFilterCourse] = useState("");

  // Load data on first render
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("materials")) || [];
    setMaterials(saved);
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "file") {
      const file = files[0];
      if (file) {
        const fileURL = URL.createObjectURL(file);
        setFormData({ ...formData, file: file.name, fileURL });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  // Add or Update Material
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editId) {
      // Update existing
      const updated = materials.map((item) =>
        item.id === editId ? { ...item, ...formData } : item
      );
      setMaterials(updated);
      localStorage.setItem("materials", JSON.stringify(updated));
      setEditId(null);
    } else {
      // Add new
      const newMaterial = {
        id: Date.now(),
        ...formData,
      };
      const updated = [...materials, newMaterial];
      setMaterials(updated);
      localStorage.setItem("materials", JSON.stringify(updated));
    }

    // Clear form
    setFormData({
      courseName: "",
      title: "",
      description: "",
      file: "",
      fileURL: "",
      dueDate: "",
    });
  };

  // Edit Data
  const handleEdit = (item) => {
    setFormData(item);
    setEditId(item.id);
  };

  // Delete Data
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this?")) {
      const updated = materials.filter((item) => item.id !== id);
      setMaterials(updated);
      localStorage.setItem("materials", JSON.stringify(updated));
    }
  };

  // Filter by Course Name
  const filteredData = filterCourse
    ? materials.filter((item) => item.courseName === filterCourse)
    : materials;

  return (
    <div style={{ padding: "20px" }}>
      <h2>📚 Assignments / Materials</h2>

      {/* Filter */}
      <select
        value={filterCourse}
        onChange={(e) => setFilterCourse(e.target.value)}
        style={inputStyle}
      >
        <option value="">Filter by Course</option>
        {[...new Set(materials.map((m) => m.courseName))].map((course) => (
          <option key={course} value={course}>
            {course}
          </option>
        ))}
      </select>

      {/* Form Section */}
      <form onSubmit={handleSubmit} style={formStyle}>
        <input
          type="text"
          name="courseName"
          placeholder="Course Name"
          required
          value={formData.courseName}
          onChange={handleChange}
          style={inputStyle}
        />

        <input
          type="text"
          name="title"
          placeholder="Title / Topic"
          required
          value={formData.title}
          onChange={handleChange}
          style={inputStyle}
        />

        <textarea
          name="description"
          placeholder="Description / Instructions"
          value={formData.description}
          onChange={handleChange}
          style={textareaStyle}
        ></textarea>

        <input type="file" name="file" onChange={handleChange} style={inputStyle} />

        <input
          type="date"
          name="dueDate"
          value={formData.dueDate}
          onChange={handleChange}
          style={inputStyle}
        />

        <button type="submit" style={buttonStyle}>
          {editId ? "✅ Update" : "➕ Add"}
        </button>
      </form>

      {/* Table Section */}
      <table style={tableStyle}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Course</th>
            <th>Title</th>
            <th>File</th>
            <th>Due Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.courseName}</td>
              <td>{item.title}</td>
              <td>
                {item.file ? (
                  <a href={item.fileURL} target="_blank" rel="noopener noreferrer">
                    📎 {item.file}
                  </a>
                ) : (
                  "-"
                )}
              </td>
              <td>{item.dueDate || "-"}</td>
              <td>
                <button onClick={() => handleEdit(item)}>✏️ Edit</button>
                <button
                  onClick={() => handleDelete(item.id)}
                  style={{ marginLeft: "10px", color: "red" }}
                >
                  🗑 Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Inline CSS ---------- */
const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  maxWidth: "400px",
};
const inputStyle = {
  padding: "8px",
  border: "1px solid #ccc",
  borderRadius: "5px",
};
const textareaStyle = {
  padding: "8px",
  border: "1px solid #ccc",
  borderRadius: "5px",
  height: "70px",
};
const buttonStyle = {
  padding: "10px",
  background: "#007bff",
  color: "white",
  border: "none",
  borderRadius: "5px",
  cursor: "pointer",
};
const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: "20px",
  border: "1px solid #ddd",
};
