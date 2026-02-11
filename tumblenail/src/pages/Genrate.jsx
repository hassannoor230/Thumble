import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PreviewModalButton from "../components/PreviewPanel";
import CheckoutModal from "../components/CheckoutModal";
import { thumbnailAPI } from "../services/api.js";

const ThumbnailCreator = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [style, setStyle] = useState("Bold & Graphic");
  const [colorScheme, setColorScheme] = useState("Vibrant");
  const [thumbnail, setThumbnail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  // Check login on mount
  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
  }, [navigate]);

  // Fetch existing thumbnail if ID is provided
  useEffect(() => {
    if (!id) return;

    const fetchThumbnail = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await thumbnailAPI.getById(id);
        const foundThumbnail = response.data.thumbnail;

        if (foundThumbnail) {
          setThumbnail(foundThumbnail);
          setAdditionalDetails(foundThumbnail.userPrompt || "");
          setTitle(foundThumbnail.title || "");
          setColorScheme(foundThumbnail.colorScheme || "Vibrant");
          setAspectRatio(foundThumbnail.aspectRatio || "16:9");
          setStyle(foundThumbnail.style || "Bold & Graphic");
        } else {
          setThumbnail(null);
          setError("Thumbnail not found.");
        }
      } catch (err) {
        console.error("Error fetching thumbnail:", err);
        setError("Failed to load thumbnail");
        setThumbnail(null);
      } finally {
        setLoading(false);
      }
    };

    fetchThumbnail();
  }, [id]);

  // Generate new thumbnail
  const handleGenerate = async () => {
    if (!title.trim()) {
      setError("❌ Please enter a title!");
      return;
    }

    setLoading(true);
    setError("");

    try {
      console.log("🚀 Sending generate request:", { title, additionalDetails, aspectRatio, style, colorScheme });
      console.log("⏳ Waiting for AI to generate thumbnail...");
      
      const response = await thumbnailAPI.generate({
        title: title.trim(),
        userPrompt: additionalDetails.trim(),
        aspectRatio,
        style,
        colorScheme,
      });

      console.log("✅ Generate response received:", response.data);
      
      if (response.data.success) {
        setThumbnail(response.data.thumbnail);
        setTitle("");
        setAdditionalDetails("");
        setError(""); // Clear any previous errors
        alert("🎉 Thumbnail generated successfully! Click Download to save it.");
      } else {
        const errorMsg = response.data.message || "Failed to generate thumbnail";
        console.error("❌ Generation failed:", errorMsg);
        setError("❌ " + errorMsg);
      }
    } catch (err) {
      console.error("❌ Generation error details:", {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
        code: err.code
      });
      
      let errorMsg = "Failed to generate thumbnail";
      
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.response?.status === 401) {
        errorMsg = "Unauthorized - Please login again";
      } else if (err.response?.status === 500) {
        errorMsg = err.response.data?.message || "Server error - Please try again";
      } else if (err.message.includes("Network Error")) {
        errorMsg = "Network error - Please check your connection";
      } else if (err.message.includes("timeout")) {
        errorMsg = "Request timed out - Please try again";
      }
      
      setError("❌ " + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Download thumbnail
  const handleDownload = async () => {
    if (!thumbnail || !thumbnail.imageUrl) {
      alert("❌ No image available to download!");
      return;
    }

    try {
      const imageUrl = thumbnail.imageUrl.startsWith("http")
        ? thumbnail.imageUrl
        : `http://127.0.0.1:5000${thumbnail.imageUrl}`;

      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${thumbnail.title
        .replace(/[^a-z0-9]/gi, "_")
        .toLowerCase()}_thumbnail.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      alert("✅ Image downloaded successfully!");
    } catch (error) {
      console.error("Download failed:", error);
      setError("❌ Failed to download image");
    }
  };

  const handleCheckoutSuccess = () => {
    setShowCheckout(false);
    fetchPaymentStatus();
  };

  return (
    <div className="pt-24 min-h-screen bg-transparent text-zinc-100">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 lg:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8">
          {/* BACKGROUND ANIMATION */}
          <div className="fixed inset-0 overflow-hidden -z-20 pointer-events-none">
            <div className="absolute rounded-full top-80 left-2/5 -translate-x-1/2 size-130 bg-[#D10A8A] blur-[100px] animate-fadeIn" />
            <div className="absolute rounded-full top-80 right-0 -translate-x-1/2 size-130 bg-[#2E08CF] blur-[100px] animate-fadeIn delay-300" />
            <div className="absolute rounded-full top-0 left-1/2 -translate-x-1/2 size-130 bg-[#F26A06] blur-[100px] animate-fadeIn delay-600" />
          </div>

          {/* LEFT PANEL */}
          <div
            className={`space-y-6 transform transition-all duration-700 ${mounted ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"
              }`}
          >
            <div className="p-6 rounded-2xl bg-white/10 border border-white/12 shadow-xl space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">✨ Create Thumbnail</h2>
                <p className="text-sm text-zinc-400">
                  Describe your vision and let AI generate it instantly
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm animate-pulse">
                  {error}
                </div>
              )}

              {/* Title */}
              <div className="space-y-2">
                <label className="block text-sm font-medium">Title and Topic</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={100}
                  placeholder="e.g., 10 Tips for Better Sleep"
                  className="w-full px-4 py-3 bg-black/20 rounded-lg border border-white/12 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  disabled={loading}
                />
                <div className="flex justify-end">
                  <span className="text-xs text-zinc-400">{title.length}/100</span>
                </div>
              </div>

              {/* Additional Details */}
              <div className="space-y-2">
                <label className="block text-sm font-medium">
                  Additional Prompts <span className="text-zinc-400 text-xs">(optional)</span>
                </label>
                <textarea
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                  rows={3}
                  placeholder="Add any specific elements, mood, or style preferences..."
                  className="w-full px-4 py-3 rounded-lg border border-white/10 bg-white/5 text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
                  disabled={loading}
                />
              </div>

              {/* Aspect Ratio */}
              <div className="space-y-2">
                <label className="block text-sm font-medium">Aspect Ratio</label>
                <div className="flex gap-2 flex-wrap">
                  {["16:9", "1:1", "9:16"].map((ratio) => {
                    let width = 40,
                      height = 40;
                    if (ratio === "16:9") {
                      width = 40;
                      height = 22;
                    } else if (ratio === "9:16") {
                      width = 22;
                      height = 40;
                    } else if (ratio === "1:1") {
                      width = 30;
                      height = 30;
                    }

                    return (
                      <button
                        key={ratio}
                        type="button"
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${aspectRatio === ratio ? "border-pink-500" : "border-white/10"
                          } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                        onClick={() => !loading && setAspectRatio(ratio)}
                        disabled={loading}
                      >
                        <div
                          style={{ width: `${width}px`, height: `${height}px` }}
                          className="rounded-sm border border-white/50"
                        ></div>
                        <span>{ratio}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Style */}
              <div className="space-y-2">
                <label className="block text-sm font-medium">Thumbnail Style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-white/10 bg-black/20 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  disabled={loading}
                >
                  <option>Bold & Graphic</option>
                  <option>Minimal</option>
                  <option>Modern</option>
                  <option>Photorealistic</option>
                </select>
              </div>

              {/* Color Scheme */}
              <div className="space-y-2">
                <label className="block text-sm font-medium">Color Scheme</label>
                <div className="flex gap-2 flex-wrap">
                  {[
                    { name: "Vibrant", colors: ["#FF0080", "#00FFFF", "#FF00FF"] },
                    { name: "Warm", colors: ["#FF5F6D", "#FFC371"] },
                    { name: "Cool", colors: ["#00C6FF", "#0072FF"] },
                    { name: "Green", colors: ["#56ab2f", "#a8e063"] },
                    { name: "Purple", colors: ["#9D50BB", "#6E48AA"] },
                    { name: "Gray", colors: ["#555555", "#AAAAAA"] },
                    { name: "Neon", colors: ["#FF00FF", "#00FF00", "#FFFF00"] },
                    { name: "Pastel", colors: ["#FFD1DC", "#FFF0F5"] },
                  ].map((scheme) => (
                    <button
                      key={scheme.name}
                      type="button"
                      onClick={() => !loading && setColorScheme(scheme.name)}
                      className={`w-12 h-8 rounded-lg border-2 flex overflow-hidden ${colorScheme === scheme.name ? "border-pink-500" : "border-white/10"
                        } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                      title={scheme.name}
                      disabled={loading}
                    >
                      {scheme.colors.map((c, i) => (
                        <div key={i} style={{ backgroundColor: c, flex: 1 }} />
                      ))}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-zinc-400 mt-1">Selected: {colorScheme}</p>
              </div>

              {/* Generate Button */}
              <div className="pt-4 space-y-2">
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="w-full px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 rounded-lg font-bold text-white
                           disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all duration-300"
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Generating... (30-60 sec)
                    </>
                  ) : (
                    "✨ Generate Thumbnail"
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="flex justify-center">
            <div className="w-[650px]">
              <div
                className={`space-y-4 rounded-xl p-6 transition-all duration-700 ${mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
                  } bg-white/5 backdrop-blur-md border border-white/10`}
              >
                <h3 className="text-lg font-semibold text-white">Preview</h3>

                {/* Preview Box */}
                <div
                  className="mx-auto flex flex-col items-center justify-center border-2 border-dashed border-white/20 rounded-xl bg-black/20 w-full overflow-hidden"
                  style={{
                    aspectRatio:
                      aspectRatio === "16:9" ? "16/9" : aspectRatio === "9:16" ? "9/16" : "1/1",
                    maxHeight: "350px",
                    minHeight: "200px",
                  }}
                >
                  {loading ? (
                    <div className="flex flex-col items-center justify-center text-center text-white px-4">
                      <svg
                        className="animate-spin h-12 w-12 mb-2 text-pink-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <p className="font-semibold">Generating your thumbnail...</p>
                      <p className="text-sm text-white/40 mt-1">This may take 30-60 seconds</p>
                    </div>
                  ) : thumbnail && thumbnail.imageUrl ? (
                    <img
                      src={
                        thumbnail.imageUrl.startsWith("http")
                          ? thumbnail.imageUrl
                          : `http://127.0.0.1:5000${thumbnail.imageUrl}`
                      }
                      alt={thumbnail.title}
                      className="w-full h-full object-cover rounded-xl"
                      onError={(e) => {
                        console.error("Image load error");
                        e.target.src = `https://via.placeholder.com/1024x576/FF1744/FFFFFF?text=${encodeURIComponent(
                          thumbnail.title
                        )}`;
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center text-white/50 px-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-12 w-12 mb-2"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 5h18M3 10h18M3 15h18M3 20h18"
                        />
                      </svg>
                      <p className="font-semibold">Generate your first thumbnail</p>
                      <p className="text-sm text-white/40">Fill out the form and click Generate</p>
                    </div>
                  )}
                </div>

                {/* Preview & Download Buttons */}
                {thumbnail && !loading && (
                  <div className="flex justify-center gap-3 mt-4">
                    <PreviewModalButton thumbnail={thumbnail} onDownload={handleDownload} />
                    <button
                      onClick={handleDownload}
                      disabled={!thumbnail.imageUrl}
                      className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold rounded-lg flex items-center gap-2 transition-all"
                    >
                      ⬇️ Download
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Checkout Modal */}
      <CheckoutModal 
        isOpen={false}
        onClose={() => {}}
        onSuccess={() => {}}
      />
    </div>
  );
};

export default ThumbnailCreator;
