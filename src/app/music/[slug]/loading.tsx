import { PageWrapper } from '@/components';

// ----------------------------------------------------------------------

export default function MusicItemLoading() {
  return (
    <PageWrapper>
      <div aria-busy="true" aria-label="Loading track details">
        {/* Back button placeholder */}
        <div className="mb-4 h-8 w-28 animate-pulse rounded-md bg-muted/60" />

        {/* Title placeholder */}
        <div className="h-8 w-2/3 max-w-md animate-pulse rounded-md bg-muted/60" />

        <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row">
          {/* Artwork placeholder */}
          <div className="aspect-square w-full animate-pulse rounded-lg bg-muted/60 sm:w-1/2 sm:max-w-[400px]" />

          {/* Actions + metadata table placeholder */}
          <div className="w-full min-w-0 space-y-3 sm:flex-1">
            <div className="my-5 flex gap-2">
              <div className="h-9 w-24 animate-pulse rounded-md bg-muted/60" />
              <div className="h-9 w-24 animate-pulse rounded-md bg-muted/60" />
            </div>
            <div className="space-y-2.5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-6 w-full animate-pulse rounded-sm bg-muted/50" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
