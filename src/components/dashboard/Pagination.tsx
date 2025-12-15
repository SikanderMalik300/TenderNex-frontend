'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Pagination as PaginationType } from '@/hooks/useTenders';

interface PaginationProps {
  pagination: PaginationType;
  currentPage: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({ pagination, currentPage, onPageChange, disabled = false }: PaginationProps) {
  if (pagination.last_page <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = window.innerWidth < 640 ? 3 : 5; // 3 on mobile, 5 on desktop

    if (pagination.last_page <= maxVisible) {
      for (let i = 1; i <= pagination.last_page; i++) {
        pages.push(i);
      }
    } else if (currentPage <= 2) {
      for (let i = 1; i <= maxVisible; i++) {
        pages.push(i);
      }
    } else if (currentPage >= pagination.last_page - 1) {
      for (let i = pagination.last_page - (maxVisible - 1); i <= pagination.last_page; i++) {
        pages.push(i);
      }
    } else {
      const half = Math.floor(maxVisible / 2);
      for (let i = currentPage - half; i <= currentPage + half; i++) {
        pages.push(i);
      }
    }

    return pages;
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
          Showing <span className="font-semibold">{pagination.from}</span> to{' '}
          <span className="font-semibold">{pagination.to}</span> of{' '}
          <span className="font-semibold">{pagination.total}</span> tenders
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1 || disabled}
            className="px-3 sm:px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 sm:gap-2 text-gray-700"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden xs:inline text-sm">Prev</span>
          </button>

          <div className="flex items-center gap-1">
            {getPageNumbers().map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                disabled={disabled}
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg text-sm font-medium transition-colors disabled:cursor-not-allowed ${
                  currentPage === pageNum
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } ${disabled ? 'opacity-50' : ''}`}
              >
                {pageNum}
              </button>
            ))}
          </div>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === pagination.last_page || disabled}
            className="px-3 sm:px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1 sm:gap-2 text-gray-700"
          >
            <span className="hidden xs:inline text-sm">Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}