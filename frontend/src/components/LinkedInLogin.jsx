import React from "react";

const LinkedInLogin = () => {
  const handleLogin = () => {
    const clientId = import.meta.env.VITE_LINKEDIN_CLIENT_ID;
    const redirectUri = import.meta.env.VITE_LINKEDIN_REDIRECT_URI;
    const state = "xyz123"; 
    const scope = "openid profile w_member_social";

    window.location.href = 
      `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&scope=${scope}`;
  };

  return (
    <button 
      onClick={handleLogin} 
      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
    >
      Login with LinkedIn
    </button>
  );
};

export default LinkedInLogin;
