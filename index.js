import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";

dotenv.config();

const app = express();
app.use(cors());

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Health check
app.get("/", (req, res) => {
  res.send("Backend is running");
});


// HERO API
app.get("/api/hero", async (req, res) => {
  try {
    const result = await cloudinary.search
      .expression("folder:travel-portfolio/hero")
      .sort_by("created_at", "desc")
      .max_results(50)
      .execute();

    const images = result.resources.map(img => ({
      secure_url: img.secure_url,
      public_id: img.public_id,
    }));

    res.json({ images });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// JOURNEYS API
app.get("/api/journeys", async (req, res) => {
  try {
    const result = await cloudinary.search
      .expression("resource_type:image")
      .sort_by("created_at", "asc")
      .max_results(500)
      .execute();

    const journeysMap = {};

    result.resources.forEach((img) => {
      if (!img.asset_folder?.startsWith("travel-portfolio/")) return;

      const parts = img.asset_folder.split("/");
      const raw = parts[1];
      const folder = raw.toLowerCase();

      if (folder === "hero") return;

      if (!journeysMap[folder]) {
        journeysMap[folder] = {
          slug: folder,
          name: raw.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
          image: img.secure_url,
        };
      }
    });

    res.json({ journeys: Object.values(journeysMap) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// GALLERY API
app.get("/api/gallery", async (req, res) => {
  try {
    const result = await cloudinary.search
      .expression("resource_type:image")
      .sort_by("created_at", "asc")
      .max_results(500)
      .execute();

    const images = result.resources
      .filter(img => img.asset_folder?.startsWith("travel-portfolio/"))
      .filter(img => !img.asset_folder.endsWith("/hero"))
      .map((img, index) => {
        const raw = img.asset_folder.split("/")[1];
        const place = raw.toLowerCase();

        return {
          id: index + 1,
          url: img.secure_url,
          location: place,
          title: raw.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
          description: `Sacred moments from ${raw.replace(/-/g, " ")}`,
          category: "temples"
        };
      });

    res.json({ images });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// DESTINATIONS API  ✅ FIXED
app.get("/api/destinations", async (req, res) => {
  try {
    const result = await cloudinary.search
      .expression("resource_type:image")
      .max_results(500)
      .execute();

    const places = {};

    result.resources.forEach((img) => {
      if (!img.asset_folder?.startsWith("travel-portfolio/")) return;

      const raw = img.asset_folder.split("/")[1];
      const folder = raw.toLowerCase().replace(/\s+/g, "-");

      if (folder === "hero") return;

      if (!places[folder]) {
        places[folder] = {
          slug: folder,
          name: raw.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
          image: img.secure_url,
          photos: 1
        };
      } else {
        places[folder].photos += 1;
      }
    });

    res.json({ destinations: Object.values(places) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Start server
export default app;
