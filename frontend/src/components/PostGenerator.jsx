import React, { useState } from "react";
import axios from "axios";

const PostGenerator = () => {
  const [prompt, setPrompt] = useState("");
  const [post, setPost] = useState("");

  const generatePost = async () => {
    const res = await axios.post(`${import.meta.env.VITE_API_BASE}/generate`, { prompt });
    setPost(res.data.post.content);
  };

  const publishPost = async () => {
    const res = await axios.post(`${import.meta.env.VITE_API_BASE}/post`);
    alert("Publishing complete! Check console.");
    console.log(res.data);
  };

  return (
    <div className="p-4 space-y-4 border rounded-lg shadow-md">
      <textarea 
        className="w-full p-2 border rounded"
        rows="4"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Enter your prompt for Gemini..."
      />
      <button 
        onClick={generatePost} 
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
      >
        Generate Post
      </button>

      {post && (
        <div className="mt-4">
          <h3 className="font-bold">Generated Post:</h3>
          <p className="p-2 bg-gray-100 rounded">{post}</p>
          <button 
            onClick={publishPost} 
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Publish to LinkedIn
          </button>
        </div>
      )}
    </div>
  );
};

export default PostGenerator;
