import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./EventCalendar.css";
import axios from "axios";
import { useState, useEffect } from "react";

export default function EventCalendar() {
  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [eventsForDay, setEventsForDay] = useState([]);

  // Fetch events
  useEffect(() => {
    axios.get("http://localhost:8000/api/events/")
      .then(res => setEvents(res.data))
      .catch(err => console.log(err));
  }, []);

  // Highlight dates that have an event
  const tileClassName = ({ date }) => {
    const hasEvent = events.some(
      (ev) => new Date(ev.date).toDateString() === date.toDateString()
    );
    return hasEvent ? "event-date" : "";
  };

  // When clicking a date → show all events for that day
  const onDateClick = (date) => {
    setSelectedDate(date);

    const filtered = events.filter(
      (ev) => new Date(ev.date).toDateString() === date.toDateString()
    );
    setEventsForDay(filtered);
  };

  return (
    <div className="container mt-3">
      <h3 className="mb-3">Events Calendar</h3>

      <Calendar
        onClickDay={onDateClick}
        tileClassName={tileClassName}
      />

      {/* Show Events for Selected Day */}
      {selectedDate && (
        <div className="event-panel">
          <h5 className="mb-2">
            Events on {selectedDate.toDateString()}
          </h5>

          {eventsForDay.length === 0 && (
            <p>No events for this date.</p>
          )}

          {eventsForDay.map((ev) => (
            <div key={ev.id} className="mb-2">
              <strong>{ev.title}</strong> <br />
              <small>Type: {ev.event_type}</small> <br />
              {ev.start_time && (
                <small>
                  Time: {ev.start_time} — {ev.end_time || "N/A"}
                </small>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
