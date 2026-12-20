
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    role: {
      type: DataTypes.ENUM("guest", "host"),
      allowNull: false,
      defaultValue: "guest",
    },

    profileImage: {
      type: DataTypes.STRING,
      allowNull: true,
      field: "profile_image",
    },
  },
  {
    tableName: "users",
    timestamps: true,
  }
);

module.exports = User;
