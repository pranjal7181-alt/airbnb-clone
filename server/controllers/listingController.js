
const { Listing } = require("../models");

// Validate UUID format before querying PostgreSQL
const isValidUUID = (id) => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
};

// Get all listings
const getAllListings = async (req, res, next) => {
  try {
    const listings = await Listing.findAll({
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    next(error);
  }
};

// Get listings created by the logged-in host
const getHostListings = async (req, res, next) => {
  try {
    const listings = await Listing.findAll({
      where: { hostId: req.user.id },
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    next(error);
  }
};
   

// Get a single listing by ID
const getListingById = async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID format.",
      });
    }

    const listing = await Listing.findByPk(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    return res.status(200).json({
      success: true,
      listing,
    });
  } catch (error) {
    next(error);
  }
};

// Create a new listing
const createListing = async (req, res, next) => {
  try {
   const {
  title,
  description,
  location,
  pricePerNight,
  maxGuests,
  bedrooms,
  bathrooms,
  imageUrl,
  latitude,
  longitude,
} = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof location !== "string" ||
      !location.trim() ||
      pricePerNight === undefined ||
      maxGuests === undefined ||
      bedrooms === undefined ||
      bathrooms === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required listing fields.",
      });
    }

    const price = Number(pricePerNight);
    const guests = Number(maxGuests);
    const bedroomCount = Number(bedrooms);
    const bathroomCount = Number(bathrooms);

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(guests) ||
      guests < 1 ||
      !Number.isInteger(bedroomCount) ||
      bedroomCount < 0 ||
      !Number.isInteger(bathroomCount) ||
      bathroomCount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid price and property details.",
      });
    }
    // Validate map coordinates when provided
const latitudeValue =
  latitude === undefined || latitude === null
    ? null
    : Number(latitude);

const longitudeValue =
  longitude === undefined || longitude === null
    ? null
    : Number(longitude);

if (
  (latitudeValue !== null &&
    (!Number.isFinite(latitudeValue) ||
      latitudeValue < -90 ||
      latitudeValue > 90)) ||
  (longitudeValue !== null &&
    (!Number.isFinite(longitudeValue) ||
      longitudeValue < -180 ||
      longitudeValue > 180))
) {
  return res.status(400).json({
    success: false,
    message: "Please provide valid latitude and longitude coordinates.",
  });
}

    const listing = await Listing.create({
      hostId: req.user.id,
      title: title.trim(),
      description,
      location: location.trim(),
      pricePerNight: price,
      maxGuests: guests,
      bedrooms: bedroomCount,
      bathrooms: bathroomCount,
      imageUrl,
      latitude: latitudeValue,
longitude: longitudeValue,

    });

    return res.status(201).json({
      success: true,
      message: "Listing created successfully.",
      listing,
    });
  } catch (error) {
    next(error);
  }
};

// Update a listing owned by the logged-in host

const updateListing = async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID format.",
      });
    }

    const listing = await Listing.findByPk(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    // Only the listing owner can update it
    if (listing.hostId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own listings.",
      });
    }

    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid listing data.",
      });
    }

    const allowedFields = [
  "title",
  "description",
  "location",
  "pricePerNight",
  "maxGuests",
  "bedrooms",
  "bathrooms",
  "imageUrl",
  "latitude",
  "longitude",
];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one valid field to update.",
      });
    }

    // Validate text fields
    if (
      updates.title !== undefined &&
      (typeof updates.title !== "string" || !updates.title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Title must be a non-empty string.",
      });
    }

    if (
      updates.location !== undefined &&
      (typeof updates.location !== "string" || !updates.location.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Location must be a non-empty string.",
      });
    }

    if (
      updates.description !== undefined &&
      typeof updates.description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string.",
      });
    }

    if (updates.title !== undefined) {
      updates.title = updates.title.trim();
    }

    if (updates.location !== undefined) {
      updates.location = updates.location.trim();
    }

    // Validate numeric fields
    const numericFields = [
      "pricePerNight",
      "maxGuests",
      "bedrooms",
      "bathrooms",
    ];

    for (const field of numericFields) {
      if (updates[field] !== undefined) {
        updates[field] = Number(updates[field]);

        if (!Number.isFinite(updates[field])) {
          return res.status(400).json({
            success: false,
            message: `Please provide a valid ${field}.`,
          });
        }
      }
    }

    if (
      updates.pricePerNight !== undefined &&
      updates.pricePerNight <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Price per night must be greater than zero.",
      });
    }

    if (
      updates.maxGuests !== undefined &&
      (!Number.isInteger(updates.maxGuests) || updates.maxGuests < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Maximum guests must be a positive integer.",
      });
    }

    for (const field of ["bedrooms", "bathrooms"]) {
      if (
        updates[field] !== undefined &&
        (!Number.isInteger(updates[field]) || updates[field] < 0)
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a non-negative integer.`,
        });
      }
    }

    // Validate image URL
    // Validate map coordinates when provided
for (const field of ["latitude", "longitude"]) {
  if (updates[field] !== undefined && updates[field] !== null) {
    if (typeof updates[field] === "string" && !updates[field].trim()) {
      return res.status(400).json({
        success: false,
        message: `Please provide a valid ${field}.`,
      });
    }

    updates[field] = Number(updates[field]);

    const min = field === "latitude" ? -90 : -180;
    const max = field === "latitude" ? 90 : 180;

    if (
      !Number.isFinite(updates[field]) ||
      updates[field] < min ||
      updates[field] > max
    ) {
      return res.status(400).json({
        success: false,
        message: `Please provide a valid ${field}.`,
      });
    }
  }
}
    if (updates.imageUrl !== undefined) {
      try {
        const imageUrl = new URL(updates.imageUrl);

        if (
          typeof updates.imageUrl !== "string" ||
          !["http:", "https:"].includes(imageUrl.protocol)
        ) {
          throw new Error("Invalid URL");
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid image URL.",
        });
      }
    }

    Object.assign(listing, updates);

    await listing.save();

    return res.status(200).json({
      success: true,
      message: "Listing updated successfully.",
      listing,
    });
  } catch (error) {
    next(error);
  }
};


// Delete a listing owned by the logged-in host
const deleteListing = async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID format.",
      });
    }

    const listing = await Listing.findByPk(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    if (listing.hostId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own listings.",
      });
    }

    await listing.destroy();

    return res.status(200).json({
      success: true,
      message: "Listing deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllListings,
  getHostListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
};
