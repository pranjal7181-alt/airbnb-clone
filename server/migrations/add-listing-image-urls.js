const { sequelize } = require("../config/database");

const addListingImageUrls = async () => {
  try {
    await sequelize.authenticate();

    await sequelize.query(`
      ALTER TABLE listings
      ADD COLUMN IF NOT EXISTS image_urls JSONB
      NOT NULL DEFAULT '[]'::jsonb;
    `);

    console.log("Listing image gallery column added successfully.");
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

addListingImageUrls();