import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaTimes } from "react-icons/fa";
import { paymentAPI } from "../services/api";

const CheckoutModal = ({ isOpen, onClose, onSuccess }) => {
  const [step, setStep] = useState("details"); // details or success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [transactionId, setTransactionId] = useState("");
  
  const [formData, setFormData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardName: "",
    plan: "professional"
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Format card number with spaces
    if (name === "cardNumber") {
      const cleanValue = value.replace(/\s/g, "");
      const formatted = cleanValue.replace(/(\d{4})/g, "$1 ").trim();
      setFormData(prev => ({
        ...prev,
        [name]: formatted
      }));
    } 
    // Format expiry date
    else if (name === "expiryDate") {
      const cleanValue = value.replace(/\D/g, "");
      if (cleanValue.length >= 2) {
        const formatted = cleanValue.substring(0, 2) + "/" + cleanValue.substring(2, 4);
        setFormData(prev => ({
          ...prev,
          [name]: formatted
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: cleanValue
        }));
      }
    }
    // CVV only numbers
    else if (name === "cvv") {
      setFormData(prev => ({
        ...prev,
        [name]: value.replace(/\D/g, "").substring(0, 4)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const validateForm = () => {
    if (!formData.cardNumber.replace(/\s/g, "")) {
      setError("Card number is required");
      return false;
    }
    if (formData.cardNumber.replace(/\s/g, "").length < 13) {
      setError("Invalid card number");
      return false;
    }
    if (!formData.expiryDate || formData.expiryDate.length < 5) {
      setError("Invalid expiry date");
      return false;
    }
    if (!formData.cvv || formData.cvv.length < 3) {
      setError("Invalid CVV");
      return false;
    }
    if (!formData.cardName) {
      setError("Cardholder name is required");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await paymentAPI.processPayment({
        cardNumber: formData.cardNumber,
        expiryDate: formData.expiryDate,
        cvv: formData.cvv,
        amount: formData.plan === "professional" ? 99 : 199,
        plan: formData.plan
      });

      if (response.data.success) {
        setTransactionId(response.data.transactionId);
        setStep("success");
        
        // Call success callback
        if (onSuccess) {
          setTimeout(() => {
            onSuccess();
          }, 3000);
        }
      } else {
        setError(response.data.message || "Payment failed");
      }
    } catch (err) {
      console.error("Payment error:", err);
      setError(err.response?.data?.message || "Payment processing failed");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (step === "success") {
      setStep("details");
      setFormData({
        cardNumber: "",
        expiryDate: "",
        cvv: "",
        cardName: "",
        plan: "professional"
      });
      setError("");
      onClose();
    } else {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 rounded-lg shadow-xl w-full max-w-md mx-4 relative overflow-hidden"
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 z-10 p-2 hover:bg-zinc-800 rounded transition"
            >
              <FaTimes className="text-white" />
            </button>

            {step === "details" ? (
              // Payment Details Form
              <form onSubmit={handleSubmit} className="p-6">
                <h2 className="text-2xl font-bold text-white mb-6">Upgrade Plan</h2>

                {/* Plan Selection */}
                <div className="mb-6 space-y-3">
                  <label className="block text-sm font-semibold text-white mb-3">
                    Select Plan
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center p-3 border border-zinc-700 rounded cursor-pointer hover:bg-zinc-800 transition"
                      style={{ backgroundColor: formData.plan === 'professional' ? 'rgba(100, 200, 255, 0.1)' : 'transparent' }}>
                      <input
                        type="radio"
                        name="plan"
                        value="professional"
                        checked={formData.plan === "professional"}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <div>
                        <span className="text-white font-semibold">Professional - $99</span>
                        <p className="text-xs text-gray-400">Unlimited generations for 1 month</p>
                      </div>
                    </label>
                    <label className="flex items-center p-3 border border-zinc-700 rounded cursor-pointer hover:bg-zinc-800 transition"
                      style={{ backgroundColor: formData.plan === 'enterprise' ? 'rgba(100, 200, 255, 0.1)' : 'transparent' }}>
                      <input
                        type="radio"
                        name="plan"
                        value="enterprise"
                        checked={formData.plan === "enterprise"}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <div>
                        <span className="text-white font-semibold">Enterprise - $199</span>
                        <p className="text-xs text-gray-400">Unlimited generations for 6 months</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded text-red-400 text-sm"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Card Details */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      name="cardName"
                      value={formData.cardName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-white mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleInputChange}
                      placeholder="1234 5678 9012 3456"
                      className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                      maxLength="19"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                        placeholder="MM/YY"
                        className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                        maxLength="5"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-white mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        name="cvv"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        placeholder="123"
                        className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                        maxLength="4"
                      />
                    </div>
                  </div>
                </div>

                {/* Terms */}
                <p className="text-xs text-gray-400 mt-4 mb-6">
                  By proceeding, you agree to our Terms & Conditions. Your payment is secure and encrypted.
                </p>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded transition"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⚙️</span> Processing...
                    </span>
                  ) : (
                    `Pay $${formData.plan === "professional" ? "99" : "199"}`
                  )}
                </button>
              </form>
            ) : (
              // Success Message
              <div className="p-6 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                  className="mb-6"
                >
                  <div className="w-16 h-16 mx-auto bg-green-500 rounded-full flex items-center justify-center text-3xl">
                    ✓
                  </div>
                </motion.div>

                <h3 className="text-2xl font-bold text-white mb-2">
                  Payment Successful!
                </h3>
                <p className="text-gray-400 mb-4">
                  Your plan has been upgraded successfully.
                </p>

                <div className="bg-zinc-800 rounded p-4 mb-6 text-left">
                  <p className="text-sm text-gray-400 mb-1">Transaction ID</p>
                  <p className="text-white font-mono text-sm break-all">{transactionId}</p>
                </div>

                <motion.p
                  animate={{ opacity: [0.5, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="text-sm text-gray-400"
                >
                  Closing in a moment...
                </motion.p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CheckoutModal;
