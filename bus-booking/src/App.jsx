import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

const emptyForm = {
  name: '',
  source: '',
  destination: '',
  date: '',
  seats: 1,
};

function App() {
  const [formData, setFormData] = useState(emptyForm);
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Load bookings from localStorage
  useEffect(() => {
    try {
      const savedBookings = JSON.parse(localStorage.getItem('bookings')) || [];
      setBookings(savedBookings);
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  }, []);

  // Save bookings whenever bookings change
  useEffect(() => {
    localStorage.setItem('bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Total seats
  const totalSeats = useMemo(() => {
    return bookings.reduce(
      (sum, booking) => sum + Number(booking.seats || 0),
      0
    );
  }, [bookings]);

  // Today's date
  const today = new Date().toISOString().split('T')[0];

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === 'seats' ? Number(value) : value,
    }));

    if (message.text) {
      setMessage({ type: '', text: '' });
    }
  };

  // Increase seats
  const increaseSeats = () => {
    setFormData((prev) => ({
      ...prev,
      seats: Math.min(Number(prev.seats) + 1, 10),
    }));
  };

  // Decrease seats
  const decreaseSeats = () => {
    setFormData((prev) => ({
      ...prev,
      seats: Math.max(Number(prev.seats) - 1, 1),
    }));
  };

  // Swap source and destination
  const swapLocations = () => {
    setFormData((prev) => ({
      ...prev,
      source: prev.destination,
      destination: prev.source,
    }));
  };

  // Submit booking
  const handleSubmit = (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const source = formData.source.trim();
    const destination = formData.destination.trim();
    const seats = Number(formData.seats);

    if (!name || !source || !destination || !formData.date) {
      setMessage({
        type: 'error',
        text: 'Please complete all booking fields.',
      });
      return;
    }

    if (source.toLowerCase() === destination.toLowerCase()) {
      setMessage({
        type: 'error',
        text: 'Source and destination cannot be the same.',
      });
      return;
    }

    if (formData.date < today) {
      setMessage({
        type: 'error',
        text: 'Please select today or a future travel date.',
      });
      return;
    }

    if (seats < 1 || seats > 10) {
      setMessage({
        type: 'error',
        text: 'Seats must be between 1 and 10.',
      });
      return;
    }

    const newBooking = {
      id: Date.now(),
      name,
      source,
      destination,
      date: formData.date,
      seats,
    };

    setBookings((prev) => [...prev, newBooking]);

    setFormData(emptyForm);

    setMessage({
      type: 'success',
      text: '🎉 Your bus booking has been confirmed successfully!',
    });
  };

  // Delete booking
  const deleteBooking = (id) => {
    const updatedBookings = bookings.filter(
      (booking) => booking.id !== id
    );

    setBookings(updatedBookings);

    setMessage({
      type: 'success',
      text: 'Booking removed successfully.',
    });
  };

  // Clear all bookings
  const clearBookings = () => {
    if (bookings.length === 0) return;

    const confirmClear = window.confirm(
      'Are you sure you want to delete all bookings?'
    );

    if (confirmClear) {
      setBookings([]);

      setMessage({
        type: 'success',
        text: 'All bookings have been cleared.',
      });
    }
  };

  return (
    <div className="app-container">

      <div className="booking-layout">

        {/* LEFT SIDE */}
        <section className="booking-card">

          <div className="header-block">
            <p className="eyebrow">🚌 SMART TRAVEL</p>

            <h1 className="title">
              Book Your Journey
            </h1>

            <p className="subtitle">
              Fast, secure, and reliable bus booking
            </p>
          </div>

          {/* LIVE PREVIEW */}
          {(formData.name ||
            formData.source ||
            formData.destination) && (
            <div className="live-preview">
              <span>👋 Hello</span>

              <strong>
                {formData.name || 'Passenger'}
              </strong>

              <p>
                {formData.source || 'From'} →{' '}
                {formData.destination || 'To'}
              </p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="booking-form"
          >

            {/* NAME */}
            <div className="form-group">

              <label htmlFor="name">
                Full Name
              </label>

              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-control"
                placeholder="Enter your full name"
                required
              />

            </div>

            {/* SOURCE DESTINATION */}
            <div className="form-row">

              <div className="form-group">

                <label htmlFor="source">
                  From
                </label>

                <input
                  type="text"
                  id="source"
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. Pune"
                  required
                />

              </div>

              <button
                type="button"
                className="swap-btn"
                onClick={swapLocations}
                title="Swap locations"
              >
                ⇄
              </button>

              <div className="form-group">

                <label htmlFor="destination">
                  To
                </label>

                <input
                  type="text"
                  id="destination"
                  name="destination"
                  value={formData.destination}
                  onChange={handleChange}
                  className="form-control"
                  placeholder="e.g. Mumbai"
                  required
                />

              </div>

            </div>

            {/* DATE + SEATS */}
            <div className="form-row">

              <div className="form-group">

                <label htmlFor="date">
                  Journey Date
                </label>

                <input
                  type="date"
                  id="date"
                  name="date"
                  value={formData.date}
                  min={today}
                  onChange={handleChange}
                  className="form-control"
                  required
                />

              </div>

              <div className="form-group">

                <label>
                  Seats
                </label>

                <div className="seat-control">

                  <button
                    type="button"
                    onClick={decreaseSeats}
                    disabled={formData.seats <= 1}
                  >
                    −
                  </button>

                  <span>
                    {formData.seats}
                  </span>

                  <button
                    type="button"
                    onClick={increaseSeats}
                    disabled={formData.seats >= 10}
                  >
                    +
                  </button>

                </div>

              </div>

            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              className="submit-btn"
            >
              🎫 Confirm Booking
            </button>

          </form>

          {/* MESSAGE */}
          {message.text && (
            <div
              className={`status-message ${message.type}`}
            >
              {message.text}
            </div>
          )}

        </section>

        {/* RIGHT SIDE */}
        <aside className="summary-card">

          <div className="summary-header">

            <h2>
              Booking Summary
            </h2>

            {bookings.length > 0 && (
              <button
                className="clear-btn"
                onClick={clearBookings}
              >
                Clear All
              </button>
            )}

          </div>

          {/* STATISTICS */}
          <div className="summary-stats">

            <div className="summary-item">

              <span>
                📋 Total Bookings
              </span>

              <strong>
                {bookings.length}
              </strong>

            </div>

            <div className="summary-item">

              <span>
                💺 Seats Reserved
              </span>

              <strong>
                {totalSeats}
              </strong>

            </div>

          </div>

          {/* RECENT BOOKINGS */}
          <div className="recent-bookings">

            <h3>
              Recent Bookings
            </h3>

            {bookings.length === 0 ? (

              <div className="empty-state">
                <div className="empty-icon">
                  🚌
                </div>

                <p>
                  No bookings yet.
                </p>

                <small>
                  Your next trip will appear here.
                </small>
              </div>

            ) : (

              bookings
                .slice(-3)
                .reverse()
                .map((booking) => (

                  <div
                    key={booking.id}
                    className="booking-item"
                  >

                    <div className="booking-info">

                      <p className="passenger-name">
                        {booking.name}
                      </p>

                      <p>
                        📍 {booking.source} →{' '}
                        {booking.destination}
                      </p>

                      <p>
                        📅 {booking.date}
                      </p>

                      <p>
                        💺 {booking.seats} seat
                        {booking.seats > 1
                          ? 's'
                          : ''}
                      </p>

                    </div>

                    <button
                      className="delete-btn"
                      onClick={() =>
                        deleteBooking(booking.id)
                      }
                      title="Delete booking"
                    >
                      🗑️
                    </button>

                  </div>

                ))

            )}

          </div>

        </aside>

      </div>

    </div>
  );
}

export default App;