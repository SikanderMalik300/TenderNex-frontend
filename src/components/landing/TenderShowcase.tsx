'use client';

import React, { useEffect, useState } from 'react';
import { Loader2, AlertCircle, TrendingUp } from 'lucide-react';
import { TenderCard } from './TenderCard';
import { Button } from '../ui/Button';
import { fetchStats, type Tender } from '@/lib/api';

export const TenderShowcase: React.FC = () => {
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTenders() {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetchStats();
        setTenders(response.data.tenders);
      } catch (err) {
        console.error('Error loading tenders:', err);
        setError('Failed to load tenders. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    loadTenders();
  }, []);

  if (loading) {
    return (
      <section id="tenders" className="py-20 px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-100 rounded-full mx-auto mb-6"></div>
            <Loader2 className="w-16 h-16 text-blue-600 animate-spin absolute top-0 left-1/2 -translate-x-1/2" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Latest Tenders</h3>
          <p className="text-sm text-gray-600">Fetching the most recent opportunities for you...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="tenders" className="py-20 px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Unable to Load Tenders</h3>
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">{error}</p>
          <Button 
            variant="primary" 
            size="lg" 
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section id="tenders" className="py-20 px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full mb-6">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wide">Live Opportunities</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl font-semibold text-gray-900 mb-4">
            Latest Tenders
          </h2>
          <p className="text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Real-time updates from verified government and corporate sources across Malaysia
          </p>
        </div>

        {/* Tenders Grid */}
        {tenders.length > 0 ? (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {tenders.map((tender, index) => (
                <TenderCard key={index} tender={tender} />
              ))}
            </div>

     
          </>
        ) : (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Tenders Available</h3>
            <p className="text-sm text-gray-600">Check back soon for new opportunities.</p>
          </div>
        )}
      </div>
    </section>
  );
};