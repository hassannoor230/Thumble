import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import CheckoutModal from "../components/CheckoutModal";
import { paymentAPI } from "../services/api";

const PricingPlans = () => {
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("professional");
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch payment status on mount
  useEffect(() => {
    fetchPaymentStatus();
  }, []);

  const fetchPaymentStatus = async () => {
    try {
      const response = await paymentAPI.getStatus();
      if (response.data.success) {
        setPaymentStatus(response.data);
      }
    } catch (err) {
      console.error("Error fetching payment status:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckoutSuccess = () => {
    setShowCheckout(false);
    setTimeout(() => {
      fetchPaymentStatus();
    }, 2000);
  };

  const plans = [
    {
      id: "free",
      name: "Free",
      price: "$0",
      period: "Forever",
      description: "Perfect for getting started",
      features: [
        "2 thumbnails per month",
        "Basic styles",
        "Standard quality",
        "Email support",
      ],
      highlighted: false,
      currentPlan: paymentStatus?.plan === "free",
    },
    {
      id: "professional",
      name: "Professional",
      price: "$99",
      period: "Per Month",
      description: "Best for creators",
      features: [
        "Unlimited thumbnails",
        "All styles & effects",
        "High quality export",
        "Priority support",
        "Advanced customization",
        "Batch generation",
      ],
      highlighted: true,
      currentPlan: paymentStatus?.plan === "professional",
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "$199",
      period: "6 Months",
      description: "For professionals",
      features: [
        "Unlimited thumbnails",
        "All styles & effects",
        "Premium quality export",
        "24/7 support",
        "Advanced customization",
        "Batch generation",
        "API access",
        "Custom branding",
      ],
      highlighted: false,
      currentPlan: paymentStatus?.plan === "enterprise",
    },
  ];

  const handleUpgrade = (planId) => {
    setSelectedPlan(planId);
    setShowCheckout(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-800 to-black relative">
      {/* Background animation */}
      <div className="fixed inset-0 overflow-hidden -z-20 pointer-events-none">
        <div className="absolute rounded-full top-[-100px] left-[20%] w-[400px] h-[400px] bg-[#D10A8A] blur-[200px]" />
        <div className="absolute rounded-full top-[200px] right-[10%] w-[400px] h-[400px] bg-[#2E08CF] blur-[200px]" />
        <div className="absolute rounded-full top-[0px] left-[50%] -translate-x-1/2 w-[400px] h-[400px] bg-[#F26A06] blur-[200px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center pt-16 pb-12 px-4">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Simple, Transparent Pricing
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-gray-400 max-w-2xl mx-auto"
          >
            Choose the perfect plan to unlock unlimited AI-powered thumbnail generation
          </motion.p>
        </div>

        {/* Pricing Cards */}
        <div className="max-w-7xl mx-auto px-4 pb-20">
          <div className="grid md:grid-cols-3 gap-8 items-center">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative rounded-2xl p-8 transition-all duration-300 ${
                  plan.highlighted
                    ? "md:scale-105 bg-gradient-to-br from-pink-600/20 to-purple-600/20 border border-pink-500/30 shadow-2xl"
                    : "bg-white/10 border border-white/20 hover:border-white/30"
                } backdrop-blur-xl`}
              >
                {/* Badge */}
                {plan.highlighted && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                )}

                {plan.currentPlan && (
                  <div className="absolute -top-4 right-4 bg-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Current Plan
                  </div>
                )}

                {/* Plan Info */}
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-gray-400 text-sm mb-6">{plan.description}</p>

                {/* Price */}
                <div className="mb-6">
                  <span className="text-5xl font-bold text-white">{plan.price}</span>
                  <span className="text-gray-400 ml-2">/{plan.period}</span>
                </div>

                {/* Features */}
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center text-gray-300">
                      <svg
                        className="w-5 h-5 text-green-500 mr-3"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* Button */}
                <button
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={plan.currentPlan}
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    plan.currentPlan
                      ? "bg-gray-500 text-white cursor-not-allowed"
                      : plan.highlighted
                      ? "bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
                      : "bg-white/20 hover:bg-white/30 text-white border border-white/30"
                  }`}
                >
                  {plan.currentPlan ? "Current Plan" : plan.id === "free" ? "Get Started" : "Upgrade Now"}
                </button>
              </motion.div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto px-4 py-20 border-t border-white/10">
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold text-white mb-12 text-center"
          >
            Frequently Asked Questions
          </motion.h2>

          <div className="space-y-6">
            {[
              {
                q: "Can I cancel my subscription anytime?",
                a: "Yes, you can cancel your subscription at any time from your account settings.",
              },
              {
                q: "What payment methods do you accept?",
                a: "We accept all major credit cards (Visa, Mastercard, American Express).",
              },
              {
                q: "Is there a free trial?",
                a: "Yes! Our Free plan includes 2 free thumbnails per month to get started.",
              },
              {
                q: "Do you offer refunds?",
                a: "We offer a 7-day money-back guarantee for new subscriptions.",
              },
              {
                q: "Can I upgrade or downgrade my plan?",
                a: "Yes, you can change your plan anytime. Changes take effect immediately.",
              },
              {
                q: "Who can use the unlimited email?",
                a: "Only hassanmoor2309@gmail.com has unlimited access by default.",
              },
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.05 }}
                className="bg-white/5 border border-white/10 rounded-lg p-6 backdrop-blur-xl"
              >
                <h3 className="text-lg font-semibold text-white mb-2">{faq.q}</h3>
                <p className="text-gray-400">{faq.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        onSuccess={handleCheckoutSuccess}
      />
    </div>
  );
};

export default PricingPlans;
