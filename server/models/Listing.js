
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const Listing = sequelize.define(
  "Listing",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    hostId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "host_id",
    },

    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    pricePerNight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: "price_per_night",
      validate: {
        min: 0.01,
      },
    },

    maxGuests: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: "max_guests",
      validate: {
        min: 1,
      },
    },

    bedrooms: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
      },
    },

    bathrooms: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 0,
      },
    },

    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "image_url",
    },
    imageUrls: {
  type: DataTypes.JSONB,
  allowNull: false,
  defaultValue: [],
  field: "image_urls",
},
    latitude: {
  type: DataTypes.DECIMAL(10, 7),
  allowNull: true,
},

longitude: {
  type: DataTypes.DECIMAL(10, 7),
  allowNull: true,
},
  },
  {
    tableName: "listings",
    timestamps: true,
  }
);

module.exports = Listing;
