const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const { fetchUser, requireRole } = require('../middleware/fetchUser');

// CREATE announcement
router.post("/", fetchUser, requireRole("admin"), async (req, res) => {
  try {
    console.log("Request body:", req.body);
    const { title, description, date, postedBy } = req.body;

    if (!title || !description || !date) {
      return res.status(400).json({ error: "Title, description and date are required." });
    }

    const announcement = await Announcement.create({
      title,
      description,
      date,
      postedBy: postedBy || "Admin"
    });

    res.status(201).json({ success: true, announcement });
  } catch (error) {
    console.error("Create Announcement Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET all announcements
router.get("/", fetchUser, async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json({ success: true, announcements });
  } catch (error) {
    console.error("Get Announcements Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// UPDATE announcement
router.put("/:id", fetchUser, requireRole("admin"), async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!announcement) {
      return res.status(404).json({ error: "Announcement not found" });
    }

    res.json({ success: true, announcement });
  } catch (error) {
    console.error("Update Announcement Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// DELETE announcement
router.delete("/:id", fetchUser, requireRole("admin"), async (req, res) => {
  try {
    const deleted = await Announcement.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Announcement not found" });
    }

    res.json({ success: true, message: "Announcement deleted successfully" });
  } catch (error) {
    console.error("Delete Announcement Error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
