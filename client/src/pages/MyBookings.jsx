
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/useAuth";
import {
  ArrowLeft,
  CalendarDays,
  Users,
  House,
  AlertCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function MyBookings() {
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      if (!token) {
        setError("Please log in to view your bookings.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `${API_URL}/api/bookings/my-bookings`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data.success) {
          setBookings(response.data.bookings || []);
        } else {
          setError("Unable to load your bookings.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load bookings. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [token]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  if (!user) {
    return (
      <main className="my-bookings-page">
        <button
          className="back-button"
          type="button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Back to stays
        </button>

        <div className="bookings-empty">
          <House size={42} />
          <h2>Please log in</h2>
          <p>Log in to view your bookings.</p>
          <button type="button" onClick={() => navigate("/")}>
            Go to homepage
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="my-bookings-page">
      <button
        className="back-button"
        type="button"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={18} />
        Back to stays
      </button>

      <div className="bookings-heading">
        <span className="section-eyebrow">YOUR STAYFINDER ACCOUNT</span>
        <h1>My Bookings</h1>
        <p>
          Welcome, {user.name}. Here are your upcoming and past stays.
        </p>
      </div>

      {loading ? (
        <p className="loading-message">Loading your bookings...</p>
      ) : error ? (
        <div className="error-message">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="bookings-empty">
          <CalendarDays size={42} />
          <h2>No bookings yet</h2>
          <p>
            Your confirmed stays will appear here after you book a property.
          </p>
          <button type="button" onClick={() => navigate("/")}>
            Explore stays
          </button>
        </div>
      ) : (
        <section className="bookings-list">
          <p className="bookings-count">
            {bookings.length}{" "}
            {bookings.length === 1 ? "booking" : "bookings"}
          </p>

          {bookings.map((booking) => {
            const listing = booking.listing;

            return (
              <article className="booking-item" key={booking.id}>
                <div className="booking-item-image">
                  {listing?.imageUrl ? (
                    <img
                      src={listing.imageUrl}
                      alt={listing.title || "Property"}
                    />
                  ) : (
                    <House size={42} />
                  )}
                </div>

                <div className="booking-item-content">
                  <div className="booking-item-heading">
                    <div>
                      <h2>{listing?.title || "Property booking"}</h2>
                      <p>
                        {listing?.location || "Location unavailable"}
                      </p>
                    </div>

                    <span
                      className={`booking-status ${
                        booking.status?.toLowerCase() || "pending"
                      }`}
                    >
                      {booking.status || "Pending"}
                    </span>
                  </div>

                  <div className="booking-item-details">
                    <span>
                      <CalendarDays size={16} />
                      {formatDate(booking.checkIn)} -{" "}
                      {formatDate(booking.checkOut)}
                    </span>

                    <span>
                      <Users size={16} />
                      {booking.guests} guests
                    </span>
                  </div>

                  <div className="booking-item-footer">
                    <strong>
                     {"\u20B9"}{formatPrice(booking.totalPrice)}
                    </strong>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/listing/${booking.listingId}`)
                      }
                    >
                      View property
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}

export default MyBookings;
