
const { Op } = require("sequelize");
const { sequelize } = require("../config/database");
const { Booking, Listing } = require("../models");

// Validate UUID format
const isValidUUID = (id) => {
  return (
    typeof id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
  );
};

// Validate YYYY-MM-DD dates
const isValidDate = (date) => {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
};

// Create a booking
const createBooking = async (req, res, next) => {
  try {
    // Validate request body
    if (
      !req.body ||
      typeof req.body !== "object" ||
      Array.isArray(req.body)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid booking details.",
      });
    }

    const { listingId, checkIn, checkOut, guests } = req.body;

    // Validate listing ID
    if (!isValidUUID(listingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID format.",
      });
    }

    // Validate dates
    if (!isValidDate(checkIn) || !isValidDate(checkOut)) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide valid check-in and check-out dates in YYYY-MM-DD format.",
      });
    }

    if (checkOut <= checkIn) {
      return res.status(400).json({
        success: false,
        message: "Check-out date must be after check-in date.",
      });
    }

    const today = new Date().toISOString().slice(0, 10);

    if (checkIn < today) {
      return res.status(400).json({
        success: false,
        message: "Check-in date cannot be in the past.",
      });
    }

    // Validate guest count
    const guestCount = Number(guests);

    if (!Number.isInteger(guestCount) || guestCount < 1) {
      return res.status(400).json({
        success: false,
        message: "Guests must be a positive integer.",
      });
    }

    // Use a managed transaction.
    // Sequelize commits automatically on success
    // and rolls back automatically on failure.
    const result = await sequelize.transaction(async (transaction) => {
      // Lock listing row to prevent concurrent booking conflicts
      const listing = await Listing.findByPk(listingId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!listing) {
        return {
          status: 404,
          message: "Listing not found.",
        };
      }

      // Prevent hosts from booking their own listings
      if (listing.hostId === req.user.id) {
        return {
          status: 403,
          message: "Hosts cannot book their own listings.",
        };
      }

      // Validate maximum guest capacity
      if (guestCount > listing.maxGuests) {
        return {
          status: 400,
          message: `This listing allows a maximum of ${listing.maxGuests} guests.`,
        };
      }

      // Check for overlapping active bookings
      const overlappingBooking = await Booking.findOne({
        where: {
          listingId,
          status: {
            [Op.not]: "cancelled",
          },
          checkIn: {
            [Op.lt]: checkOut,
          },
          checkOut: {
            [Op.gt]: checkIn,
          },
        },
        transaction,
      });

      if (overlappingBooking) {
        return {
          status: 409,
          message:
            "This listing is not available for the selected dates.",
        };
      }

      // Calculate booking price using the number of nights
      const startDate = new Date(`${checkIn}T00:00:00.000Z`);
      const endDate = new Date(`${checkOut}T00:00:00.000Z`);

      const nights =
        (endDate - startDate) / (1000 * 60 * 60 * 24);

      const totalPrice =
        Number(listing.pricePerNight) * nights;

      // Create booking
      const booking = await Booking.create(
        {
          userId: req.user.id,
          listingId,
          checkIn,
          checkOut,
          guests: guestCount,
          totalPrice,
          status: "pending",
        },
        { transaction }
      );

      return {
        status: 201,
        message: "Booking created successfully.",
        booking,
      };
    });

    return res.status(result.status).json({
      success: result.status === 201,
      message: result.message,
      ...(result.booking && { booking: result.booking }),
    });
  } catch (error) {
    next(error);
  }
};

// Get bookings belonging to the logged-in user
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.findAll({
      where: {
        userId: req.user.id,
      },
      include: [
        {
          model: Listing,
          as: "listing",
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
};
