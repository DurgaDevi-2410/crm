import axios from "axios";
import { useState } from "react";

export default function AddEvent() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    start_time: "",
    end_time: "",
    event_type: "General"
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post("http://localhost:8000/api/events/", form)
      .then(() => {
        alert("Event Added");
        setForm({ title:"", description:"", date:"", start_time:"", end_time:"", event_type:"General" });
      });
  };

  return (
    <form onSubmit={handleSubmit} className="p-3 bg-dark text-white rounded">
      <h3>Add Event</h3>

      <label>Title</label>
      <input className="form-control mb-2"
        value={form.title}
        onChange={(e)=>setForm({...form,title:e.target.value})}
        required
      />

      <label>Description</label>
      <textarea className="form-control mb-2"
        value={form.description}
        onChange={(e)=>setForm({...form,description:e.target.value})}
      />

      <label>Date</label>
      <input type="date" className="form-control mb-2"
        value={form.date}
        onChange={(e)=>setForm({...form,date:e.target.value})}
        required
      />

      <label>Start Time</label>
      <input type="time" className="form-control mb-2"
        value={form.start_time}
        onChange={(e)=>setForm({...form,start_time:e.target.value})}
      />

      <label>End Time</label>
      <input type="time" className="form-control mb-2"
        value={form.end_time}
        onChange={(e)=>setForm({...form,end_time:e.target.value})}
      />

      <label>Event Type</label>
      <select className="form-control mb-3"
        value={form.event_type}
        onChange={(e)=>setForm({...form,event_type:e.target.value})}
      >
        <option>General</option>
        <option>Holiday</option>
        <option>Workshop</option>
        <option>Meeting</option>
        <option>Exam</option>
        <option>Demo Class</option>
      </select>

      <button className="btn btn-primary">Save Event</button>
    </form>
  );
}
