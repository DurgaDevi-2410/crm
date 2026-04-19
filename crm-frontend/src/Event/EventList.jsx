import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function EventList() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:8000/api/events/")
      .then(res => setEvents(res.data));
  }, []);

  return (
    <div className="container mt-3">
      <div className="d-flex justify-content-between mb-3">
        <h3>Events List</h3>
        <Link className="btn btn-primary" to="/addevent">+ Add Event</Link>
      </div>

      <table className="table table-dark table-striped">
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Type</th>
          </tr>
        </thead>

        <tbody>
          {events.map((ev) => (
            <tr key={ev.id}>
              <td>{ev.date}</td>
              <td>{ev.title}</td>
              <td>{ev.event_type}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
