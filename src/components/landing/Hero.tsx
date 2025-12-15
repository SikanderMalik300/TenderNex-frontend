'use client';

import React from 'react';
import { ArrowRight, FileText, Search, Bell, TrendingUp } from 'lucide-react';
import { Button } from '../ui/Button';
import { useRouter } from 'next/navigation';

export const Hero: React.FC = () => {
  const router = useRouter();

  const handleGetStarted = () => {
    router.push('/signup');
  };

  const handleViewDemo = () => {
    document.getElementById('tenders')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative pt-14 pb-12 px-6 lg:px-8 bg-white min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto w-full">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Left Content */}
          <div>
            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-gray-900 mb-4 leading-tight tracking-tight">
              Malaysia Tender Notification
              <span className="block">Hub</span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-gray-600 mb-6 leading-relaxed">
              Stay ahead with real-time tender notifications from government agencies and
              corporations across Malaysia
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <Button variant="primary" size="lg" className="group" onClick={handleGetStarted}>
                Get Started
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button variant="outline" size="lg" onClick={handleViewDemo}>
                View Demo
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center gap-6 text-xs text-gray-500">
              <div>
                <span className="font-semibold text-gray-900">Daily</span> Updates
              </div>
              <div className="w-px h-4 bg-gray-300"></div>
              <div>
                <span className="font-semibold text-gray-900">500+</span> Users
              </div>
            </div>
          </div>

          {/* Right Visual - Platform Mockup */}
          <div className="relative">
            {/* Main Card - Dashboard Preview */}
            <div className="relative bg-white rounded-lg border border-gray-200 shadow-2xl p-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-gray-900 text-sm">TenderNex</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-gray-100 rounded-full"></div>
                </div>
              </div>

              {/* Search Bar */}
              <div className="mb-4">
                <div className="flex items-center gap-2 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded">
                  <Search className="w-4 h-4 text-gray-400" />
                  <span className="text-xs text-gray-400">Search tenders...</span>
                </div>
              </div>

              {/* Tender Cards Preview */}
              <div className="space-y-2.5">
                {/* Tender Card 1 */}
                <div className="p-3 bg-gradient-to-r from-blue-50 to-blue-100/50 rounded border border-blue-200">
                  <div className="flex items-start gap-2.5 mb-1.5">
                    <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center flex-shrink-0">
                      <FileText className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-semibold text-gray-900 truncate">
                        Infrastructure Development Project
                      </h3>
                      <p className="text-[10px] text-gray-600">Federal Government</p>
                    </div>
                    <Bell className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-gray-600">
                    <span>RM 5M</span>
                    <span>•</span>
                    <span>Closes Nov 15</span>
                  </div>
                </div>

                {/* Tender Card 2 */}
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="flex items-start gap-2.5 mb-1.5">
                    <div className="w-7 h-7 bg-gray-900 rounded flex items-center justify-center flex-shrink-0">
                      <FileText className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-semibold text-gray-900 truncate">
                        ICT Equipment Supply
                      </h3>
                      <p className="text-[10px] text-gray-600">Ministry of Education</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-gray-600">
                    <span>RM 2.5M</span>
                    <span>•</span>
                    <span>Closes Nov 20</span>
                  </div>
                </div>

                {/* Tender Card 3 */}
                <div className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="flex items-start gap-2.5 mb-1.5">
                    <div className="w-7 h-7 bg-gray-900 rounded flex items-center justify-center flex-shrink-0">
                      <FileText className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-semibold text-gray-900 truncate">
                        Road Maintenance Services
                      </h3>
                      <p className="text-[10px] text-gray-600">Public Works Dept</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-gray-600">
                    <span>RM 3.2M</span>
                    <span>•</span>
                    <span>Closes Oct 12</span>
                  </div>
                </div>
              </div>

              {/* Footer Stats */}
              <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-1.5 text-gray-600">
                  <TrendingUp className="w-3.5 h-3.5 text-green-600" />
                  <span>150+ active tenders</span>
                </div>
                <span className="text-gray-500">Updated daily</span>
              </div>
            </div>

            {/* Floating Elements */}
            <div className="absolute -top-3 -right-3 w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg">
              <Bell className="w-6 h-6 text-white" />
            </div>
            
            <div className="absolute -bottom-3 -left-3 w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center shadow-lg">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};