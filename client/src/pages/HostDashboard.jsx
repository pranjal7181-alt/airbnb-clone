
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  MapPin,
  House,
} from "lucide-react";
import { useAuth } from "../context/useAuth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const initialForm = {
  title: "",
  description: "",
  location: "",
  pricePerNight: "",
  maxGuests: 2,
  bedrooms: 1,
  bathrooms: 1,
  imageUrl: "",
  latitude: "",
  longitude: "",
  imageUrls: ["", "", "", ""],
};

function HostDashboard() {
  const { user, token } = useAuth();

  const [listings, setListings] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadListings = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/listings/host/my-listings`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!cancelled) {
          setListings(response.data.listings || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Unable to load your listings."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

   if (token && user?.role === "host") {
  loadListings();
}

    return () => {
      cancelled = true;
    };
  }, [token, user?.role]);

  const fetchListings = async () => {
    try {
      const response = await axios.get(
        `${API_URL}/api/listings/host/my-listings`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setListings(response.data.listings || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your listings."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openCreateForm = () => {
    setForm({ ...initialForm });
    setEditingId(null);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (listing) => {
    setForm({
      title: listing.title || "",
      description: listing.description || "",
      location: listing.location || "",
      pricePerNight: listing.pricePerNight || "",
      maxGuests: listing.maxGuests || 1,
      bedrooms: listing.bedrooms || 1,
      bathrooms: listing.bathrooms || 1,
      imageUrl: listing.imageUrl || "",
      latitude: listing.latitude ?? "",
      longitude: listing.longitude ?? "",
      imageUrls: Array.from(
  { length: 4 },
  (_, index) => listing.imageUrls?.[index] || ""
),
    });

    setEditingId(listing.id);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const galleryUrls = form.imageUrls
  .map((url) => url.trim())
  .filter(Boolean);

const payload = {
  ...form,
  imageUrl: galleryUrls[0] || form.imageUrl,
  imageUrls: galleryUrls,
  pricePerNight: Number(form.pricePerNight),
  maxGuests: Number(form.maxGuests),
  bedrooms: Number(form.bedrooms),
  bathrooms: Number(form.bathrooms),
  latitude: form.latitude === "" ? null : Number(form.latitude),
  longitude: form.longitude === "" ? null : Number(form.longitude),
};

      if (editingId) {
        await axios.put(
          `${API_URL}/api/listings/${editingId}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setMessage("Listing updated successfully.");
      } else {
        await axios.post(
          `${API_URL}/api/listings`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setMessage("Listing created successfully.");
      }

      setShowForm(false);
      setForm({ ...initialForm });
      setEditingId(null);

      await fetchListings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save the listing."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (listingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this listing?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await axios.delete(
        `${API_URL}/api/listings/${listingId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMessage("Listing deleted successfully.");
      await fetchListings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete the listing."
      );
    }
  };

  if (!user || user.role !== "host") {
    return (
      <main className="host-dashboard">
        <h1>Host Dashboard</h1>
        <p>You need a host account to access this page.</p>
      </main>
    );
  }

  return (
    <main className="host-dashboard">
      <div className="host-dashboard-header">
        <div>
          <p className="host-dashboard-eyebrow">HOST MANAGEMENT</p>
          <h1>My Listings</h1>
          <p>Manage your properties and keep your listings updated.</p>
        </div>

        <button
          className="host-add-button"
          type="button"
          onClick={openCreateForm}
        >
          <Plus size={18} />
          Add Property
        </button>
      </div>

      {message && <p className="host-success-message">{message}</p>}
      {error && <p className="host-error-message">{error}</p>}

      {showForm && (
        <section className="host-form-section">
          <div className="host-form-header">
            <h2>{editingId ? "Edit Property" : "Add New Property"}</h2>

            <button
              type="button"
              className="host-close-button"
              onClick={() => setShowForm(false)}
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="host-listing-form">
            <label>
              Property Title
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                maxLength={150}
                placeholder="Enter property title"
              />
            </label>

            <label>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your property"
              />
            </label>

            <label>
              Location
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                required
                placeholder="e.g. Calangute, Goa, India"
              />
            </label>

            <div className="host-form-grid">
              <label>
                Price per Night (₹)
                <input
                  type="number"
                  name="pricePerNight"
                  value={form.pricePerNight}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </label>

              <label>
                Maximum Guests
                <input
                  type="number"
                  name="maxGuests"
                  value={form.maxGuests}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </label>

              <label>
                Bedrooms
                <input
                  type="number"
                  name="bedrooms"
                  value={form.bedrooms}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </label>

              <label>
                Bathrooms
                <input
                  type="number"
                  name="bathrooms"
                  value={form.bathrooms}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </label>
            </div>

            <label>
              Property Image URL
              <div className="host-image-fields">
  <h3>Property Photos</h3>
  <p>Add up to four photos of your property. The first photo will be the main image.</p>

  {form.imageUrls.map((url, index) => (
    <label key={index}>
      {`Photo ${index + 1}${index === 0 ? " (Main Photo)" : ""}`}
      <input
        type="url"
        value={url}
        onChange={(event) => {
          const updatedUrls = [...form.imageUrls];
          updatedUrls[index] = event.target.value;

          setForm((previous) => ({
            ...previous,
            imageUrls: updatedUrls,
          }));
        }}
        placeholder="https://example.com/property-photo.jpg"
      />
    </label>
  ))}
</div>
            </label>

            <h3>Map Coordinates (Optional)</h3>

            <div className="host-form-grid">
              <label>
                Latitude
                <input
                  type="number"
                  step="any"
                  name="latitude"
                  value={form.latitude}
                  onChange={handleChange}
                  placeholder="e.g. 15.5439"
                />
              </label>

              <label>
                Longitude
                <input
                  type="number"
                  step="any"
                  name="longitude"
                  value={form.longitude}
                  onChange={handleChange}
                  placeholder="e.g. 73.7553"
                />
              </label>
            </div>

            <p className="host-form-note">
              Add approximate locality coordinates. Do not enter a
              private residential address.
            </p>

            <div className="host-form-actions">
              <button
                type="button"
                className="host-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="host-save-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Listing"
                    : "Create Listing"}
              </button>
            </div>
          </form>
        </section>
      )}

      {loading ? (
        <p className="host-loading">Loading your properties...</p>
      ) : listings.length === 0 ? (
        <div className="host-empty-state">
          <House size={42} />
          <h2>No properties listed yet</h2>
          <p>Add your first property to get started.</p>

          <button
            className="host-add-button"
            type="button"
            onClick={openCreateForm}
          >
            <Plus size={18} />
            Add Your First Property
          </button>
        </div>
      ) : (
        <div className="host-listings-grid">
          {listings.map((listing) => (
            <article className="host-listing-card" key={listing.id}>
              {listing.imageUrl ? (
                <img
                  src={listing.imageUrl}
                  alt={listing.title}
                  className="host-listing-image"
                />
              ) : (
                <div className="host-listing-placeholder">
                  <House size={38} />
                </div>
              )}

              <div className="host-listing-content">
                <h2>{listing.title}</h2>

                <p className="host-listing-location">
                  <MapPin size={15} />
                  {listing.location}
                </p>

                <p className="host-listing-price">
                  ₹{Number(listing.pricePerNight).toLocaleString("en-IN")}
                  <span> / night</span>
                </p>

                <p className="host-listing-capacity">
                  Maximum {listing.maxGuests} guests
                </p>

                <div className="host-listing-actions">
                  <button
                    className="host-edit-button"
                    type="button"
                    onClick={() => openEditForm(listing)}
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    className="host-delete-button"
                    type="button"
                    onClick={() => handleDelete(listing.id)}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default HostDashboard;
