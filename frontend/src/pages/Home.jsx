import { useEffect, useState } from "react";

function Home() {
  const [token, setToken] = useState(null);

  useEffect(() => {
    const linkedinToken = localStorage.getItem("linkedin_token");
    setToken(linkedinToken);
  }, []);

  return (
    <div className="p-10 text-center">
      <h1 className="text-3xl font-bold mb-4">LinkedIn AI Post Scheduler</h1>

      {token ? (
        <div>
          <p className="text-green-600 font-semibold mb-4">
            ✅ LinkedIn Connected!
          </p>
          <button 
            onClick={() => window.location.href = "/dashboard"}
           
          className="bg-blue-600 text-white px-4 py-2 rounded">
            Generate AI Post
          </button>
        </div>
      ) : (
        <a
          href="http://localhost:4000/api/posts/auth/linkedin"
          className="bg-black text-white px-4 py-2 rounded"
        >
          Connect LinkedIn
        </a>
      )}
    </div>
  );
}

export default Home;
