
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  MapPin,
  Users,
  BedDouble,
  Bath,
  House,
  AlertCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function ListingDetails({ listingId }) {
  const id = listingId;
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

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

  if (loading) {
    return (
      <main className="details-status">
        <div className="loader" />
        <h2>Loading property details...</h2>
      </main>
    );
  }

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

      <div className="details-image">
        {listing.imageUrl && !imageFailed ? (
          <img
            src={listing.imageUrl}
            alt={listing.title}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="image-placeholder">
            <House size={54} />
            <span>Stay somewhere special</span>
          </div>
        )}
      </div>

      <section className="details-content">
        <div className="details-main">
          <h2>About this stay</h2>
          <p>{listing.description || "No description available."}</p>

          <div className="details-amenities">
            <span><Users size={18} /> {listing.maxGuests} guests</span>
            <span><BedDouble size={18} /> {listing.bedrooms} bedrooms</span>
            <span><Bath size={18} /> {listing.bathrooms} bathrooms</span>
          </div>
        </div>

        <aside className="booking-card">
          <h2>
            ₹{Number(listing.pricePerNight).toLocaleString("en-IN")}
            <span> / night</span>
          </h2>
          <p>Booking functionality coming next.</p>
        </aside>
      </section>
    </main>
  );
}

export default ListingDetails;
