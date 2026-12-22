
const rateLimit = require("express-rate-limit");
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: [path.join(__dirname, ".env"), ".env"] });

const app = express();
const PORT = process.env.PORT || 3000;
const publicRoot = path.join(__dirname, "..");

for (const directory of ["css", "js", "Gallery"]) {
  app.use(`/${directory}`, express.static(path.join(publicRoot, directory)));
}
app.get(["/", "/index.html"], (_req, res) => {
  res.sendFile("index.html", { root: publicRoot });
});
for (const image of ["photo.jpg", "photo-optimized.jpg", "profile-portrait.jpg", "zppsu-logo.png"]) {
  app.get(`/${image}`, (_req, res) => res.sendFile(image, { root: publicRoot }));
}

const Contact = mongoose.model(
  "Contact",
  new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  })
);

const contactLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: "Too many messages. Please try again later." }
});

app.post(
  "/api/contact",
  contactLimit,
  express.json({ limit: "32kb" }),
  express.urlencoded({ extended: false, limit: "32kb" }),
  async (req, res) => {
    const { name, email, message } = req.body ?? {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";

    if (!cleanName || !cleanEmail || !cleanMessage) {
      return res.status(400).json({ message: "Please complete all fields." });
    }

    if (
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      cleanMessage.length > 5000 ||
      !/^[^\s@]+@[^\s@]+$/.test(cleanEmail)
    ) {
      return res.status(400).json({
        message: "Check your email and keep your message within the form limits."
      });
    }

    try {
      await Contact.create({
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage
      });

      res.status(201).json({ message: "Your message was saved successfully!" });
    } catch (error) {
      console.error("Contact form error:", error);
      res.status(500).json({ message: "Could not save your message. Please try again." });
    }
  }
);

app.use("/api/contact", (error, _req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The form could not be read." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "The submitted message is too large." });
  }
  next(error);
});

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from your .env file.");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB!");

    app.listen(PORT, () => {
      console.log(`Website running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) startServer();

module.exports = app;
