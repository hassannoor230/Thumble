import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaTrash, FaExternalLinkAlt, FaEdit } from "react-icons/fa";
import { thumbnailAPI } from "../services/api.js";
import { generateThumbnailAI } from "../../../backend/Services/aiThumbnail.js";

const MyGeneration = () => {
  const [loading, setLoading] = useState(true);
  const [thumbnails, setThumbnails] = useState([]);
  const [error, setError] = useState("");
  const [selectedThumbnail, setSelectedThumbnail] = useState(null);
  const navigate = useNavigate();

  // Fetch thumbnails from database
  useEffect(() => {
    fetchThumbnails();
  }, []);

  const fetchThumbnails = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await thumbnailAPI.getAll();

      if (response.data.success) {
        const formatted = await Promise.all(
          response.data.thumbnails.map(async (thumb) => {
            let imageUrl = thumb.imageUrl || thumb.image_url;

            // If no image URL, generate one using AI
            if (!imageUrl) {
              try {
                const aiImage = await generateThumbnailAI({
                  title: thumb.title,
                  userPrompt: thumb.userPrompt,
                  aspectRatio: thumb.aspectRatio,
                  style: thumb.style,
                  colorScheme: thumb.colorScheme,
                });

                // Convert AI image buffer to a blob URL
                const blob = new Blob([aiImage], { type: "image/png" });
                imageUrl = URL.createObjectURL(blob);
              } catch (aiError) {
                console.error("AI Thumbnail generation failed:", aiError);
              }
            }

            return {
              _id: thumb._id,
              title: thumb.title,
              userPrompt: thumb.userPrompt,
              imageUrl,
              image_url: imageUrl, // For backward compatibility
              description: thumb.style,
              style: thumb.style,
              colorScheme: thumb.colorScheme,
              aspectRatio: thumb.aspectRatio,
              date: new Date(thumb.createdAt).toLocaleDateString("en-US", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              }),
              createdAt: thumb.createdAt,
              published: false,
            };
          })
        );

        setThumbnails(formatted.reverse()); // Show newest first
      } else {
        setError("Failed to load thumbnails");
      }
    } catch (err) {
      console.error("Error fetching thumbnails:", err);
      setError("Failed to load thumbnails");
    } finally {
      setLoading(false);
    }
  };

  const handleThumbnailClick = (id) => {
    navigate(`/genrate/${id}`);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this thumbnail?")) {
      try {
        const response = await thumbnailAPI.delete(id);
        
        if (response.data.success) {
          // Remove from state
          setThumbnails((prev) => prev.filter((thumb) => thumb._id !== id));
          alert("✅ Thumbnail deleted successfully!");
        } else {
          alert("Failed to delete thumbnail");
        }
      } catch (err) {
        console.error("Error deleting thumbnail:", err);
        alert("Error deleting thumbnail");
      }
    }
  };

  const handleDownload = async (imageUrl, title, e) => {
    e.stopPropagation();
    if (imageUrl) {
      try {
        const url = imageUrl.startsWith('http') ? imageUrl : `http://localhost:5000${imageUrl}`;
        const response = await fetch(url);
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_thumbnail.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      } catch (error) {
        console.error("Download failed:", error);
        alert("Failed to download image");
      }
    }
  };

  return (
    <>
      {/* Background circles */}
      <div className="fixed inset-0 -z-50 pointer-events-none overflow-hidden">
        <div className="absolute rounded-full top-[-100px] left-[20%] w-[400px] h-[400px] bg-[#D10A8A] blur-[200px]" />
        <div className="absolute rounded-full top-[200px] right-[10%] w-[400px] h-[400px] bg-[#2E08CF] blur-[200px]" />
        <div className="absolute rounded-full top-[0px] left-[50%] -translate-x-1/2 w-[400px] h-[400px] bg-[#F26A06] blur-[200px]" />
      </div>

      <div className="min-h-screen pt-24 px-4 sm:px-6 md:px-16 lg:px-24 xl:px-32 bg-transparent relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <h1 className="text-4xl font-bold text-white mb-2">📸 My Thumbnails</h1>
          <p className="text-lg text-zinc-400">
            {thumbnails.length > 0 
              ? `You have ${thumbnails.length} generated thumbnail${thumbnails.length !== 1 ? 's' : ''}` 
              : "No thumbnails generated yet"}
          </p>
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-center"
          >
            {error}
            <button 
              onClick={fetchThumbnails}
              className="ml-3 underline hover:no-underline text-red-300"
            >
              Retry
            </button>
          </motion.div>
        )}

        {/* Loading Skeleton */}
        <AnimatePresence>
          {loading && (
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full pb-20"
            >
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white/10 backdrop-blur-md rounded-xl h-72 animate-pulse"
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Thumbnails Grid */}
        {!loading && (
          <>
            {thumbnails.length > 0 ? (
              <motion.div
                key="thumbnails"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full pb-20"
              >
                {thumbnails.map((thumb, index) => (
                  <motion.div
                    key={thumb._id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{ scale: 1.02, y: -5 }}
                    className="relative bg-white/10 backdrop-blur-md rounded-xl shadow-lg overflow-hidden flex flex-col cursor-pointer group border border-white/20 hover:border-pink-500/50 transition-all duration-300"
                    onClick={() => handleThumbnailClick(thumb._id)}
                  >
                    {/* Image Container */}
                    <div className="relative w-full aspect-video overflow-hidden bg-gray-900">
                      {thumb.image_url ? (
                        <>
                          <img
                            src={thumb.image_url.startsWith('http') 
                              ? thumb.image_url 
                              : `http://localhost:5000${thumb.image_url}`
                            }
                            alt={thumb.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/1024x576?text=Image+Failed';
                            }}
                          />
                          
                          {/* Hover Overlay */}
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex justify-center items-center gap-4">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => handleDownload(thumb.image_url, thumb.title, e)}
                              className="p-3 bg-blue-500 hover:bg-blue-600 rounded-full text-white transition-colors"
                              title="Download"
                            >
                              <FaExternalLinkAlt size={20} />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => handleDelete(thumb._id, e)}
                              className="p-3 bg-red-500 hover:bg-red-600 rounded-full text-white transition-colors"
                              title="Delete"
                            >
                              <FaTrash size={20} />
                            </motion.button>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-800">
                          <span>No Image Available</span>
                        </div>
                      )}
                    </div>

                    {/* Content Section */}
                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="font-bold text-white mb-2 text-sm line-clamp-2 group-hover:text-pink-400 transition-colors">
                        {thumb.title}
                      </h3>

                      {/* Details Tags */}
                      <div className="flex flex-wrap gap-2 mb-2">
                        {thumb.style && (
                          <span className="text-xs bg-purple-500/30 text-purple-200 px-2 py-1 rounded border border-purple-500/30">
                            {thumb.style}
                          </span>
                        )}
                        {thumb.colorScheme && (
                          <span className="text-xs bg-blue-500/30 text-blue-200 px-2 py-1 rounded border border-blue-500/30">
                            {thumb.colorScheme}
                          </span>
                        )}
                        {thumb.aspectRatio && (
                          <span className="text-xs bg-green-500/30 text-green-200 px-2 py-1 rounded border border-green-500/30">
                            {thumb.aspectRatio}
                          </span>
                        )}
                      </div>

                      {/* Date */}
                      <p className="text-xs text-zinc-500 mt-auto">{thumb.date}</p>
                      
                      {/* Edit Button */}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleThumbnailClick(thumb._id)}
                        className="mt-3 w-full px-3 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                      >
                        <FaEdit size={14} />
                        Edit & Generate Again
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="no-thumbs"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full text-center py-24"
              >
                <div className="text-6xl mb-4">🎨</div>
                <h2 className="text-2xl font-bold text-zinc-300 mb-2">No Thumbnails Yet</h2>
                <p className="text-zinc-400 mb-6">Start creating amazing thumbnails with AI!</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/genrate')}
                  className="px-8 py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-lg transition-colors"
                >
                  Create First Thumbnail
                </motion.button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default MyGeneration;
