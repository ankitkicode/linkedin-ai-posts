const axios = require("axios");

// Step 1: exchange authorization code for access_token
async function getAccessToken(authCode) {
  try {
    const res = await axios.post(
      "https://www.linkedin.com/oauth/v2/accessToken",
      new URLSearchParams({
        grant_type: "authorization_code",
        code: authCode,
        redirect_uri: process.env.LINKEDIN_REDIRECT_URI, // callback URL
        client_id: process.env.LINKEDIN_CLIENT_ID,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET,
      }),
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }
    );

    console.log("✅ Access Token Response:", res.data);
    return res.data.access_token;
  } catch (err) {
    console.error("❌ Error exchanging code for token:", err.response?.data || err.message);
    throw err;
  }
}

// Step 2: post content to LinkedIn using access_token
async function postToLinkedIn(content, tokenOrCode) {
  try {
    let accessToken = tokenOrCode;
    console.log("🔑 Access Token/Code:", accessToken);

    // Agar frontend ne code bheja hai to usko token me convert karo
  if (tokenOrCode.startsWith("AQ")) {
  console.log("🔄 Using existing access token...");
} else {
  console.log("🔄 Exchanging authorization code for access token...");
  accessToken = await getAccessToken(tokenOrCode);
}

    // 1. Get LinkedIn profile (user URN)
    const profileRes = await axios.get("https://api.linkedin.com/v2/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const urn = profileRes.data.id;
    console.log("✅ User URN:", urn);

    // 2. Create post
    const postRes = await axios.post(
      "https://api.linkedin.com/v2/ugcPosts",
      {
        author: `urn:li:person:${urn}`,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: { text: content },
            shareMediaCategory: "NONE",
          },
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          "X-Restli-Protocol-Version": "2.0.0",
        },
      }
    );

    console.log("✅ Post created:", postRes.data);
    return postRes.data;
  } catch (err) {
    console.error("❌ LinkedIn API error:", err.response?.data || err.message);
    throw err;
  }
}

module.exports = { postToLinkedIn, getAccessToken };
