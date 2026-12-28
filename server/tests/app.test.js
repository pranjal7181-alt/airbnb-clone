
const { test } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const app = require("../app");
const { Booking, Review, User } = require("../models");

const TEST_LISTING_ID = "33d01217-59b4-4784-aff5-4e4d648835a0";
const TEST_GUEST_ID = "1eda1a3c-4681-4778-9874-5005ab5b369a";
const TEST_HOST_ID = "2f74df19-81bf-4697-918c-9fbb450f1803";
const INVALID_UUID = "00000000-0000-4000-8000-000000000000";

const getGuestToken = async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "testguest@example.com",
      password: "TestGuest@123",
    });

  assert.equal(response.status, 200);
  assert.ok(response.body.token);
  return response.body.token;
};

const getHostToken = async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "testhost@example.com",
      password: "TestHost@123",
    });

  assert.equal(response.status, 200);
  assert.ok(response.body.token);
  return response.body.token;
};

const createTemporaryBooking = async (userId, status = "completed") => {
  return Booking.create({
    userId,
    listingId: TEST_LISTING_ID,
    checkIn: "2027-02-10",
    checkOut: "2027-02-12",
    guests: 2,
    totalPrice: 5600,
    status,
  });
};

const cleanupBooking = async (bookingId) => {
  if (!bookingId) return;

  await Review.destroy({ where: { bookingId } });
  await Booking.destroy({ where: { id: bookingId } });
};

// API health test
test("GET / should return API health status", async () => {
  const response = await request(app).get("/");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, "Airbnb Clone API is running!");
});

// Authentication tests
test("POST /api/auth/register should reject missing fields", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/register should reject short passwords", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "shortpassword@example.com",
      password: "123",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/login should reject missing fields", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({});

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/auth/login should reject invalid credentials", async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "nonexistent-user@example.com",
      password: "WrongPassword123",
    });

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

// Listing tests
test("GET /api/listings should return public listings", async () => {
  const response = await request(app).get("/api/listings");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(Array.isArray(response.body.listings));
});

test("GET /api/listings/:id should reject an invalid UUID", async () => {
  const response = await request(app).get("/api/listings/invalid-id");

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.equal(response.body.message, "Invalid listing ID format.");
});

