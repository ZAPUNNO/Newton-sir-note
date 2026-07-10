import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase payload limit for handling high-resolution image uploads as Base64
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

const isVercel = process.env.VERCEL === "1";
const DATA_DIR = isVercel ? "/tmp/data" : path.join(process.cwd(), "data");
const UPLOADS_DIR = isVercel ? "/tmp/uploads" : path.join(process.cwd(), "uploads");
const DB_FILE = path.join(DATA_DIR, "db.json");

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Initial/default database structure
const DEFAULT_DB = {
  folders: [
    {
      id: "physics",
      name: "Physics",
      createdAt: new Date("2026-06-15T10:00:00Z").toISOString(),
      coverImage: "/src/assets/images/regenerated_image_1783695486104.jpg"
    },
    {
      id: "higher-math",
      name: "Higher Math",
      createdAt: new Date("2026-06-20T12:00:00Z").toISOString(),
      coverImage: "/src/assets/images/regenerated_image_1783695487747.jpg"
    },
    {
      id: "general-math",
      name: "General Math",
      createdAt: new Date("2026-06-25T15:30:00Z").toISOString(),
      coverImage: "/src/assets/images/regenerated_image_1783695489227.jpg"
    }
  ],
  pictures: [
    {
      id: "pic-1",
      name: "Quantum Mechanics Lecture 1",
      fileName: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
      folderId: "physics",
      fileSize: "1.4 MB",
      resolution: "1920 x 1080",
      createdAt: new Date("2026-06-15T10:15:00Z").toISOString(),
      downloads: 48,
      isFavorite: true
    },
    {
      id: "pic-2",
      name: "Classical Mechanics Formula Sheet",
      fileName: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=1200&q=80",
      folderId: "physics",
      fileSize: "920 KB",
      resolution: "1200 x 800",
      createdAt: new Date("2026-06-16T08:20:00Z").toISOString(),
      downloads: 32,
      isFavorite: false
    },
    {
      id: "pic-3",
      name: "Calculus Limits & Derivatives Guide",
      fileName: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80",
      folderId: "higher-math",
      fileSize: "2.1 MB",
      resolution: "2400 x 1600",
      createdAt: new Date("2026-06-17T11:45:00Z").toISOString(),
      downloads: 29,
      isFavorite: false
    },
    {
      id: "pic-4",
      name: "Linear Algebra Vector Spaces",
      fileName: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80",
      folderId: "higher-math",
      fileSize: "1.8 MB",
      resolution: "1920 x 1280",
      createdAt: new Date("2026-06-20T12:05:00Z").toISOString(),
      downloads: 74,
      isFavorite: true
    },
    {
      id: "pic-5",
      name: "Geometry Theorems Cheat Sheet",
      fileName: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&w=1200&q=80",
      folderId: "general-math",
      fileSize: "1.2 MB",
      resolution: "1600 x 1200",
      createdAt: new Date("2026-06-21T21:40:00Z").toISOString(),
      downloads: 89,
      isFavorite: false
    },
    {
      id: "pic-6",
      name: "Algebra Fundamentals Practice Sheet",
      fileName: "https://images.unsplash.com/photo-1453733190148-c44698c265a8?auto=format&fit=crop&w=1200&q=80",
      folderId: "general-math",
      fileSize: "850 KB",
      resolution: "1024 x 768",
      createdAt: new Date("2026-06-22T09:10:00Z").toISOString(),
      downloads: 14,
      isFavorite: false
    }
  ],
  downloadsHistory: [
    { id: "dl-1", pictureId: "pic-1", pictureName: "Quantum Mechanics Lecture 1", timestamp: new Date("2026-07-02T18:30:00Z").toISOString() },
    { id: "dl-2", pictureId: "pic-4", pictureName: "Linear Algebra Vector Spaces", timestamp: new Date("2026-07-02T19:45:00Z").toISOString() }
  ]
};

