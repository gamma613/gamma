import { cn } from '@/lib/utils';
import Image from 'next/image';

// ----------------------------------------------------------------------

export function ArtworkWithBlurFill({ className, src }: { className?: string; src: string }) {
  return (
    <div aria-hidden="true" className={cn('relative isolate overflow-hidden', className)}>
      <Image
        fill
        src={src}
        alt=""
        aria-hidden="true"
        sizes="(max-width: 639px) 100vw, 400px"
        unoptimized
        className="scale-110 object-cover opacity-60 blur-2xl"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-background/25" />
      <Image
        width={400}
        height={400}
        src={src}
        alt=""
        unoptimized
        className="relative z-10 mx-auto block h-auto w-full max-w-[400px]"
      />
    </div>
  );
}