test("GET /api/listings/:id should return 404 for a missing listing", async () => {
  const response = await request(app).get(
    `/api/listings/${INVALID_UUID}`
  );

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

test("POST /api/listings should reject unauthenticated users", async () => {
  const response = await request(app)
    .post("/api/listings")
    .send({});

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

// Booking authentication tests
test("POST /api/bookings should reject unauthenticated users", async () => {
  const response = await request(app)
    .post("/api/bookings")
    .send({});

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test("GET /api/bookings/my-bookings should reject unauthenticated users", async () => {
  const response = await request(app)
    .get("/api/bookings/my-bookings");

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test("POST /api/bookings should reject invalid listing IDs with invalid token", async () => {
  const response = await request(app)
    .post("/api/bookings")
    .set("Authorization", "Bearer invalid-token")
    .send({
      listingId: "invalid-id",
      checkIn: "2027-01-10",
      checkOut: "2027-01-12",
      guests: 2,
    });

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

// Booking validation tests
test("POST /api/bookings should reject an invalid listing ID", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      listingId: "invalid-id",
      checkIn: "2027-01-10",
      checkOut: "2027-01-12",
      guests: 2,
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid listing ID format.");
});

test("POST /api/bookings should reject invalid date formats", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      listingId: INVALID_UUID,
      checkIn: "10-01-2027",
      checkOut: "12-01-2027",
      guests: 2,
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("POST /api/bookings should reject checkout before check-in", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      listingId: INVALID_UUID,
      checkIn: "2027-01-12",
      checkOut: "2027-01-10",
      guests: 2,
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Check-out date must be after check-in date."
  );
});

test("POST /api/bookings should reject zero guests", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      listingId: INVALID_UUID,
      checkIn: "2027-01-10",
      checkOut: "2027-01-12",
      guests: 0,
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Guests must be a positive integer."
  );
});

test("POST /api/bookings should reject past check-in dates", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      listingId: INVALID_UUID,
      checkIn: "2020-01-10",
      checkOut: "2020-01-12",
      guests: 2,
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Check-in date cannot be in the past."
  );
});

test("POST /api/bookings should reject guests exceeding listing capacity", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      listingId: TEST_LISTING_ID,
      checkIn: "2027-01-10",
      checkOut: "2027-01-12",
      guests: 5,
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "This listing allows a maximum of 4 guests."
  );
});

// Host authorization test
test("POST /api/bookings should prevent hosts from booking their own listings", async () => {
  const token = await getHostToken();

  const response = await request(app)
    .post("/api/bookings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      listingId: TEST_LISTING_ID,
      checkIn: "2027-01-10",
      checkOut: "2027-01-12",
      guests: 2,
    });

  assert.equal(response.status, 403);
  assert.equal(
    response.body.message,
    "You do not have permission to perform this action."
  );
});

// Booking availability and conflict test
test("POST /api/bookings should reject overlapping bookings and allow consecutive bookings", async () => {
  const token = await getGuestToken();
  const createdBookingIds = [];

  try {
    const firstBooking = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        listingId: TEST_LISTING_ID,
        checkIn: "2027-01-15",
        checkOut: "2027-01-17",
        guests: 2,
      });

    if (firstBooking.body.booking?.id) {
      createdBookingIds.push(firstBooking.body.booking.id);
    }

    assert.equal(firstBooking.status, 201);
    assert.equal(firstBooking.body.success, true);

    const overlappingBooking = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        listingId: TEST_LISTING_ID,
        checkIn: "2027-01-16",
        checkOut: "2027-01-18",
        guests: 2,
      });

    assert.equal(overlappingBooking.status, 409);
    assert.equal(
      overlappingBooking.body.message,
      "This listing is not available for the selected dates."
    );

    const consecutiveBooking = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        listingId: TEST_LISTING_ID,
        checkIn: "2027-01-17",
        checkOut: "2027-01-19",
        guests: 2,
      });

    if (consecutiveBooking.body.booking?.id) {
      createdBookingIds.push(consecutiveBooking.body.booking.id);
    }

    assert.equal(consecutiveBooking.status, 201);
    assert.equal(consecutiveBooking.body.success, true);
  } finally {
    for (const bookingId of createdBookingIds) {
      await Booking.destroy({ where: { id: bookingId } });
    }
  }
});

