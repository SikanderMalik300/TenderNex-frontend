// src/lib/api.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface Tender {
  title: string;
  document_price: string;
  closing_date: string | { $date: { $numberLong: string } };
}

export interface StatsResponse {
  message: string;
  data: {
    tenders: Tender[];
    active_tenders: number;
    active_tender_sources: number;
    closing_soon_tenders: number;
  };
}

/**
 * Normalize the closing date from various formats
 */
export function normalizeClosingDate(date: string | { $date: { $numberLong: string } }): string {
  if (typeof date === 'string') {
    return new Date(date).toLocaleDateString('en-MY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
  
  // Handle MongoDB extended JSON format
  if (date.$date && date.$date.$numberLong) {
    const timestamp = parseInt(date.$date.$numberLong);
    return new Date(timestamp).toLocaleDateString('en-MY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
  
  return 'N/A';
}

/**
 * Calculate days until closing
 */
export function daysUntilClosing(date: string | { $date: { $numberLong: string } }): number {
  let closingDate: Date;
  
  if (typeof date === 'string') {
    closingDate = new Date(date);
  } else if (date.$date && date.$date.$numberLong) {
    closingDate = new Date(parseInt(date.$date.$numberLong));
  } else {
    return -1;
  }
  
  const today = new Date();
  const diffTime = closingDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
}

/**
 * Fetch stats and tenders from API
 */
export async function fetchStats(): Promise<StatsResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store', // Ensure fresh data on each request
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data: StatsResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch stats:', error);
    throw error;
  }
}

/**
 * Format price from API
 */
export function formatPrice(price: string): string {
  // Remove "RM" or "MYR" prefix and clean up
  const cleanPrice = price.replace(/^(RM|MYR)\s*/i, '').trim();
  
  // Try to parse as number
  const numPrice = parseFloat(cleanPrice);
  
  if (isNaN(numPrice)) {
    return price; // Return original if can't parse
  }
  
  return `RM ${numPrice.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export async function fetchAllTenders(page: number = 1, perPage: number = 9, token: string) {
  const response = await fetch(
    `${API_BASE_URL}/get_all_tenders?page=${page}&per_page=${perPage}`,
    {
      headers: {
        'Token': token,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch tenders');
  }

  return await response.json();
}