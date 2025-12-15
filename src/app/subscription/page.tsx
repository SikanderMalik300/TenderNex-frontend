'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { Check, Loader2, Crown, Zap, Building2, AlertCircle, Star, TrendingUp, ArrowLeft } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface Plan {
  id: '6m' | '12m' | '3y';
  name: string;
  duration: string;
  price: number;
  period: string;
  icon: LucideIcon;
  popular?: boolean;
  savings?: string;
  features: string[];
}

const plans: Plan[] = [
  {
    id: '6m',
    name: '6 Months',
    duration: '6 months',
    price: 299,
    period: 'per 6 months',
    icon: Zap,
    features: [
      'Access to all tender sources',
      'Daily email notifications',
      'Advanced search & filters',
      'Source selection preferences',
      'Mobile responsive dashboard',
      'Email support',
    ],
  },
  {
    id: '12m',
    name: '12 Months',
    duration: '12 months',
    price: 499,
    period: 'per year',
    icon: Crown,
    popular: true,
    savings: 'Save 17%',
    features: [
      'Everything in 6 Months',
      'Priority customer support',
      'Unlimited tender views',
      'Export tender data to Excel',
      'Custom email alerts',
      'Quarterly business insights',
    ],
  },
  {
    id: '3y',
    name: '3 Years',
    duration: '3 years',
    price: 1199,
    period: 'per 3 years',
    icon: Building2,
    savings: 'Save 33%',
    features: [
      'Everything in 12 Months',
      'Custom tender alerts',
      'API access (coming soon)',
      'Advanced analytics & reporting',
      '24/7 priority support',
    ],
  },
];

export default function SubscriptionPage() {
  const router = useRouter();
  const { token, isLoading: authLoading } = useAuth();
  const { subscription, loading, error, subscribe, openCustomerPortal } = useSubscription();

  useEffect(() => {
    if (!authLoading && !token) {
      router.push('/login');
    }
  }, [token, authLoading, router]);

  const handleSubscribe = async (planId: '6m' | '12m' | '3y') => {
    await subscribe(planId);
  };

  if (authLoading || !token) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />

      <main className="max-w-6xl mx-auto px-6 py-8 pt-24">
        {/* Back Button */}
        <button
          onClick={() => router.push('/dashboard')}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-full mb-4">
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold">TRANSPARENT PRICING</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Subscription & Billing</h1>
          <p className="text-sm text-gray-600">
            All plans include full platform access with no hidden fees
          </p>
        </div>

        {/* Current Subscription Status */}
        {subscription?.subscribed && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-green-900">Active Subscription</p>
                <p className="text-xs text-green-700 mt-1">
                  You have an active subscription. Manage your billing from the customer portal.
                </p>
              </div>
            </div>
            <button
              onClick={openCustomerPortal}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex-shrink-0"
            >
              {loading ? 'Loading...' : 'Manage Billing'}
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-red-900 mb-1">Error</h3>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Plans Grid */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {plans.map((plan) => {
            const Icon = plan.icon;

            return (
              <div
                key={plan.id}
                className={`relative rounded-xl border bg-white overflow-hidden transition-all duration-300 hover:shadow-2xl ${
                  plan.popular
                    ? 'border-blue-600 shadow-xl lg:scale-105'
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
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-3 ${
                      plan.popular ? 'bg-blue-600' : 'bg-gray-100'
                    }`}>
                      <Icon className={`w-6 h-6 ${plan.popular ? 'text-white' : 'text-gray-600'}`} />
                    </div>
                    
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      {plan.name}
                    </h3>
                    
                    {/* Price */}
                    <div className="flex items-baseline gap-1 mb-2">
                      <span className="text-xl text-gray-600">RM</span>
                      <span className="text-4xl font-bold text-gray-900">
                        {plan.price.toLocaleString()}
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
                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={loading || subscription?.subscribed}
                    className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      subscription?.subscribed
                        ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                        : plan.popular
                        ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                        : 'bg-white border-2 border-gray-300 text-gray-900 hover:border-blue-600 hover:text-blue-600'
                    } ${loading ? 'opacity-50' : ''}`}
                  >
                    {subscription?.subscribed 
                      ? 'Already Subscribed' 
                      : loading 
                      ? 'Processing...' 
                      : 'Get Started'}
                  </button>
                </div>

                {/* Hover Effect Border */}
                {!plan.popular && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}