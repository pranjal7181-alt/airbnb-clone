
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from "react-leaflet";
import { useAuth } from "../context/useAuth";
import {
  ArrowLeft,
  MapPin,
  Users,
  BedDouble,
  Bath,
  House,
  Star,
  AlertCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function ListingDetails({ listingId, onLoginRequest }) {
  const id = listingId;
  const navigate = useNavigate();
  const { user, token } = useAuth();

  // Listing state
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
const [failedPhotos, setFailedPhotos] = useState([]);

  // Booking form state
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guests, setGuests] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
    // Reviews state
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  // Calculate booking duration and total price
  const totalNights =
    checkIn && checkOut
      ? Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
      : 0;

  const totalPrice =
    totalNights * Number(listing?.pricePerNight || 0);

    const galleryImages = [
  ...new Set(
    (listing?.imageUrls || [])
      .filter((url) => typeof url === "string" && url.trim())
      .concat(listing?.imageUrl ? [listing.imageUrl] : [])
  ),
].slice(0, 4);
  // Handle booking submission
  const handleBooking = async () => {
    setBookingError("");
    setBookingSuccess("");

    if (!user || !token) {
      setBookingError("Please log in before booking this property.");
      return;
    }

    if (!checkIn || !checkOut) {
      setBookingError("Please select both check-in and check-out dates.");
      return;
    }

    if (checkOut <= checkIn) {
      setBookingError("Check-out date must be after check-in date.");
      return;
    }

    if (guests < 1 || guests > Number(listing.maxGuests)) {
      setBookingError("Please select a valid number of guests.");
      return;
    }

    setBookingLoading(true);

    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");

      return `${year}-${month}-${day}`;
    };

    try {
      await axios.post(
        `${API_URL}/api/bookings`,
        {
          listingId: id,
          checkIn: formatDate(checkIn),
          checkOut: formatDate(checkOut),
          guests: Number(guests),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBookingSuccess("Your booking has been created successfully!");
      setCheckIn(null);
      setCheckOut(null);
      setGuests(1);
    } catch (err) {
      setBookingError(
        err.response?.data?.message || "Unable to complete your booking."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  // Fetch listing details
  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API_URL}/api/listings/${id}`
        );

        if (response.data.success) {
          setListing(response.data.listing);
        } else {
          setError("Unable to find this property.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load property details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id]);

    // Fetch reviews for this listing
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError("");

        const response = await axios.get(
          `${API_URL}/api/reviews/listing/${id}`
        );

        if (response.data.success) {
          setReviews(response.data.reviews);
          setAverageRating(response.data.averageRating);
          setReviewCount(response.data.count);
        }
      } catch (err) {
        setReviewsError(
          err.response?.data?.message || "Unable to load reviews."
        );
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id]);

  // Loading state
  if (loading) {
    return (
      <main className="details-status">
        <div className="loader" />
        <h2>Loading property details...</h2>
      </main>
    );
  }

  // Error state
  if (error || !listing) {
    return (
      <main className="details-status">
        <AlertCircle size={36} />
        <h2>Property not available</h2>
        <p>{error || "This property could not be found."}</p>
        <button type="button" onClick={() => navigate("/")}>
          Back to stays
        </button>
      </main>
    );
  }

  return (
    <main className="details-page">
      <button
        className="back-button"
        type="button"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={18} />
        Back to stays
      </button>

      <div className="details-heading">
        <span className="section-eyebrow">STAYFINDER PROPERTY</span>
        <h1>{listing.title}</h1>
        <p>
          <MapPin size={17} />
          {listing.location}
        </p>
      </div>

      <div className="property-gallery">
  {galleryImages.length > 0 ? (
    galleryImages.map((photo, index) => (
      <button
        type="button"
        className={`gallery-photo gallery-photo-${index + 1}`}
        key={`${photo}-${index}`}
        onClick={() => setSelectedPhoto(photo)}
        aria-label={`View property photo ${index + 1}`}
      >
        {failedPhotos.includes(photo) ? (
          <div className="image-placeholder">
            <House size={32} />
            <span>Photo unavailable</span>
          </div>
        ) : (
          <img
            src={photo}
            alt={`${listing.title} - Photo ${index + 1}`}
            onError={() =>
              setFailedPhotos((previous) => [...previous, photo])
            }
          />
        )}
      </button>
    ))
  ) : (
    <div className="image-placeholder">
      <House size={54} />
      <span>Stay somewhere special</span>
    </div>
  )}
</div>

{selectedPhoto && (
  <div
    className="gallery-lightbox"
    onClick={() => setSelectedPhoto(null)}
    role="presentation"
  >
    <button
      type="button"
      className="gallery-lightbox-close"
      onClick={() => setSelectedPhoto(null)}
      aria-label="Close photo"
    >
      ×
    </button>

    <img
      src={selectedPhoto}
      alt={listing.title}
      onClick={(event) => event.stopPropagation()}
    />
  </div>
)}

      <section className="details-content">
        <div className="details-main">
          <h2>About this stay</h2>
          <p>{listing.description || "No description available."}</p>

          <div className="details-amenities">
            <span>
              <Users size={18} /> {listing.maxGuests} guests
            </span>
            <span>
              <BedDouble size={18} /> {listing.bedrooms} bedrooms
            </span>
            <span>
              <Bath size={18} /> {listing.bathrooms} bathrooms
            </span>
          </div>
                    {/* Property Map */}
          <section className="property-map-section">
            <h2>Where you'll stay</h2>

            {listing.latitude !== null &&
            listing.latitude !== undefined &&
            listing.longitude !== null &&
            listing.longitude !== undefined ? (
              <MapContainer
                center={[
                  Number(listing.latitude),
                  Number(listing.longitude),
                ]}
                zoom={13}
                scrollWheelZoom={false}
                className="property-map"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />


                <CircleMarker
                  center={[
                    Number(listing.latitude),
                    Number(listing.longitude),
                  ]}
                  radius={10}
                >
                  <Popup>{listing.title}</Popup>
                </CircleMarker>
              </MapContainer>
            ) : (
              <p className="map-unavailable">
                Map location has not been added for this property yet.
              </p>
            )}
          </section>
          <p className="map-location-note">
  Map marker shows the approximate locality, not the exact property address.
</p>
                    {/* Reviews and Ratings */}
          <section className="reviews-section">
            <h2>Guest Reviews</h2>

            {reviewsLoading ? (
              <p>Loading reviews...</p>
            ) : reviewsError ? (
              <p className="booking-error">{reviewsError}</p>
            ) : (
              <>
                <div className="reviews-summary">
                  <Star size={22} fill="currentColor" />
                  <strong>{averageRating.toFixed(1)}</strong>
                  <span>
                    ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>

                {reviews.length === 0 ? (
                  <p className="reviews-empty">
                    No reviews yet. Be the first guest to share your experience!
                  </p>
                ) : (
                  <div className="reviews-list">
                    {reviews.map((review) => (
                      <article className="review-item" key={review.id}>
                        <div className="review-header">
                          <strong>
                            {review.reviewer?.name || "Guest"}
                          </strong>

                          <span className="review-rating">
                            <Star size={15} fill="currentColor" />
                            {review.rating}/5
                          </span>
                        </div>

                        <p>
                          {review.comment || "No written comment provided."}
                        </p>

                        <small>
                          {new Date(review.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )}
                        </small>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        </div>

        <aside className="booking-card">
          <h2>
            ₹{Number(listing.pricePerNight).toLocaleString("en-IN")}
            <span> / night</span>
          </h2>

          <div className="booking-form">
            <label>Check-in</label>
            <DatePicker
              selected={checkIn}
              onChange={(date) => {
                setCheckIn(date);

                if (checkOut && date >= checkOut) {
                  setCheckOut(null);
                }

                setBookingError("");
                setBookingSuccess("");
              }}
              selectsStart
              startDate={checkIn}
              endDate={checkOut}
              minDate={new Date()}
              placeholderText="Select check-in"
              dateFormat="dd/MM/yyyy"
              className="booking-input"
            />

            <label>Check-out</label>
            <DatePicker
              selected={checkOut}
              onChange={(date) => {
                setCheckOut(date);
                setBookingError("");
                setBookingSuccess("");
              }}
              selectsEnd
              startDate={checkIn}
              endDate={checkOut}
              minDate={
                checkIn
                  ? new Date(
                      checkIn.getFullYear(),
                      checkIn.getMonth(),
                      checkIn.getDate() + 1
                    )
                  : new Date()
              }
              placeholderText="Select check-out"
              dateFormat="dd/MM/yyyy"
              className="booking-input"
            />

            <label>Guests</label>
            <select
              className="booking-input"
              value={guests}
              onChange={(event) => setGuests(Number(event.target.value))}
            >
              {Array.from(
                { length: Number(listing.maxGuests) },
                (_, index) => index + 1
              ).map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>

            {totalNights > 0 && (
              <div className="booking-price-breakdown">
                <div>
                  <span>
                    ₹{Number(listing.pricePerNight).toLocaleString("en-IN")} ×{" "}
                    {totalNights} nights
                  </span>
                  <strong>
                    ₹{totalPrice.toLocaleString("en-IN")}
                  </strong>
                </div>

                <div className="booking-total">
                  <span>Total price</span>
                  <strong>
                    ₹{totalPrice.toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
            )}

            <button
              type="button"
              className="book-now-button"
              onClick={user ? handleBooking : onLoginRequest}
              disabled={bookingLoading}
            >
              {bookingLoading
                ? "Processing..."
                : user
                  ? "Book Now"
                  : "Log in to book"}
            </button>

            {bookingError && (
              <p className="booking-error">{bookingError}</p>
            )}

            {bookingSuccess && (
              <p className="booking-success">{bookingSuccess}</p>
            )}
          </div>
        </aside>
      </section>
    </main>
  );
}

export default ListingDetails;
 