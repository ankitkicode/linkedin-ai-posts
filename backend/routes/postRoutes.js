const express = require("express");
const router = express.Router();
const { generatePost, postPendingPosts, getAllPosts } = require("../controllers/postController");
const { getAccessToken } = require("../utils/linkedin");

// Step 1: Redirect user to LinkedIn login
router.get("/auth/linkedin", (req, res) => {
  const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${process.env.LINKEDIN_CLIENT_ID}&redirect_uri=${process.env.LINKEDIN_REDIRECT_URI}&scope=w_member_social`;
  res.redirect(authUrl);
});

// Step 2: LinkedIn OAuth callback (frontend ke /callback se hit hoga)
router.get("/auth/linkedin/callback", async (req, res) => {
  const code = req.query.code;
  if (!code) {
    return res.status(400).json({ error: "Authorization code is missing." });
  }
  try {
    const token = await getAccessToken(code);
    res.redirect(`${process.env.FRONTEND_URL}/callback?token=${token}`);
  } catch (err) {
    console.error("LinkedIn Auth Error:", err);
    res.redirect(`${process.env.FRONTEND_URL}/callback?error=${err.message}`);
  }
});

// Step 3: AI Post Generation
router.post("/generate", generatePost);
router.get("/all", getAllPosts);

// Step 4: Push pending posts to LinkedIn
router.post("/post", postPendingPosts);

module.exports = router;
