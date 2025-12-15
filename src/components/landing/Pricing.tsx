'use client';

import React from 'react';
import { Check, Star, TrendingUp } from 'lucide-react';
import { Button } from '../ui/Button';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export const Pricing: React.FC = () => {
  const router = useRouter();
  const { token } = useAuth();

  const handleGetStarted = () => {
    // ✅ If user is logged in, go to subscription page
    // ✅ If user is NOT logged in, go to signup page
    if (token) {
      router.push('/subscription');
    } else {
      router.push('/signup');
    }
  };

  const plans = [
    {
      name: "6 Months",
      price: "299",
      period: "per 6 months",
      features: [
        "Access to all tender sources",
        "Daily email notifications",
        "Advanced search & filters",
        "Source selection preferences",
        "Mobile responsive dashboard",
        "Email support"
      ],
      popular: false
    },
    {
      name: "12 Months",
      price: "499",
      period: "per year",
      savings: "Save 17%",
      popular: true,
      features: [
        "Everything in 6 Months",
        "Priority customer support",
        "Unlimited tender views",
        "Export tender data to Excel",
        "Custom email alerts",
        "Quarterly business insights"
      ]
    },
    {
      name: "3 Years",
      price: "1,199",
      period: "per 3 years",
      savings: "Save 33%",
      features: [
        "Everything in 12 Months",
        "Custom tender alerts",
        "API access (coming soon)",
        "Advanced analytics & reporting",
        "24/7 priority support"
      ],
      popular: false
    }
  ];

  return (
    <section id="pricing" className="py-16 px-6 lg:px-8 bg-white min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-full mb-4">
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold">TRANSPARENT PRICING</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-gray-900 mb-3">
            Choose Your Plan
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
            All plans include full platform access with no hidden fees
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid lg:grid-cols-3 gap-6 mb-10">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative rounded-lg border bg-white overflow-hidden transition-all duration-300 hover:shadow-2xl ${
                plan.popular
                  ? 'border-blue-600 shadow-xl scale-105 lg:scale-110'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-center py-2.5">
                  <div className="flex items-center justify-center gap-1.5">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="text-xs font-bold">MOST POPULAR</span>
                  </div>
                </div>
              )}

              {/* Card Content */}
              <div className={`p-6 ${plan.popular ? 'pt-12' : ''}`}>
                {/* Header */}
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {plan.name}
                  </h3>
                  
                  {/* Price */}
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-xl text-gray-600">RM</span>
                    <span className="text-4xl font-bold text-gray-900">
                      {plan.price}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">{plan.period}</p>

                  {/* Savings Badge */}
                  {plan.savings && (
                    <div className="inline-flex items-center gap-1 mt-3 px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                      <TrendingUp className="w-3 h-3" />
                      {plan.savings}
                    </div>
                  )}
                </div>

                {/* Divider */}
                <div className="border-t border-gray-200 mb-6"></div>

                {/* Features List */}
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        plan.popular ? 'bg-blue-100' : 'bg-gray-100'
                      }`}>
                        <Check className={`w-3 h-3 ${
                          plan.popular ? 'text-blue-600' : 'text-gray-700'
                        }`} />
                      </div>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <Button
                  variant={plan.popular ? 'primary' : 'outline'}
                  size="md"
                  className="w-full"
                  onClick={handleGetStarted}
                >
                  {token ? 'Subscribe Now' : 'Get Started'}
                </Button>
              </div>

              {/* Hover Effect Border */}
              {!plan.popular && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 scale-x-0 hover:scale-x-100 transition-transform duration-300"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};