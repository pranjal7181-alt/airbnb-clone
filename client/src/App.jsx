
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import AuthModal from "./components/AuthModal";
import { useAuth } from "./context/useAuth";
import ListingDetails from "./pages/ListingDetails";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  Users,
  BedDouble,
  Bath,
  Heart,
  House,
  Menu,
  X,
  AlertCircle,
} from "lucide-react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function ListingCard({ listing }) {
  const navigate = useNavigate();
  const [imageFailed, setImageFailed] = useState(false);
  const [saved, setSaved] = useState(false);

  const price = Number(listing.pricePerNight).toLocaleString("en-IN");

  return (
    <article className="listing-card">
      <div className="listing-image">
        {listing.imageUrl && !imageFailed ? (
          <img
            src={listing.imageUrl}
            alt={listing.title}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="image-placeholder">
            <House size={42} strokeWidth={1.3} />
            <span>Stay somewhere special</span>
          </div>
        )}

        <button
          className={`save-button ${saved ? "saved" : ""}`}
          type="button"
          aria-label={saved ? "Remove from saved" : "Save listing"}
          onClick={() => setSaved(!saved)}
        >
          <Heart size={21} fill={saved ? "currentColor" : "none"} />
        </button>

        <span className="image-tag">Guest favourite</span>
      </div>

      <div className="listing-info">
        <div className="listing-heading">
          <h3>{listing.title}</h3>
          <span className="listing-location">
            <MapPin size={14} />
            {listing.location}
          </span>
        </div>

        <div className="listing-details">
          <span><Users size={15} /> {listing.maxGuests} guests</span>
          <span><BedDouble size={15} /> {listing.bedrooms} bedrooms</span>
          <span><Bath size={15} /> {listing.bathrooms} baths</span>
        </div>

        {listing.description && (
          <p className="listing-description">{listing.description}</p>
        )}

        <div className="listing-price">
          <strong>₹{price}</strong>
          <span> / night</span>
        </div>

        <button
          className="view-details-button"
          type="button"
          onClick={() => navigate(`/listing/${listing.id}`)}
        >
          View details
        </button>
      </div>
    </article>
  );
}

