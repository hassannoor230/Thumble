import SectionTitle from "../components/section-title";
import { CheckIcon, CrownIcon, RocketIcon, ZapIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useRef, useState } from "react";
import CheckoutModal from "../components/CheckoutModal";

export default function PricingPlans() {
    const ref = useRef([]);
    const [showCheckout, setShowCheckout] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState(null);

    const data = [
        {
            icon: RocketIcon,
            id: 'free',
            title: 'Free',
            description: 'Perfect for getting started',
            price: '$0',
            buttonText: 'Get Started',
            features: [
                '2 Thumbnails per month',
                'Basic Styles',
                'Standard Quality',
                'Email support',
            ],
        },
        {
            icon: ZapIcon,
            id: 'professional',
            title: 'Professional',
            description: 'Best for creators',
            price: '$99',
            period: 'Per Month',
            mostPopular: true,
            buttonText: 'Upgrade Now',
            features: [
                "Unlimited Thumbnails",
                "All Styles & Effects",
                "High Quality Export",
                "Priority Support",
                "Advanced Customization",
                "Batch Generation"
            ],
        },
        {
            icon: CrownIcon,
            id: 'enterprise',
            title: 'Enterprise',
            description: 'For professionals',
            price: '$199',
            period: '6 Months',
            buttonText: 'Upgrade Now',
            features: [
                'Everything in Professional',
                'Premium Quality Export',
                '24/7 Support',
                'API Access',
                'Custom Branding',
                'Dedicated Support'
            ],
        },
    ];

    const handleUpgrade = (planId) => {
        if (planId !== 'free') {
            setSelectedPlan(planId);
            setShowCheckout(true);
        }
    };

    const handleCheckoutSuccess = () => {
        setShowCheckout(false);
        setSelectedPlan(null);
    };

    return (
        <section className="mt-32">
            <SectionTitle
                title="Our Pricing Plans"
                description="Choose the perfect plan to unlock unlimited AI-powered thumbnail generation"
            />

            <div className='mt-12 flex flex-wrap items-center justify-center gap-6'>
                {data.map((item, index) => (
                    <motion.div key={index} className='group w-full max-w-80 glass p-6 rounded-xl hover:-translate-y-0.5'
                        initial={{ y: 150, opacity: 0 }}
                        whileInView={{ y: 0, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: `${index * 0.15}`, type: "spring", stiffness: 320, damping: 70, mass: 1 }}
                        ref={(el) => (ref.current[index] = el)}
                        onAnimationComplete={() => {
                            const card = ref.current[index];
                            if (card) {
                                card.classList.add("transition", "duration-300");
                            }
                        }}
                    >
                        <div className="flex items-center w-max ml-auto text-xs gap-2 glass rounded-full px-3 py-1">
                            <item.icon className='size-3.5' />
                            <span>{item.title}</span>
                        </div>
                        <h3 className='mt-4 text-2xl font-semibold'>
                            {item.price} <span className='text-sm font-normal'>{item.period ? `/${item.period}` : '/month'}</span>
                        </h3>
                        <p className='text-gray-200 mt-3'>{item.description}</p>
                        <button 
                            onClick={() => handleUpgrade(item.id)}
                            className={`mt-7 rounded-md w-full btn ${item.mostPopular ? 'bg-white text-gray-800 hover:bg-gray-100' : 'glass hover:bg-white/10'} transition-all duration-300`}
                        >
                            {item.buttonText}
                        </button>
                        <div className='mt-6 flex flex-col'>
                            {item.features.map((feature, index) => (
                                <div key={index} className='flex items-center gap-2 py-2'>
                                    <div className='rounded-full glass border-0 p-1'>
                                        <CheckIcon className='size-3 text-white' strokeWidth={3} />
                                    </div>
                                    <p>{feature}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Checkout Modal */}
            <CheckoutModal
                isOpen={showCheckout}
                onClose={() => setShowCheckout(false)}
                onSuccess={handleCheckoutSuccess}
            />
        </section>
    );
}