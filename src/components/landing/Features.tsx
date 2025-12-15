'use client';

import React, { useEffect, useState } from 'react';
import { Bell, Search, FileText, Shield, Zap, BarChart } from 'lucide-react';
import { fetchStats } from '@/lib/api';

export const Features: React.FC = () => {
  const [stats, setStats] = useState({
    activeTenders: 0,
    closingSoon: 0,
    activeSources: 0,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const response = await fetchStats();
        setStats({
          activeTenders: response.data.active_tenders,
          closingSoon: response.data.closing_soon_tenders,
          activeSources: response.data.active_tender_sources,
        });
      } catch (error) {
        console.error('Failed to load stats:', error);
        // Keep default values on error
      }
    }

    loadStats();
  }, []);

  const features = [
    {
      icon: Bell,
      title: 'Smart Notifications',
      description: 'Receive instant alerts when new tenders match your criteria',
      iconBg: 'bg-blue-600',
      highlight: '24/7'
    },
    {
      icon: Search,
      title: 'Advanced Search',
      description: 'Find relevant opportunities with powerful filters',
      iconBg: 'bg-gray-900',
      highlight: 'Fast'
    },
    {
      icon: FileText,
      title: 'Complete Details',
      description: 'All tender information in one organized place',
      iconBg: 'bg-blue-600',
      highlight: '100%'
    },
    {
      icon: Shield,
      title: 'Verified Sources',
      description: 'Official government and corporate portals, updated and verified daily',
      iconBg: 'bg-gray-900',
      highlight: `${stats.activeSources}+`
    },
    {
      icon: Zap,
      title: 'Real-Time Updates',
      description: 'Get notified the moment new tenders are published',
      iconBg: 'bg-blue-600',
      highlight: 'Live'
    },
    {
      icon: BarChart,
      title: 'Analytics Dashboard',
      description: 'Track your activity with comprehensive insights',
      iconBg: 'bg-gray-900',
      highlight: 'Pro'
    }
  ];

  return (
    <section id="features" className="py-16 px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full mb-4">
            <Zap className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold">POWERFUL FEATURES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-gray-900 mb-3">
            Everything You Need to Win
          </h2>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
            Comprehensive tools designed to give you a competitive edge in government and corporate tenders
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative bg-white rounded-lg border border-gray-200 p-6 hover:shadow-2xl hover:border-blue-600 hover:-translate-y-1 transition-all duration-300"
            >
              {/* Top Badge */}
              <div className="absolute top-4 right-4 px-2 py-1 bg-gray-100 text-gray-700 text-[10px] font-bold rounded group-hover:bg-blue-100 group-hover:text-blue-700 transition-colors">
                {feature.highlight}
              </div>

              {/* Icon with animated background */}
              <div className="relative mb-5">
                <div className={`absolute inset-0 ${feature.iconBg} rounded-lg blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300`}></div>
                <div className={`relative w-12 h-12 ${feature.iconBg} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
              </div>

              {/* Content */}
              <h3 className="text-base font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {feature.description}
              </p>

              {/* Bottom indicator line */}
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </div>
          ))}
        </div>

        {/* Stats Grid - Now with real data */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-gray-200">
          <div className="text-center p-4 rounded-lg bg-white border border-gray-200 hover:border-blue-600 hover:shadow-lg transition-all duration-300">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {stats.activeTenders || '---'}
            </div>
            <div className="text-xs text-gray-600 font-medium">Active Tenders</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-white border border-gray-200 hover:border-blue-600 hover:shadow-lg transition-all duration-300">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {stats.closingSoon || '---'}
            </div>
            <div className="text-xs text-gray-600 font-medium">Closing Soon</div>
          </div>
          <div className="text-center p-4 rounded-lg bg-white border border-gray-200 hover:border-blue-600 hover:shadow-lg transition-all duration-300">
            <div className="text-3xl font-bold text-blue-600 mb-1">
              {stats.activeSources || '---'}
            </div>
            <div className="text-xs text-gray-600 font-medium">Active Sources</div>
          </div>
        </div>
      </div>
    </section>
  );
};