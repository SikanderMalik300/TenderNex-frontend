'use client';

import { Navbar } from '@/components/ui/Navbar';
import { Hero } from '@/components/landing/Hero';
import { Features } from '@/components/landing/Features';
import { TenderShowcase } from '@/components/landing/TenderShowcase';
import { Pricing } from '@/components/landing/Pricing';
import { Footer } from '@/components/landing/Footer';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    const adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
      router.replace('/admin/users');
    }
  }, [router]);
  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero />
      <Features />
      <TenderShowcase />
      <Pricing />
      <Footer />
    </main>
  );
}