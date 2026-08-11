import { Check } from 'lucide-react';
import Title from './Title';
import { motion } from 'framer-motion';

const plans = [
    {
        name: 'Starter',
        price: 'Free',
       
        description: 'For solo creators who want fast video ads.',
        features: [
            'Up to 5 video generations',
            'AI-powered script & storyboarding',
            'Basic music and captions',
        ],
        button: 'Choose Starter',
    },
    {
        name: 'Growth',
        price: '$79',
        period: 'per month',
        description: 'For growing brands with regular campaigns.',
        features: [
            'Up to 20 video generations',
            'Custom branding & voice prompts',
            'Priority render queue',
        ],
        button: 'Choose Growth',
        featured: true,
    },
    {
        name: 'Scale',
        price: '$99',
        period: 'per month',
        description: 'For agencies and advanced creators.',
        features: [
            'Unlimited video generations',
            'Advanced analytics & presets',
            'Dedicated support',
        ],
        button: 'Choose Scale',
    },
];

export default function Pricing() {
    return (
        <section id="pricing" className="py-20 bg-white/3 border-t border-white/6">
            <div className="max-w-6xl mx-auto px-4">

                <Title
                    title="Pricing"
                    heading="Pricing Plans"
                    description="Our Pricing Plans are simple, transparent and flexible. Choose the plan that best suits your needs."
                />

                <div className="grid gap-6 md:grid-cols-3">
                    {plans.map((plan) => (
                        <motion.div
                            key={plan.name}
                            className={`rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/10 transition hover:-translate-y-1 hover:border-indigo-400/40 ${plan.featured ? 'ring-2 ring-indigo-400/20' : ''}`}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5 }}
                        >
                            {plan.featured && (
                                <div className="mb-4 inline-flex rounded-full bg-indigo-500/15 px-4 py-1 text-sm font-semibold text-indigo-200">
                                    Most popular
                                </div>
                            )}

                            <div className="mb-6">
                                <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
                                <p className="mt-3 text-sm text-gray-400">{plan.description}</p>
                            </div>

                            <div className="mb-8 flex items-end gap-2">
                                <span className="text-4xl font-bold text-white">{plan.price}</span>
                                <span className="pb-1 text-sm text-gray-400">{plan.period}</span>
                            </div>

                            <ul className="mb-8 space-y-4">
                                {plan.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-3 text-sm text-gray-200">
                                        <Check className="size-4 mt-1 text-indigo-400" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <button className={`w-full rounded-2xl py-3 text-sm font-semibold transition ${plan.featured ? 'bg-indigo-500 text-white hover:bg-indigo-400' : 'bg-white/10 text-white hover:bg-white/15'}`}>
                                {plan.button}
                            </button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};