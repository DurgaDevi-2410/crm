import axios from "axios";
import { useState } from "react";

export default function AddExpense() {
  const [form, setForm] = useState({
    category: "Rent",
    title: "",
    amount: "",
    date: "",
    note: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://127.0.0.1:8000/api/expense/", {
        ...form,
        amount: parseFloat(form.amount)
      });
      alert("Expense saved");
      setForm({ category: "Rent", title: "", amount: "", date: "", note: "" });
    } catch (err) {
      console.error(err);
      alert("Failed to save expense");
    }
  };

  return (
    <div className="container mt-4">
      <h3>Add Expense</h3>
      <form onSubmit={handleSubmit}>
        <label>Category</label>
        <select className="form-control mb-2" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})}>
          <option>Rent</option>
          <option>Salary</option>
          <option>Electricity</option>
          <option>Maintenance</option>
          <option>Misc</option>
        </select>

        <label>Title</label>
        <input className="form-control mb-2" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required />

        <label>Amount</label>
        <input type="number" step="0.01" className="form-control mb-2" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required />

        <label>Date</label>
        <input type="date" className="form-control mb-2" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required />

        <label>Note</label>
        <textarea className="form-control mb-3" value={form.note} onChange={e=>setForm({...form,note:e.target.value})} />

        <button className="btn btn-primary">Save Expense</button>
      </form>
    </div>
  );
}
