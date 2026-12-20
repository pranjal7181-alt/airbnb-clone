
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Booking = sequelize.define(
  "Booking",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "user_id",
    },

    listingId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "listing_id",
    },

    checkIn: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "check_in",
    },

    checkOut: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "check_out",
    },

    guests: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },

    totalPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "total_price",
      validate: {
        min: 0.01,
      },
    },

    status: {
      type: DataTypes.ENUM(
        "pending",
        "confirmed",
        "cancelled",
        "completed"
      ),
      allowNull: false,
      defaultValue: "pending",
    },
  },
  {
    tableName: "bookings",
    timestamps: true,
  }
);

module.exports = Booking;
