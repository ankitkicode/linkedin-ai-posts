require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cron = require("node-cron");
const postRoutes = require("./routes/postRoutes");
const Post = require("./models/Post");
const { postToLinkedIn } = require("./utils/linkedin");
const cors = require("cors");

const app = express();

// Middlewares
app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));

// ✅ Health Check
app.get("/", (req, res) => {
  res.send("✅ Server is running fine!");
});

// Routes
app.use("/api/posts", postRoutes);

// DB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// 🔄 Cron job - daily at 9 AM (currently commented for testing)
cron.schedule("0 9 * * *", async () => {
  console.log("⏰ Running daily LinkedIn posting job...");
  try {
    const posts = await Post.find({ status: "pending" });

    for (const post of posts) {
      try {
        await postToLinkedIn(post.content);
        post.status = "posted";
        await post.save();
        console.log("✅ Posted:", post._id);
      } catch (err) {
        console.error("❌ Failed to post:", post._id, err.message);
      }
    }
  } catch (err) {
    console.error("❌ Cron job error:", err.message);
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
