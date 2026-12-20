
const User = require("./User");
const Listing = require("./Listing");
const Booking = require("./Booking");
const Review = require("./Review");

// User and Listing
User.hasMany(Listing, {
  foreignKey: "hostId",
  as: "hostedListings",
});

Listing.belongsTo(User, {
  foreignKey: "hostId",
  as: "host",
});

// User and Booking
User.hasMany(Booking, {
  foreignKey: "userId",
  as: "bookings",
});

Booking.belongsTo(User, {
  foreignKey: "userId",
  as: "guest",
});

// Listing and Booking
Listing.hasMany(Booking, {
  foreignKey: "listingId",
  as: "bookings",
});

Booking.belongsTo(Listing, {
  foreignKey: "listingId",
  as: "listing",
});

// User and Review
User.hasMany(Review, {
  foreignKey: "userId",
  as: "reviews",
});

Review.belongsTo(User, {
  foreignKey: "userId",
  as: "reviewer",
});

// Listing and Review
Listing.hasMany(Review, {
  foreignKey: "listingId",
  as: "reviews",
});

Review.belongsTo(Listing, {
  foreignKey: "listingId",
  as: "listing",
});

// Booking and Review
Booking.hasOne(Review, {
  foreignKey: "bookingId",
  as: "review",
});

Review.belongsTo(Booking, {
  foreignKey: "bookingId",
  as: "booking",
});

module.exports = {
  User,
  Listing,
  Booking,
  Review,
};
