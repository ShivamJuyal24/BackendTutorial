import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadOnCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) return null;

    // 🔑 Fix 1: Normalize Windows backslashes
    const normalizedPath = localFilePath.replace(/\\/g, "/");

    // 🔑 Fix 2: Wrap path in quotes to handle spaces in filenames
    const response = await cloudinary.uploader.upload(normalizedPath, {
      resource_type: "auto",
    });

    console.log("✅ Uploaded to Cloudinary:", response.url);

    // cleanup after upload
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    return response;
  } catch (error) {
    console.error("❌ Cloudinary upload failed:", error.message);

    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    return null;
  }
};

export { uploadOnCloudinary };
