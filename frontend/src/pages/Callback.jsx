import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

function Callback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");
  const error = searchParams.get("error");

  useEffect(() => {
    if (token) {
      localStorage.setItem("linkedin_token", token);
      // 2 second baad home/dashboard par redirect kar do
      setTimeout(() => {
        navigate("/");
      }, 2000);
    }
  }, [token, navigate]);

  return (
    <div className="p-10 text-center">
      {token ? (
        <h2 className="text-green-600 text-xl font-semibold">
          ✅ LinkedIn Connected Successfully! Redirecting...
        </h2>
      ) : error ? (
        <h2 className="text-red-600 text-xl font-semibold">
          ❌ Error: {error}
        </h2>
      ) : (
        <h2 className="text-gray-600 text-xl font-semibold">
          ⏳ Processing LinkedIn Login...
        </h2>
      )}
    </div>
  );
}

export default Callback;
