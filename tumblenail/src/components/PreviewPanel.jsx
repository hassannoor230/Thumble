import React, { useState } from "react";

const PreviewModalButton = ({ thumbnail, onDownload }) => {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  const handleDownloadFromModal = async () => {
    if (!thumbnail || !thumbnail.imageUrl) {
      alert("No image available to download!");
      return;
    }

    try {
      const response = await fetch(thumbnail.imageUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${thumbnail.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_thumbnail.jpg`;
      document.body.appendChild(link);
      link.click();
      
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download image. Please try again.');
    }
  };

  return (
    <>
      {/* Preview Button */}
      <button
        onClick={openModal}
        className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors"
      >
        Preview
      </button>

      {/* Modal */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={closeModal}
        >
          <div 
            className="bg-zinc-900 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-auto border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-white/10">
              <div>
                <h3 className="text-2xl font-bold text-white">{thumbnail.title}</h3>
                <p className="text-sm text-white/60 mt-1">Thumbnail Preview</p>
              </div>
              <button
                onClick={closeModal}
                className="text-white/70 hover:text-white text-3xl font-bold w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Image Preview */}
              <div className="w-full rounded-xl overflow-hidden border-2 border-white/20 bg-black/40">
                {thumbnail.imageUrl ? (
                  <img 
                    src={thumbnail.imageUrl} 
                    alt={thumbnail.title}
                    className="w-full h-auto object-contain max-h-[60vh]"
                  />
                ) : (
                  <div 
                    className="w-full flex flex-col items-center justify-center p-12"
                    style={{
                      aspectRatio: thumbnail.aspectRatio === "16:9" ? "16/9" : 
                                  thumbnail.aspectRatio === "9:16" ? "9/16" : "1/1"
                    }}
                  >
                    <div className="flex items-center justify-center w-32 h-32 bg-white/10 border-2 border-white/30 rounded-xl mb-6">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-20 h-20 text-white/50"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10c0 1.104.896 2 2 2h14c1.104 0 2-.896 2-2V7c0-1.104-.896-2-2-2H5c-1.104 0-2 .896-2 2z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7l7 7 4-4 7 7" />
                      </svg>
                    </div>
                    <h4 className="text-xl font-bold text-white mb-2">{thumbnail.title}</h4>
                    <p className="text-white/50">Image preview will appear here</p>
                  </div>
                )}
              </div>

              {/* Thumbnail Details */}
              <div className="space-y-4 bg-white/5 rounded-xl p-6 border border-white/10">
                <div>
                  <h4 className="text-sm font-semibold text-white/70 mb-2">Description</h4>
                  {thumbnail.additionalDetails ? (
                    <p className="text-base text-white">{thumbnail.additionalDetails}</p>
                  ) : (
                    <p className="text-sm text-white/50 italic">No additional details provided</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-xs text-white/50 mb-1">Aspect Ratio</p>
                    <p className="text-base font-semibold text-white">{thumbnail.aspectRatio}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-xs text-white/50 mb-1">Style</p>
                    <p className="text-base font-semibold text-white">{thumbnail.style}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-xs text-white/50 mb-1">Color Scheme</p>
                    <p className="text-base font-semibold text-white">{thumbnail.colorScheme}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer with Download Button */}
            <div className="flex justify-between items-center p-6 border-t border-white/10">
              <button
                onClick={handleDownloadFromModal}
                disabled={!thumbnail.imageUrl}
                className={`px-6 py-3 ${thumbnail.imageUrl ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-500 cursor-not-allowed'} text-white font-semibold rounded-lg flex items-center gap-2 transition-colors`}
              >
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="h-5 w-5" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Image
              </button>
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-white/10 hover:bg-white/20 text-white font-medium rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PreviewModalButton;