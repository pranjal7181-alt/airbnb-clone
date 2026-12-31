# Airbnb Clone - Full Stack Travel Listing and Booking Platform

## 1. Project Overview

This project is a full-stack travel listing and booking platform inspired by Airbnb. It allows users to explore available properties, search and filter listings, view property details, check availability, and make bookings.

The platform supports two roles:

- **Guests:** Browse properties, make bookings, view their bookings, and submit reviews for completed stays.
- **Hosts:** Create, view, update, and delete their property listings through a host dashboard.

The application uses a React frontend, Node.js and Express backend, and PostgreSQL database.

## 2. Technology Stack

### Frontend
- React
- Vite
- JavaScript
- HTML5 and CSS3
- Axios
- React Router
- React DatePicker
- Leaflet and OpenStreetMap
- Lucide React

### Backend
- Node.js
- Express.js
- Sequelize ORM
- PostgreSQL
- JSON Web Tokens (JWT)
- bcryptjs
- CORS

### Development Tools
- Visual Studio Code
- Git and GitHub
- pgAdmin
- Postman

## 3. Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Guest and host role-based access.
- Persistent login using browser local storage.

### Property Listings
- Browse available properties.
- Search properties by location or title.
- Filter listings by guest capacity and maximum price.
- View property details and amenities.
- Host-only listing management.

### Booking System
- Select check-in and check-out dates.
- Select number of guests.
- Automatic booking price calculation.
- Date availability validation.
- Prevention of overlapping bookings.
- Booking history for authenticated users.

### Maps
- Property locality displayed using Leaflet.
- OpenStreetMap map tiles.
- Approximate property location markers.

### Reviews
- View listing reviews and average ratings.
- Submit reviews for eligible completed stays.
- One review per booking.

### Host Dashboard
- View host-owned listings.
- Create new property listings.
- Edit existing listings.
- Delete owned listings.

## Screenshots

### Home Page
![Home Page](screenshots/home-page.png)

### Property Details
![Property Details](screenshots/property-details.png)

### Booking Form
![Booking Form](screenshots/booking-form.png)

### Host Dashboard
![Host Dashboard](screenshots/host-dashboard.png)

## 4. Project Structure

```text
airbnb-clone/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## 5. Database Models

The application uses PostgreSQL with Sequelize ORM.

### User
- id
- name
- email
- password
- role
- profileImage

### Listing
- id
- hostId
- title
- description
- location
- pricePerNight
- maxGuests
- bedrooms
- bathrooms
- imageUrl
- imageUrls
- latitude
- longitude

### Booking
- id
- userId
- listingId
- checkIn
- checkOut
- guests
- totalPrice
- status

Booking statuses: pending, confirmed, cancelled, completed.

### Review
- id
- userId
- listingId
- bookingId
- rating
- comment

Ratings range from 1 to 5. Each booking can have one review.

## 6. Getting Started

### Prerequisites

Install the following:

- Node.js and npm
- PostgreSQL
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/pranjal7181-alt/airbnb-clone.git
cd airbnb-clone
```

### Step 2: Set up the database

Create a PostgreSQL database named:

```text
airbnb_clone
```

### Step 3: Configure backend environment

Go to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env` and configure your PostgreSQL credentials and JWT secret.

### Step 4: Start the backend

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### Step 5: Configure the frontend

Open a second terminal at the project root:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env`.

Configure the API URL:

```text
VITE_API_URL=http://localhost:5000
```

### Step 6: Start the frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 7. Environment Variables

### Server

| Variable | Description |
|---|---|
| DB_NAME | PostgreSQL database name |
| DB_USER | PostgreSQL username |
| DB_PASSWORD | PostgreSQL password |
| DB_HOST | Database host |
| DB_PORT | PostgreSQL port |
| JWT_SECRET | Secret used to sign JWT tokens |
| PORT | Backend server port |
| `DATABASE_URL` | Production PostgreSQL connection URL (used in deployment) |

### Client

| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

Never commit actual `.env` files or expose credentials.

## 8. API Documentation

All backend endpoints use the `/api` prefix.

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET | /api/users/me | Authenticated |
| GET | /api/listings | Public |
| GET | /api/listings/:id | Public |
| GET | /api/listings/host/my-listings | Host |
| POST | /api/listings | Host |
| PUT | /api/listings/:id | Host |
| DELETE | /api/listings/:id | Host |
| POST | /api/bookings | Guest |
| GET | /api/bookings/my-bookings | Authenticated |
| GET | /api/reviews/listing/:listingId | Public |
| POST | /api/reviews | Guest |

### Authentication

Protected endpoints require a JWT token in the request header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Booking validation

- Check-out must be after check-in.
- Check-in cannot be in the past.
- Guest count must be valid for the listing.
- Overlapping active bookings are rejected.
- Booking price is calculated by the backend.


## 9. Testing

### Automated Backend Tests

The backend uses Node.js's built-in test runner and Supertest for automated API testing.

The automated test suite covers:

- API health check.
- User registration and login validation.
- Public listing retrieval and invalid listing IDs.
- Authentication and protected routes.
- Booking validation and date format checks.
- Guest capacity and role-based booking restrictions.
- Overlapping and consecutive booking scenarios.
- Public review retrieval.
- Review submission validation.
- Review ownership and completed-booking restrictions.
- Host authorization.
- Duplicate review prevention.
- Temporary test data cleanup.

Run backend tests:

```bash
cd server
npm test
```

**Latest test result:** 34 tests passed.

### Frontend Validation

Frontend linting and production build were successfully verified.

Run frontend checks:

```bash
cd client
npm run lint
npm run build
```

### Manual Testing

The following application scenarios have also been manually tested:

- User registration and login.
- Authentication and role-based access.
- Listing creation, update and deletion.
- Listing search and filtering.
- Booking creation and date conflict validation.
- Guest booking history and My Bookings page.
- Review submission and duplicate review prevention.
- Host dashboard listing management.
- Property map display.

## 10. Maps and Location Information

The application uses Leaflet with OpenStreetMap.

Map markers represent approximate property localities, not exact property addresses.

## 11. Deployment

- **Frontend:** Deployed on Vercel.
- **Backend:** Deployed on Render.
- **Database:** PostgreSQL hosted on Render.
- **Backend API URL:** https://airbnb-clone-api-fxy1.onrender.com
- **Live application URL:** https://airbnb-clone-two-bice.vercel.app/

## 12. Limitations

- Payment gateway integration is not currently included.
- Property images are provided through image URLs.
- Map markers represent approximate localities.
## 13. Repository

GitHub: https://github.com/pranjal7181-alt/airbnb-clone

## 14. Project Information

Project: Airbnb Clone – Full Stack Travel Listing and Booking Platform

Domain: Full Stack Web Development

Technologies: React, Node.js, Express.js, PostgreSQL and Sequelize
