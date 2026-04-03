require("dotenv").config();
const express = require("express");
const cloudinary = require("cloudinary").v2;
const cors = require("cors");

const app = express();

// Cloudinary configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "dtoa8rdwg",
  api_key: process.env.CLOUDINARY_API_KEY || "983439158952928",
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public")); // Serve static files

// Store image metadata (in production, use a real database)
let imageMetadata = [];

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    cloudinary: {
      cloud_name: cloudinary.config().cloud_name,
      api_key: cloudinary.config().api_key ? "configured" : "missing",
    },
  });
});

// Get all images
app.get("/api/images", (req, res) => {
  res.json(imageMetadata);
});

// Upload image metadata (after Cloudinary upload)
app.post("/api/images", (req, res) => {
  try {
    const { imageData } = req.body;

    if (!imageData || !imageData.publicId || !imageData.uploadedBy) {
      return res.status(400).json({ error: "Missing required image data" });
    }

    // Check if image already exists
    const existingIndex = imageMetadata.findIndex(
      (img) => img.publicId === imageData.publicId
    );

    if (existingIndex === -1) {
      imageMetadata.push({
        ...imageData,
        id: imageData.publicId,
        createdAt: new Date().toISOString(),
      });
    } else {
      imageMetadata[existingIndex] = {
        ...imageData,
        id: imageData.publicId,
        createdAt: imageMetadata[existingIndex].createdAt,
      };
    }

    // Auto-cleanup: remove images older than 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    imageMetadata = imageMetadata.filter((image) => {
      return new Date(image.createdAt) > thirtyDaysAgo;
    });

    res.json({ success: true, image: imageData });
  } catch (error) {
    console.error("Error saving image metadata:", error);
    res.status(500).json({ error: "Failed to save image metadata" });
  }
});

// Secure delete endpoint
app.delete("/api/images/:publicId", async (req, res) => {
  try {
    const { publicId } = req.params;
    const { userId } = req.body;

    if (!publicId || !userId) {
      return res
        .status(400)
        .json({ error: "Public ID and User ID are required" });
    }

    console.log(`Delete request for: ${publicId} by user: ${userId}`);

    // Verify image exists in our metadata
    const imageIndex = imageMetadata.findIndex(
      (img) => img.publicId === publicId
    );
    if (imageIndex === -1) {
      return res.status(404).json({ error: "Image not found" });
    }

    const image = imageMetadata[imageIndex];

    // Check if user is the uploader
    if (image.uploadedBy !== userId) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this image" });
    }

    // Delete from Cloudinary
    const result = await cloudinary.uploader.destroy(publicId);

    if (result.result === "ok") {
      // Remove from metadata
      imageMetadata.splice(imageIndex, 1);

      res.json({
        success: true,
        message: "Image deleted successfully",
        deletedId: publicId,
      });
    } else {
      res.status(400).json({ error: "Failed to delete image from Cloudinary" });
    }
  } catch (error) {
    console.error("Delete error:", error);

    // Handle specific Cloudinary errors
    if (error.message.includes("Resource not found")) {
      return res.status(404).json({ error: "Image not found in Cloudinary" });
    }

    res.status(500).json({ error: "Internal server error: " + error.message });
  }
});

// Get upload signature (optional, for signed uploads)
app.get("/api/sign-upload", (req, res) => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp: timestamp,
        upload_preset: process.env.UPLOAD_PRESET || "image_sharing_app",
      },
      process.env.CLOUDINARY_API_SECRET
    );

    res.json({
      signature,
      timestamp,
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
    });
  } catch (error) {
    console.error("Sign upload error:", error);
    res.status(500).json({ error: "Failed to generate upload signature" });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error("Unhandled error:", error);
  res.status(500).json({ error: "Internal server error" });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📷 Cloudinary Cloud: ${cloudinary.config().cloud_name}`);
  console.log(
    `🔑 API Key: ${cloudinary.config().api_key ? "Configured" : "Missing"}`
  );
  console.log(
    `🔒 API Secret: ${
      cloudinary.config().api_secret ? "Configured" : "Missing"
    }`
  );
  console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
});
