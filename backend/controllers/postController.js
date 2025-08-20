// backend/controllers/postController.js
const Post = require("../models/Post");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { postToLinkedIn } = require("../utils/linkedin");

const googleAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = googleAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // recommended version

const geminiConfig = {
  temperature: 0.9,
  topP: 1,
  topK: 1,
  maxOutputTokens: 4096,
};

// Generate LinkedIn Post
async function generatePost(req, res) {
  try {
    const prompt =
      req.body.prompt ||
      "Write a professional LinkedIn post about AI in marketing.";

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: geminiConfig,
    });

    // Gemini response parsing
    const content =
      result.response?.candidates?.[0]?.content?.parts?.[0]?.text || "No text generated";

    const post = await Post.create({
      content,
      scheduledAt: new Date(),
      status: "pending",
    });

    res.json({ success: true, post });
  } catch (error) {
    console.error("Gemini Error:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
}

async function  getAllPosts(req, res) {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json({ success: true, posts });
  } catch (error) {
    console.error("Error fetching posts:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
  
}



// Post all pending posts to LinkedIn
async function postPendingPosts(req, res) {
  try {
    console.log("📩 Request received to post pending posts...");

    const posts = await Post.find({ status: "pending" });
    console.log("🔎 Pending posts found in DB:", posts.length);

    const results = [];
    const authHeader = req.headers.authorization;

const token = authHeader && authHeader.startsWith("Bearer ")
  ? authHeader.split(" ")[1]
  : null;

console.log("🔑 Full Auth header:", authHeader);
console.log("🔑 Bearer token extracted:", token);

    if (!authHeader) {
      console.warn("⚠️ No LinkedIn token provided in headers.");
      return res
        .status(401)
        .json({ success: false, message: "No LinkedIn token provided" });
    }

    if (posts.length === 0) {
      console.log("✅ No pending posts to send.");
      return res.json({ success: true, message: "No pending posts to send." });
    }

    console.log(`🚀 Sending ${posts.length} posts to LinkedIn...`);

    for (const post of posts) {
      try {
        console.log(`➡️ Posting ID: ${post._id}, Content: "${post.content}"`);

        await postToLinkedIn(post.content, token);

        post.status = "posted";
        await post.save();

        console.log(`✅ Successfully posted: ${post._id}`);

        results.push({ id: post._id, status: "posted" });
      } catch (err) {
        console.error(`❌ Failed to post ${post._id}:`, err.message);
        results.push({ id: post._id, status: "failed", error: err.message });
      }
    }

    console.log("📤 All posts processed, sending response back to client...");
    res.json({ success: true, results });
  } catch (error) {
    console.error("🔥 Server error in postPendingPosts:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
}

module.exports = { generatePost, postPendingPosts ,getAllPosts};
