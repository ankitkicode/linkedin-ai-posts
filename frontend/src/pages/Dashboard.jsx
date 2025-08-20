import { useState, useEffect } from "react";
import axios from "axios";
import { Menu } from "lucide-react";

function Dashboard() {
  const [prompt, setPrompt] = useState("");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Token from localStorage
  const token = localStorage.getItem("linkedin_token");

  // API se posts fetch karo
  const fetchPosts = async () => {
    try {
      const res = await axios.get("http://localhost:4000/api/posts/all");
      setPosts(res.data.posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Generate AI Post
  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:4000/api/posts/generate",
        { prompt },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setPosts([res.data.post, ...posts]);
      setPrompt("");
    } catch (error) {
      console.error("Generate Error:", error);
      alert("Error generating post");
    } finally {
      setLoading(false);
    }
  };

  // Post Pending to LinkedIn
  const handlePostNow = async () => {
    try {
      await axios.post(
        "http://localhost:4000/api/posts/post",
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("✅ Pending posts sent to LinkedIn");
      fetchPosts();
    } catch (error) {
      console.error("Post Error:", error);
      alert("Error posting to LinkedIn");
    }
  };

  return (
    <div className="flex h-screen w-full bg-gray-100">
      {/* Sidebar */}
      <div
        className={`fixed md:static top-0 left-0 h-full w-64 bg-white shadow-lg transform transition-transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold text-blue-600">AI Scheduler</h2>
        </div>
        <nav className="p-4 space-y-3">
          <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-blue-50 text-gray-700">
            🏠 Dashboard
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-blue-50 text-gray-700">
            📄 My Posts
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-blue-50 text-gray-700">
            ⚙️ Settings
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Navbar */}
        <header className="bg-white shadow-md p-4 flex justify-between items-center">
          <button
            className="md:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>
          <h1 className="text-xl font-semibold text-gray-800">
            LinkedIn AI Post Scheduler
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">Hello, User 👋</span>
            <img
              src="https://ui-avatars.com/api/?name=User"
              alt="avatar"
              className="w-8 h-8 rounded-full border"
            />
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6 overflow-y-auto">
          {/* Prompt Box */}
          <div className="bg-white shadow-md rounded-2xl p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">
              ✍️ Generate a new post
            </h2>
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Enter a prompt for AI to generate post..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="border border-gray-300 p-3 flex-1 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 transition text-white px-6 py-3 rounded-xl font-medium"
              >
                {loading ? "Generating..." : "Generate"}
              </button>
            </div>
          </div>

          {/* Post Now Button */}
          <div className="flex justify-end mb-8">
            <button
              onClick={handlePostNow}
              className="bg-green-600 hover:bg-green-700 transition text-white px-6 py-3 rounded-xl font-medium shadow"
            >
              ✅ Post All Pending to LinkedIn
            </button>
          </div>

          {/* Posts List */}
          <div className="bg-white shadow-md rounded-2xl p-6">
            <h2 className="text-xl font-semibold mb-6 text-gray-700">
              📝 All Posts
            </h2>
            {posts.length === 0 ? (
              <p className="text-gray-500">
                No posts yet. Start by generating one above.
              </p>
            ) : (
              <ul className="space-y-4">
                {posts.map((post) => (
                  <li
                    key={post._id}
                    className="border border-gray-200 rounded-xl p-5 bg-gray-50 hover:shadow transition flex justify-between items-start"
                  >
                    <p className="text-gray-800 flex-1 pr-4">{post.content}</p>
                    <span
                      className={`ml-4 px-3 py-1 rounded-full text-xs font-semibold ${
                        post.status === "pending"
                          ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
                          : "bg-green-100 text-green-800 border border-green-300"
                      }`}
                    >
                      {post.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
