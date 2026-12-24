
const { Op } = require("sequelize");
const { Review, Booking } = require("../models");

// Validate UUID format
const isValidUUID = (id) => {
  return (
    typeof id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
  );
};

// Create a review for a completed booking
const createReview = async (req, res, next) => {
  try {
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid review details.",
      });
    }

    const { bookingId, rating, comment } = req.body;

    if (!isValidUUID(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID format.",
      });
    }

    const reviewRating = Number(rating);

    if (
      !Number.isInteger(reviewRating) ||
      reviewRating < 1 ||
      reviewRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5.",
      });
    }

    if (
      comment !== undefined &&
      comment !== null &&
      typeof comment !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Comment must be a string.",
      });
    }

    if (typeof comment === "string" && comment.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 2000 characters.",
      });
    }

    const booking = await Booking.findByPk(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found.",
      });
    }

    if (booking.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only review your own bookings.",
      });
    }

    if (booking.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Only completed bookings can be reviewed.",
      });
    }

    const existingReview = await Review.findOne({
      where: { bookingId },
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message: "This booking has already been reviewed.",
      });
    }

    const review = await Review.create({
      userId: req.user.id,
      listingId: booking.listingId,
      bookingId,
      rating: reviewRating,
      comment: comment?.trim() || null,
    });

    return res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      review,
    });
  } catch (error) {
    // Handle duplicate booking review constraint
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "This booking has already been reviewed.",
      });
    }

    next(error);
  }
};

// Get reviews for a listing
const getListingReviews = async (req, res, next) => {
  try {
    const { listingId } = req.params;

    if (!isValidUUID(listingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID format.",
      });
    }

    const reviews = await Review.findAll({
      where: { listingId },
      include: [
        {
          association: "reviewer",
          attributes: ["id", "name"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    const averageRating =
      reviews.length === 0
        ? 0
        : Number(
            (
              reviews.reduce((sum, review) => sum + review.rating, 0) /
              reviews.length
            ).toFixed(1)
          );

    return res.status(200).json({
      success: true,
      count: reviews.length,
      averageRating,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getListingReviews,
};