// Initialize database file
if (!fs.existsSync(DB_FILE)) {
  const originalDbPath = path.join(process.cwd(), "data", "db.json");
  if (isVercel && fs.existsSync(originalDbPath)) {
    try {
      const originalContent = fs.readFileSync(originalDbPath, "utf-8");
      fs.writeFileSync(DB_FILE, originalContent, "utf-8");
    } catch (e) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
    }
  } else {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
  }
} else {
  try {
    const existing = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
    const hasOldFolders = existing.folders && existing.folders.some((f: any) => f.id === "nature" || f.id === "abstract");
    if (hasOldFolders) {
      console.log("Detected old folder structure, migrating/resetting DB file.");
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
    }
  } catch (err) {
    console.error("Error parsing or validating DB file, resetting:", err);
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
  }
}

// Read database helper
function readDB() {
  try {
    const content = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading DB file, resetting:", err);
    return DEFAULT_DB;
  }
}

// Write database helper
function writeDB(data: typeof DEFAULT_DB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing to DB file:", err);
  }
}

// API Routes

// Get all data (pictures, folders, history, analytics)
app.get("/api/data", (req, res) => {
  const db = readDB();
  res.json(db);
});

// Admin Authentication
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  const configPassword = process.env.ADMIN_PASSWORD || "Zap171209";

  if (username === "admin" && password === configPassword) {
    res.json({
      success: true,
      token: "admin-jwt-token-stub-2026",
      user: { username: "admin", role: "administrator" }
    });
  } else {
    res.status(401).json({
      success: false,
      message: "Invalid admin credentials."
    });
  }
});

// Create Folder
app.post("/api/folders", (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Folder name is required" });
  }

  const db = readDB();
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
  const newFolder = {
    id,
    name,
    createdAt: new Date().toISOString(),
    coverImage: undefined
  };

  db.folders.push(newFolder);
  writeDB(db);
  res.status(201).json(newFolder);
});

// Rename Folder
app.put("/api/folders/:id", (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ error: "Folder name is required" });
  }

  const db = readDB();
  const folder = db.folders.find(f => f.id === id);

  if (!folder) {
    return res.status(404).json({ error: "Folder not found" });
  }

  folder.name = name;
  writeDB(db);
  res.json(folder);
});

// Delete Folder
app.delete("/api/folders/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();

  // Find index of folder
  const folderIndex = db.folders.findIndex(f => f.id === id);
  if (folderIndex === -1) {
    return res.status(404).json({ error: "Folder not found" });
  }

  // Remove folder
  db.folders.splice(folderIndex, 1);

  // Filter out or delete photos in this folder
  // Option: We can move them to root (folderId = "") or delete them.
  // The requirement says: "Delete folders" (and implicitly clean or move). Let's delete pictures in that folder or move them to root.
  // Standard is deleting pictures in that folder to keep it clean.
  const picturesToDelete = db.pictures.filter(p => p.folderId === id);
  picturesToDelete.forEach(pic => {
    if (pic.fileName.startsWith("/uploads/")) {
      const fileNameOnly = pic.fileName.replace("/uploads/", "");
      const filePath = path.join(UPLOADS_DIR, fileNameOnly);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) { console.error(e); }
      }
    }
  });

  db.pictures = db.pictures.filter(p => p.folderId !== id);

  writeDB(db);
  res.json({ success: true, message: "Folder and its pictures deleted successfully" });
});

