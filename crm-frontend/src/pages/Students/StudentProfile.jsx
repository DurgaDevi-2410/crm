// StudentProfile.jsx
import React, { useEffect, useState, useRef } from "react";
import { jsPDF } from "jspdf";
import "./StudentProfile.css";

/*
  Notes:
  - This component expects students to be saved in localStorage under "crm_students_v1".
    Each student object may be the shape created by your AddStudent component.
  - Documents will be stored inside student.documents as:
    { key: { name, type, size, data (base64) } }
*/

const STUDENTS_KEY = "crm_students_v1";
const ATT_KEY = "attendance_v1";

export default function StudentProfile() {
  const DOCUMENT_TYPES = ["Aadhar Card", "Resume"];

  const [students, setStudents] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [preview, setPreview] = useState(null); // { name, type, data }
  const printRef = useRef();

  const handleProfilePhoto = (e) => {
    if (selectedIdx === null) return alert("Select a student first.");
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const updated = [...students];
      updated[selectedIdx].profilePhoto = ev.target.result; // ✅ Save image (Base64)

      setStudents(updated);
      localStorage.setItem(STUDENTS_KEY, JSON.stringify(updated));

      if (editing) setForm(updated[selectedIdx]); // update form state.
      alert("✅ Profile Photo Updated!");
    };
    reader.readAsDataURL(file);
  };

  const handleFileByType = (e, type) => {
    const file = e.target.files[0];
    if (!file || selectedIdx === null) return;
    const key = `${type.replace(/\s+/g, "_")}_${Date.now()}`;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const updated = [...students];
      const student = { ...updated[selectedIdx] };
      student.documents = {
        ...(student.documents || {}),
        [key]: {
          name: file.name,
          type: file.type,
          size: file.size,
          data: ev.target.result,
        },
      };
      updated[selectedIdx] = student;
      setStudents(updated);
      localStorage.setItem(STUDENTS_KEY, JSON.stringify(updated));
      setForm(student);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(STUDENTS_KEY)) || [];
    // ensure documents field exists
    const normalized = saved.map((s) => ({
      ...s,
      documents: s.documents || {},
    }));
    setStudents(normalized);
  }, []);

  // select a student
  const selectStudent = (i) => {
    setSelectedIdx(i);
    setEditing(false);
    const s = students[i];
    setForm(s ? { ...s } : null);
  };

  // save edited profile back to students & localStorage
  const saveProfile = () => {
    if (selectedIdx === null) return;
    const copy = [...students];
    copy[selectedIdx] = { ...form, documents: form.documents || {} };
    setStudents(copy);
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(copy));
    setEditing(false);
    alert("✅ Profile saved.");
  };

  // handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  // upload file and save base64 to student's documents
  const handleFile = (e) => {
    if (selectedIdx === null) return alert("Select a student first.");
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      const base64 = ev.target.result;
      // store under a safe key (filename + timestamp)
      const key = `${file.name.replace(/\s+/g, "_")}_${Date.now()}`;
      const updatedStudents = [...students];
      const target = { ...updatedStudents[selectedIdx] };
      target.documents = { ...(target.documents || {}) };
      target.documents[key] = {
        name: file.name,
        type: file.type,
        size: file.size,
        data: base64,
      };
      updatedStudents[selectedIdx] = target;
      setStudents(updatedStudents);
      localStorage.setItem(STUDENTS_KEY, JSON.stringify(updatedStudents));
      // refresh form state if open
      setForm(target);
      alert("✅ Document uploaded.");
    };
    // read as data URL (base64)
    reader.readAsDataURL(file);
    // reset input
    e.target.value = "";
  };

  // preview doc: for images show in-modal, for pdf open new tab
  const previewDoc = (doc) => {
    if (!doc) return;
    if (doc.type === "application/pdf") {
      // convert base64 data URL to blob and open
      fetch(doc.data)
        .then((res) => res.blob())
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          window.open(url, "_blank");
        });
    } else if (doc.type.startsWith("image/")) {
      setPreview(doc);
    } else {
      // generic file -> open as blob
      fetch(doc.data)
        .then((res) => res.blob())
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          window.open(url, "_blank");
        });
    }
  };

  // delete document
  const deleteDoc = (key) => {
    if (selectedIdx === null) return;
    if (!window.confirm("Delete this document?")) return;
    const updated = [...students];
    const target = { ...updated[selectedIdx] };
    if (!target.documents) return;
    delete target.documents[key];
    updated[selectedIdx] = target;
    setStudents(updated);
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(updated));
    setForm(target);
  };

  // compute attendance percentage using attendance_v1
  const attendancePercentage = (studentName) => {
    const attendance = JSON.parse(localStorage.getItem(ATT_KEY)) || [];
    if (!attendance.length) return "-";
    // find all attendance records that contain this student
    let total = 0;
    let present = 0;
    attendance.forEach((rec) => {
      if (!rec.records || !Array.isArray(rec.records)) return;
      const r = rec.records.find(
        (x) =>
          (x.studentName || "").toLowerCase() ===
          (studentName || "").toLowerCase()
      );
      if (r) {
        total++;
        if (r.status === "Present") present++;
      }
    });
    if (total === 0) return "-";
    const pct = Math.round((present / total) * 100);
    return `${pct}% (${present}/${total})`;
  };

  // Download profile as simple PDF using jsPDF
  const downloadPDF = () => {
    if (selectedIdx === null) return alert("Select a student first.");
    const s = students[selectedIdx];
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text(`Student Profile`, 14, 18);
    doc.setFontSize(11);
    const lines = [
      `Name: ${s.studentName || ""}`,
      `Gender: ${s.gender || ""}`,
      `DOB: ${s.dob || ""}`,
      `Mobile: ${s.mobile || ""}`,
      `Email: ${s.email || ""}`,
      ``,
      `Address: ${s.address || ""}, ${s.city || ""}, ${s.state || ""} - ${
        s.pincode || ""
      }`,
      ``,
      `Course: ${s.course || ""}`,
      `Batch: ${s.batch || ""}`,
      `Admission Date: ${s.admissionDate || ""}`,
      `Admission Status: ${s.admissionStatus || ""}`,
      ``,
      `Qualification: ${s.qualification || ""}`,
      `Passing Year: ${s.passingYear || ""}`,
      `Institution: ${s.institutionName || ""}`,
      ``,
      `Parent: ${s.parentName || ""} (${s.parentContact || ""})`,
      `Parent Occupation: ${s.parentOccupation || ""}`,
      ``,
      `Fee Summary: Total ${s.totalFee || "-"}, Paid ${
        s.amountPaid || "-"
      }, Pending ${s.pendingAmount || "-"}`,
      ``,
      `Attendance Summary: ${attendancePercentage(s.studentName)}`,
    ];
    let y = 28;
    lines.forEach((l) => {
      doc.text(l, 14, y);
      y += 8;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });
    doc.save(
      `${(s.studentName || "student_profile").replace(/\s+/g, "_")}.pdf`
    );
  };

  // print profile area
  const printProfile = () => {
    if (!printRef.current) return;
    const printContents = printRef.current.innerHTML;
    const newWin = window.open("", "_blank", "width=800,height=600");
    newWin.document.write(`
      <html>
        <head>
          <title>Print Profile</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .section { margin-bottom: 10px; }
            table { border-collapse: collapse; width: 100%; }
            td, th { padding: 6px 8px; border: 1px solid #ccc; }
          </style>
        </head>
        <body>${printContents}</body>
      </html>
    `);
    newWin.document.close();
    newWin.focus();
    setTimeout(() => newWin.print(), 500);
  };

  // helper to render documents list
  const renderDocsList = (docsObj = {}) => {
    const keys = Object.keys(docsObj);
    if (!keys.length)
      return <div className="empty">No documents uploaded.</div>;
    return (
      <ul className="docs-list">
        {keys.map((k) => {
          const d = docsObj[k];
          return (
            <li key={k} className="doc-item">
              <div className="doc-meta">
                <strong>{d.name}</strong>
                <div className="doc-small">
                  {d.type} · {(d.size / 1024).toFixed(1)} KB
                </div>
              </div>
              <div className="doc-actions">
                <button onClick={() => previewDoc(d)}>Preview</button>
                <button
                  onClick={() => {
                    // download file
                    fetch(d.data)
                      .then((res) => res.blob())
                      .then((blob) => {
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = d.name;
                        a.click();
                        URL.revokeObjectURL(url);
                      });
                  }}
                >
                  Download
                </button>
                <button onClick={() => deleteDoc(k)}>Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  // UI
  return (
    <div className="profile-page">
      <aside className="sidebar">
        <h3>Students</h3>
        <div className="list">
          {students.length ? (
            students.map((s, i) => (
              <div
                key={i}
                className={`student-item ${i === selectedIdx ? "active" : ""}`}
                onClick={() => selectStudent(i)}
              >
                <div className="name">{s.studentName || "Unnamed"}</div>
                <div className="meta">
                  {s.course || "No course"} · {s.batch || "-"}
                </div>
              </div>
            ))
          ) : (
            <div className="empty">No students found</div>
          )}
        </div>
      </aside>

      <main className="content">
        {!form && (
          <div className="placeholder">Select a student to view profile</div>
        )}

        {form && (
          <>
            <div className="actions-row">
              <button onClick={() => setEditing((v) => !v)}>
                {editing ? "Cancel Edit" : "Edit Profile"}
              </button>
              <button onClick={downloadPDF}>Download PDF</button>
              <button onClick={printProfile}>Print</button>
            </div>

            <div className="profile-card" ref={printRef}>
              {/* top row */}
              <div className="top">
                <div className="photo">
                  {form.profilePhoto ? (
                    <img alt="profile" src={form.profilePhoto} />
                  ) : (
                    <div className="no-photo">No Photo</div>
                  )}

                  {editing && (
                    <label className="upload-btn">
                      📷 Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePhoto}
                      />
                    </label>
                  )}
                </div>

                <div className="basic">
                  <h2>{form.studentName || "Unnamed Student"}</h2>
                  <div className="row">
                    <strong>Gender:</strong> {form.gender || "-"}
                  </div>
                  <div className="row">
                    <strong>DOB:</strong> {form.dob || "-"}
                  </div>
                  <div className="row">
                    <strong>Mobile:</strong> {form.mobile || "-"}
                  </div>
                  <div className="row">
                    <strong>Email:</strong> {form.email || "-"}
                  </div>
                </div>
              </div>

              {/* sections */}
              <section className="section">
                <h3>Address</h3>
                <div>
                  {form.address || "-"}, {form.city || "-"}, {form.state || "-"}{" "}
                  - {form.pincode || "-"}
                </div>
              </section>

              <section className="section">
                <h3>Course Details</h3>
                <div>
                  <strong>Course:</strong> {form.course || "-"}
                </div>
                <div>
                  <strong>Batch:</strong> {form.batch || "-"}
                </div>
                <div>
                  <strong>Admission Date:</strong> {form.admissionDate || "-"}
                </div>
                <div>
                  <strong>Status:</strong> {form.admissionStatus || "-"}
                </div>
              </section>

              <section className="section">
                <h3>Education</h3>
                <div>
                  <strong>Qualification:</strong> {form.qualification || "-"}
                </div>
                <div>
                  <strong>Passing Year:</strong> {form.passingYear || "-"}
                </div>
                <div>
                  <strong>Institution:</strong> {form.institutionName || "-"}
                </div>
              </section>

              <section className="section">
                <h3>Parent / Guardian</h3>
                <div>
                  <strong>Name:</strong> {form.parentName || "-"}
                </div>
                <div>
                  <strong>Contact:</strong> {form.parentContact || "-"}
                </div>
                <div>
                  <strong>Occupation:</strong> {form.parentOccupation || "-"}
                </div>
              </section>

              <section className="section">
                <h3>Fee Summary</h3>
                <div>
                  <strong>Total Fee:</strong> {form.totalFee || "-"}
                </div>
                <div>
                  <strong>Amount Paid:</strong> {form.amountPaid || "-"}
                </div>
                <div>
                  <strong>Pending:</strong> {form.pendingAmount || "-"}
                </div>
              </section>

              <section className="section">
                <h3>Attendance Summary</h3>
                <div>{attendancePercentage(form.studentName)}</div>
              </section>

              <section className="section">
                <h3>Documents</h3>
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Document Type</th>
                      <th>Uploaded File</th>
                      <th>Preview</th>
                      <th>Download</th>
                      <th>Delete</th>
                      <th>Upload</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DOCUMENT_TYPES.map((type) => {
                      const key = Object.keys(form.documents || {}).find((k) =>
                        k.startsWith(type.replace(/\s+/g, "_"))
                      );
                      const file = key ? form.documents[key] : null;

                      return (
                        <tr key={type}>
                          <td>{type}</td>
                          <td>{file ? file.name : "Not Uploaded"}</td>
                          <td>
                            {file ? (
                              <button onClick={() => previewDoc(file)}>
                                Preview
                              </button>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td>
                            {file ? (
                              <button
                                onClick={() => {
                                  fetch(file.data)
                                    .then((res) => res.blob())
                                    .then((blob) => {
                                      const url = URL.createObjectURL(blob);
                                      const a = document.createElement("a");
                                      a.href = url;
                                      a.download = file.name;
                                      a.click();
                                    });
                                }}
                              >
                                Download
                              </button>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td>
                            {file ? (
                              <button onClick={() => deleteDoc(key)}>
                                Delete
                              </button>
                            ) : (
                              "-"
                            )}
                          </td>
                          <td>
                            <input
                              type="file"
                              onChange={(e) => handleFileByType(e, type)}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>
            </div>

            {/* Edit form */}
            {editing && (
              <div className="edit-form">
                <h3>Edit Profile</h3>
                <div className="photo-edit-box">
                  {form.profilePhoto ? (
                    <img
                      src={form.profilePhoto}
                      alt="Profile"
                      className="edit-photo"
                    />
                  ) : (
                    <div className="no-photo">No Photo</div>
                  )}
                  <label className="upload-btn">
                    📷 Change Photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePhoto}
                    />
                  </label>
                </div>
                <div className="grid">
                  <input
                    name="studentName"
                    value={form.studentName}
                    onChange={handleChange}
                    placeholder="Student Name"
                  />
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select Gender</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                  <input
                    type="date"
                    name="dob"
                    value={form.dob}
                    onChange={handleChange}
                  />
                  <input
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    placeholder="Mobile"
                  />
                  <input
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Email"
                  />

                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Address"
                  />
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="City"
                  />
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    placeholder="State"
                  />
                  <input
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="Pincode"
                  />

                  <input
                    name="course"
                    value={form.course}
                    onChange={handleChange}
                    placeholder="Course"
                  />
                  <input
                    name="batch"
                    value={form.batch}
                    onChange={handleChange}
                    placeholder="Batch"
                  />
                  <input
                    type="date"
                    name="admissionDate"
                    value={form.admissionDate}
                    onChange={handleChange}
                  />
                  <input
                    name="admissionStatus"
                    value={form.admissionStatus}
                    onChange={handleChange}
                    placeholder="Status"
                  />

                  <input
                    name="qualification"
                    value={form.qualification}
                    onChange={handleChange}
                    placeholder="Qualification"
                  />
                  <input
                    name="passingYear"
                    value={form.passingYear}
                    onChange={handleChange}
                    placeholder="Passing Year"
                  />
                  <input
                    name="institutionName"
                    value={form.institutionName}
                    onChange={handleChange}
                    placeholder="Institution"
                  />

                  <input
                    name="parentName"
                    value={form.parentName}
                    onChange={handleChange}
                    placeholder="Parent Name"
                  />
                  <input
                    name="parentContact"
                    value={form.parentContact}
                    onChange={handleChange}
                    placeholder="Parent Contact"
                  />
                  <input
                    name="parentOccupation"
                    value={form.parentOccupation}
                    onChange={handleChange}
                    placeholder="Parent Occupation"
                  />

                  <input
                    name="totalFee"
                    value={form.totalFee}
                    onChange={handleChange}
                    placeholder="Total Fee"
                  />
                  <input
                    name="amountPaid"
                    value={form.amountPaid}
                    onChange={handleChange}
                    placeholder="Amount Paid"
                  />
                  <input
                    name="pendingAmount"
                    value={form.pendingAmount}
                    onChange={handleChange}
                    placeholder="Pending Amount"
                  />
                </div>

                <div className="edit-actions">
                  <button onClick={saveProfile}>Save</button>
                  <button
                    onClick={() => {
                      setEditing(false);
                      setForm(students[selectedIdx]);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* preview modal */}
      {preview && (
        <div className="preview-modal" onClick={() => setPreview(null)}>
          <div className="preview-inner" onClick={(e) => e.stopPropagation()}>
            <img src={preview.data} alt={preview.name} />
            <div className="preview-footer">
              <div>{preview.name}</div>
              <button onClick={() => setPreview(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