// Review retrieval tests
test("GET /api/reviews/listing/:listingId should return public reviews", async () => {
  const response = await request(app)
    .get(`/api/reviews/listing/${TEST_LISTING_ID}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.count, 1);
  assert.equal(response.body.averageRating, 5);
  assert.equal(response.body.reviews[0].rating, 5);
  assert.equal(response.body.reviews[0].reviewer.name, "Test Guest");
});

test("GET /api/reviews/listing/:listingId should reject an invalid listing ID", async () => {
  const response = await request(app)
    .get("/api/reviews/listing/invalid-id");

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid listing ID format.");
});

// Review submission validation tests
test("POST /api/reviews should reject unauthenticated users", async () => {
  const response = await request(app)
    .post("/api/reviews")
    .send({});

  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test("POST /api/reviews should reject invalid booking IDs", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/reviews")
    .set("Authorization", `Bearer ${token}`)
    .send({
      bookingId: "invalid-id",
      rating: 5,
      comment: "Nice stay",
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Invalid booking ID format.");
});

test("POST /api/reviews should reject ratings outside 1 to 5", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/reviews")
    .set("Authorization", `Bearer ${token}`)
    .send({
      bookingId: INVALID_UUID,
      rating: 6,
      comment: "Nice stay",
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Rating must be an integer between 1 and 5."
  );
});

test("POST /api/reviews should reject non-integer ratings", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/reviews")
    .set("Authorization", `Bearer ${token}`)
    .send({
      bookingId: INVALID_UUID,
      rating: 4.5,
      comment: "Nice stay",
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Rating must be an integer between 1 and 5."
  );
});

test("POST /api/reviews should reject non-string comments", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/reviews")
    .set("Authorization", `Bearer ${token}`)
    .send({
      bookingId: INVALID_UUID,
      rating: 5,
      comment: 123,
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.message, "Comment must be a string.");
});

test("POST /api/reviews should reject comments longer than 2000 characters", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/reviews")
    .set("Authorization", `Bearer ${token}`)
    .send({
      bookingId: INVALID_UUID,
      rating: 5,
      comment: "a".repeat(2001),
    });

  assert.equal(response.status, 400);
  assert.equal(
    response.body.message,
    "Comment cannot exceed 2000 characters."
  );
});

test("POST /api/reviews should return 404 for a missing booking", async () => {
  const token = await getGuestToken();

  const response = await request(app)
    .post("/api/reviews")
    .set("Authorization", `Bearer ${token}`)
    .send({
      bookingId: INVALID_UUID,
      rating: 5,
      comment: "Nice stay",
    });

  assert.equal(response.status, 404);
  assert.equal(response.body.message, "Booking not found.");
});

test("POST /api/reviews should reject reviews for pending bookings", async () => {
  const token = await getGuestToken();
  let booking;

  try {
    booking = await createTemporaryBooking(TEST_GUEST_ID, "pending");

    const response = await request(app)
      .post("/api/reviews")
      .set("Authorization", `Bearer ${token}`)
      .send({
        bookingId: booking.id,
        rating: 5,
        comment: "Nice stay",
      });

    assert.equal(response.status, 400);
    assert.equal(
      response.body.message,
      "Only completed bookings can be reviewed."
    );
  } finally {
    await cleanupBooking(booking?.id);
  }
});

test("POST /api/reviews should reject reviews for another user's booking", async () => {
  const token = await getGuestToken();
  let booking;

  try {
    booking = await createTemporaryBooking(TEST_HOST_ID, "completed");

    const response = await request(app)
      .post("/api/reviews")
      .set("Authorization", `Bearer ${token}`)
      .send({
        bookingId: booking.id,
        rating: 5,
        comment: "Nice stay",
      });

    assert.equal(response.status, 403);
    assert.equal(
      response.body.message,
      "You can only review your own bookings."
    );
  } finally {
    await cleanupBooking(booking?.id);
  }
});

test("POST /api/reviews should prevent hosts from submitting reviews", async () => {
  const token = await getHostToken();

  const response = await request(app)
    .post("/api/reviews")
    .set("Authorization", `Bearer ${token}`)
    .send({
      bookingId: INVALID_UUID,
      rating: 5,
      comment: "Nice stay",
    });

  assert.equal(response.status, 403);
  assert.equal(
    response.body.message,
    "You do not have permission to perform this action."
  );
});

test("POST /api/reviews should create a review for a completed booking", async () => {
  const token = await getGuestToken();
  let booking;

  try {
    booking = await createTemporaryBooking(TEST_GUEST_ID, "completed");

    const response = await request(app)
      .post("/api/reviews")
      .set("Authorization", `Bearer ${token}`)
      .send({
        bookingId: booking.id,
        rating: 4,
        comment: "  Very comfortable stay.  ",
      });

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.body.message, "Review submitted successfully.");
    assert.equal(response.body.review.rating, 4);
    assert.equal(
      response.body.review.comment,
      "Very comfortable stay."
    );
    assert.equal(response.body.review.bookingId, booking.id);
  } finally {
    await cleanupBooking(booking?.id);
  }
});

test("POST /api/reviews should reject duplicate reviews for the same booking", async () => {
  const token = await getGuestToken();
  let booking;

  try {
    booking = await createTemporaryBooking(TEST_GUEST_ID, "completed");

    const firstResponse = await request(app)
      .post("/api/reviews")
      .set("Authorization", `Bearer ${token}`)
      .send({
        bookingId: booking.id,
        rating: 5,
        comment: "Excellent stay",
      });

    assert.equal(firstResponse.status, 201);

    const secondResponse = await request(app)
      .post("/api/reviews")
      .set("Authorization", `Bearer ${token}`)
      .send({
        bookingId: booking.id,
        rating: 4,
        comment: "Trying again",
      });

    assert.equal(secondResponse.status, 409);
    assert.equal(
      secondResponse.body.message,
      "This booking has already been reviewed."
    );
  } finally {
    await cleanupBooking(booking?.id);
  }
});