// Upload Picture (Base64)
app.post("/api/pictures", (req, res) => {
  const { name, folderId, base64, fileSize, resolution } = req.body;

  if (!name || !base64) {
    return res.status(400).json({ error: "Name and image data are required" });
  }

  try {
    // Parse Base64 data URI
    const matches = base64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: "Invalid base64 format" });
    }

    const fileType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, "base64");

    // Determine extension
    let extension = "jpg";
    if (fileType.includes("png")) extension = "png";
    else if (fileType.includes("gif")) extension = "gif";
    else if (fileType.includes("webp")) extension = "webp";

    const uniqueId = "pic-" + Date.now();
    const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    const fileName = `${safeName}_${Date.now()}.${extension}`;
    const filePath = path.join(UPLOADS_DIR, fileName);

    // Save file locally
    fs.writeFileSync(filePath, buffer);

    const db = readDB();
    const serverFileName = `/uploads/${fileName}`;

    const newPicture = {
      id: uniqueId,
      name,
      fileName: serverFileName,
      folderId: folderId || "",
      fileSize: fileSize || `${(buffer.length / (1024 * 1024)).toFixed(2)} MB`,
      resolution: resolution || "1920 x 1080",
      createdAt: new Date().toISOString(),
      downloads: 0,
      isFavorite: false
    };

    db.pictures.push(newPicture);

    // If the folder has no cover image yet, set this as the cover image
    if (folderId) {
      const folder = db.folders.find(f => f.id === folderId);
      if (folder && !folder.coverImage) {
        folder.coverImage = serverFileName;
      }
    }

    writeDB(db);
    res.status(201).json(newPicture);
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Failed to upload and save image" });
  }
});

// Rename or Move Picture
app.put("/api/pictures/:id", (req, res) => {
  const { id } = req.params;
  const { name, folderId } = req.body;

  const db = readDB();
  const picture = db.pictures.find(p => p.id === id);

  if (!picture) {
    return res.status(404).json({ error: "Picture not found" });
  }

  if (name !== undefined) {
    picture.name = name;
  }
  if (folderId !== undefined) {
    picture.folderId = folderId;
  }

  writeDB(db);
  res.json(picture);
});

// Delete Picture
app.delete("/api/pictures/:id", (req, res) => {
  const { id } = req.params;
  const db = readDB();

  const pictureIndex = db.pictures.findIndex(p => p.id === id);
  if (pictureIndex === -1) {
    return res.status(404).json({ error: "Picture not found" });
  }

  const pic = db.pictures[pictureIndex];

  // If local file, delete it
  if (pic.fileName.startsWith("/uploads/")) {
    const fileNameOnly = pic.fileName.replace("/uploads/", "");
    const filePath = path.join(UPLOADS_DIR, fileNameOnly);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error("Error deleting physical file:", err);
      }
    }
  }

  // Remove from list
  db.pictures.splice(pictureIndex, 1);

  // If any folder had this as cover image, clear it or assign another
  db.folders.forEach(f => {
    if (f.coverImage === pic.fileName) {
      const anotherPic = db.pictures.find(p => p.folderId === f.id);
      f.coverImage = anotherPic ? anotherPic.fileName : undefined;
    }
  });

  writeDB(db);
  res.json({ success: true, message: "Picture deleted successfully" });
});

// Favorite Toggle
app.post("/api/pictures/:id/toggle-favorite", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const picture = db.pictures.find(p => p.id === id);

  if (!picture) {
    return res.status(404).json({ error: "Picture not found" });
  }

  picture.isFavorite = !picture.isFavorite;
  writeDB(db);
  res.json(picture);
});

// Track Download
app.post("/api/pictures/:id/download", (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const picture = db.pictures.find(p => p.id === id);

  if (!picture) {
    return res.status(404).json({ error: "Picture not found" });
  }

  picture.downloads += 1;

  // Add to downloads history log
  const newDownloadEvent = {
    id: "dl-" + Date.now(),
    pictureId: picture.id,
    pictureName: picture.name,
    timestamp: new Date().toISOString()
  };

  db.downloadsHistory.unshift(newDownloadEvent);
  // Keep only the last 100 entries to prevent file bloating
  if (db.downloadsHistory.length > 100) {
    db.downloadsHistory = db.downloadsHistory.slice(0, 100);
  }

  writeDB(db);
  res.json({ success: true, downloads: picture.downloads });
});

// Serve static uploads
app.use("/uploads", express.static(UPLOADS_DIR));

// Serve src/assets statically for production and Vercel environments to keep cover images working
app.use("/src/assets", express.static(path.join(process.cwd(), "src/assets")));

// Vite Integration Middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

if (!isVercel) {
  startServer();
}

export default app;
