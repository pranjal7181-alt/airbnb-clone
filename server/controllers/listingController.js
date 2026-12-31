const { Listing } = require("../models");
const { validate: isValidUUID } = require("uuid");

const validateImageUrls = (imageUrls) => {
  if (imageUrls === undefined) return true;

  if (!Array.isArray(imageUrls) || imageUrls.length > 4) {
    return false;
  }

  return imageUrls.every((url) => {
    if (typeof url !== "string" || !url.trim()) return false;

    try {
      const parsed = new URL(url);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  });
};

const getImageUrls = (imageUrl, imageUrls) => {
  const urls = Array.isArray(imageUrls)
    ? imageUrls.map((url) => url.trim()).filter(Boolean)
    : [];

  if (imageUrl && !urls.includes(imageUrl.trim())) {
    urls.unshift(imageUrl.trim());
  }

  return [...new Set(urls)].slice(0, 4);
};

// Get all listings
const getAllListings = async (req, res) => {
  try {
    const listings = await Listing.findAll({
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("GET ALL LISTINGS ERROR:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch listings.",
    });
  }
};

// Get listings belonging to logged-in host
const getHostListings = async (req, res) => {
  try {
    const listings = await Listing.findAll({
      where: { hostId: req.user.id },
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch your listings.",
    });
  }
};

// Get single listing
const getListingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidUUID(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID format.",
      });
    }

    const listing = await Listing.findByPk(id);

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
    console.error("GET LISTING BY ID ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch listing.",
    });
  }
};

// Create listing
const createListing = async (req, res) => {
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
      imageUrls,
      latitude,
      longitude,
    } = req.body;

    if (!validateImageUrls(imageUrls)) {
      return res.status(400).json({
        success: false,
        message: "Provide up to four valid HTTP or HTTPS image URLs.",
      });
    }

    const gallery = getImageUrls(imageUrl, imageUrls);

    const listing = await Listing.create({
      hostId: req.user.id,
      title,
      description,
      location,
      pricePerNight,
      maxGuests,
      bedrooms,
      bathrooms,
      imageUrl: gallery[0] || imageUrl || null,
      imageUrls: gallery,
      latitude,
      longitude,
    });

    res.status(201).json({
      success: true,
      message: "Listing created successfully.",
      listing,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to create listing.",
    });
  }
};

// Update listing
const updateListing = async (req, res) => {
  try {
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
        message: "You are not allowed to update this listing.",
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
      "imageUrls",
      "latitude",
      "longitude",
    ];

    if (
      req.body.imageUrls !== undefined &&
      !validateImageUrls(req.body.imageUrls)
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide up to four valid HTTP or HTTPS image URLs.",
      });
    }

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        listing[field] = req.body[field];
      }
    });

    if (
      req.body.imageUrls !== undefined ||
      req.body.imageUrl !== undefined
    ) {
      const gallery = getImageUrls(
        listing.imageUrl,
        req.body.imageUrls !== undefined
          ? req.body.imageUrls
          : listing.imageUrls
      );

      listing.imageUrls = gallery;
      listing.imageUrl = gallery[0] || null;
    }

    await listing.save();

    res.status(200).json({
      success: true,
      message: "Listing updated successfully.",
      listing,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update listing.",
    });
  }
};

// Delete listing
const deleteListing = async (req, res) => {
  try {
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
        message: "You are not allowed to delete this listing.",
      });
    }

    await listing.destroy();

    res.status(200).json({
      success: true,
      message: "Listing deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete listing.",
    });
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