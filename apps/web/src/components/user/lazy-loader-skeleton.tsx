import React from 'react';

const LazyLoaderSkeleton: React.FC = () => {
  const skeletonItems = [1, 2, 3];

  return (
    <section className="w-full max-w-7xl mx-auto px-6 py-10 bg-white animate-pulse">
      {/* Header Skeleton */}
      <div className="flex items-end justify-between mb-8">
        <div>
          {/* Title Skeleton */}
          <div className="h-8 w-48 bg-slate-200 rounded-md mb-2" />
          {/* Subtitle Skeleton */}
          <div className="h-4 w-64 bg-slate-100 rounded-md" />
        </div>
        {/* 'See all' Button Skeleton */}
        <div className="h-10 w-24 bg-slate-200 rounded-xl" />
      </div>

      {/* Cards Container Skeleton */}
      <div className="flex gap-6 overflow-hidden">
        {skeletonItems.map((id) => (
          <div
            key={id}
            className="flex-none w-[85%] md:w-[46%] lg:w-[calc(33.333%-16px)] bg-slate-50/50 rounded-2xl p-3 border border-slate-100 flex flex-col justify-between"
          >
            {/* Image Skeleton with aspect-4/3 */}
            <div className="relative aspect-4/3 rounded-xl bg-slate-200 overflow-hidden" />

            {/* Content Skeleton */}
            <div className="mt-4 px-1 flex-1 flex flex-col justify-between">
              <div>
                {/* Title Lines Skeleton */}
                <div className="h-5 bg-slate-200 rounded-md w-11/12 mb-2" />
                <div className="h-5 bg-slate-200 rounded-md w-2/3" />
                
                {/* Rating Badge Skeleton */}
                <div className="h-5 w-14 bg-slate-100 rounded-md mt-4" />
              </div>

              {/* Price Section Skeleton */}
              <div className="flex items-baseline gap-2 mt-4 pt-3 border-t border-slate-100">
                <div className="h-7 w-16 bg-slate-200 rounded-md" />
                <div className="h-4 w-12 bg-slate-100 rounded-md" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default LazyLoaderSkeleton;