function App() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [location, setLocation] = useState("");
  const [guests, setGuests] = useState("any");
  const [maxPrice, setMaxPrice] = useState("");

  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API_URL}/api/listings`);

        if (response.data.success) {
          setListings(response.data.listings || []);
        } else {
          setError("We couldn't load the listings. Please try again.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to connect to the server. Make sure the backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  const filteredListings = useMemo(() => {
    return listings.filter((listing) => {
      const searchText = location.trim().toLowerCase();

      const matchesLocation =
        !searchText ||
        listing.location?.toLowerCase().includes(searchText) ||
        listing.title?.toLowerCase().includes(searchText);

      const matchesGuests =
        guests === "any" || Number(listing.maxGuests) >= Number(guests);

      const matchesPrice =
        maxPrice === "" ||
        Number(listing.pricePerNight) <= Number(maxPrice);

      return matchesLocation && matchesGuests && matchesPrice;
    });
  }, [listings, location, guests, maxPrice]);

  const clearFilters = () => {
    setLocation("");
    setGuests("any");
    setMaxPrice("");
  };

 if (pathname.startsWith("/listing/")) {
  const listingId = pathname.split("/")[2];

  return (
    <>
      <ListingDetails
        listingId={listingId}
        onLoginRequest={() => setAuthModalOpen(true)}
      />

      {authModalOpen && (
        <AuthModal onClose={() => setAuthModalOpen(false)} />
      )}
    </>
  );
}
  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="/" aria-label="StayFinder home">
          <span className="brand-icon"><House size={24} /></span>
          <span>stayfinder</span>
        </a>

        <div className="nav-center">
          <span className="nav-active">Explore stays</span>
          <span>Find your next getaway</span>
        </div>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="host-label">Hi, {user.name}</span>
              <button
                className="menu-button"
                type="button"
                onClick={logout}
              >
                Log out
              </button>
            </>
          ) : (
            <button
              className="menu-button"
              type="button"
              onClick={() => setAuthModalOpen(true)}
            >
              <Menu size={19} />
              <span>Log in</span>
            </button>
          )}
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <span className="eyebrow">YOUR NEXT ADVENTURE STARTS HERE</span>
            <h1>
              Find a place that<br />
              feels like <span>your own.</span>
            </h1>
            <p>
              Discover comfortable stays and memorable places for your next trip.
            </p>
          </div>

          <div className="search-panel">
            <label className="search-field location-field">
              <span>Where</span>
              <div className="field-input">
                <MapPin size={18} />
                <input
                  type="text"
                  placeholder="Search destinations"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                />
              </div>
            </label>

            <div className="search-divider" />

            <label className="search-field">
              <span>Guests</span>
              <div className="field-input">
                <Users size={18} />
                <select
                  value={guests}
                  onChange={(event) => setGuests(event.target.value)}
                >
                  <option value="any">Any guests</option>
                  <option value="1">1+ guests</option>
                  <option value="2">2+ guests</option>
                  <option value="4">4+ guests</option>
                  <option value="6">6+ guests</option>
                </select>
              </div>
            </label>

            <div className="search-divider" />

            <label className="search-field">
              <span>Maximum price</span>
              <div className="field-input">
                <span className="rupee-symbol">₹</span>
                <input
                  type="number"
                  min="1"
                  placeholder="Any price"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                />
              </div>
            </label>

            <button
              className="search-button"
              type="button"
              onClick={() => setFiltersOpen(false)}
            >
              <Search size={19} />
              <span>Search</span>
            </button>
          </div>
        </section>

        <section className="results-section">
          <div className="results-header">
            <div>
              <span className="section-eyebrow">EXPLORE PLACES</span>
              <h2>Discover stays</h2>
              <p>
                {loading
                  ? "Finding places for you..."
                  : `${filteredListings.length} ${
                      filteredListings.length === 1 ? "stay" : "stays"
                    } available`}
              </p>
            </div>

            <button
              className={`filter-button ${filtersOpen ? "filter-active" : ""}`}
              type="button"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              {filtersOpen ? <X size={17} /> : <SlidersHorizontal size={17} />}
              Filters
            </button>
          </div>

          {filtersOpen && (
            <div className="filter-panel">
              <div>
                <strong>Destination</strong>
                <p>Search by property name or location.</p>
              </div>
              <div>
                <strong>Guests</strong>
                <p>Choose the minimum guest capacity.</p>
              </div>
              <div>
                <strong>Budget</strong>
                <p>Set your maximum price per night above.</p>
              </div>
              <button type="button" onClick={clearFilters}>
                Clear all filters
              </button>
            </div>
          )}

          {loading && (
            <div className="status-message">
              <div className="loader" />
              <h3>Finding your perfect stay</h3>
              <p>Loading available properties...</p>
            </div>
          )}

          {!loading && error && (
            <div className="status-message error-message">
              <AlertCircle size={34} />
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && filteredListings.length === 0 && (
            <div className="status-message">
              <Search size={34} />
              <h3>No stays found</h3>
              <p>Try changing your search or clearing the filters.</p>
              <button type="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}

          {!loading && !error && filteredListings.length > 0 && (
            <div className="listing-grid">
              {filteredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </section>
      </main>

      {authModalOpen && (
        <AuthModal onClose={() => setAuthModalOpen(false)} />
      )}

      <footer className="footer">
        <a className="brand footer-brand" href="/">
          <span className="brand-icon"><House size={20} /></span>
          <span>stayfinder</span>
        </a>
        <p>Find your place. Make memories.</p>
        <span>© 2026 StayFinder</span>
      </footer>
    </div>
  );
}

export default App;
