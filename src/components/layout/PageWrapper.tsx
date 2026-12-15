import { cn } from '@/lib/utils';
import { ContentLevelHeading, ContentLevelProvider } from '../Headings/content-level';
import { VIEWPORT_PADDING_CN } from './config';

// ----------------------------------------------------------------------

type Props = React.PropsWithChildren & {
  /** Optional custom class names (e.g. for adjusting max-w) */
  className?: string;
  /** Optional page title to be displayed */
  title?: string;
};

/** Creates standard spacing for a page, with optional title. */
export function PageWrapper({ children, className, title }: Props) {
  return (
    <div
      data-id="page-wrapper"
      className={cn(
        'mx-auto max-w-3xl bg-background/75 rounded-xl',
        VIEWPORT_PADDING_CN.b,
        VIEWPORT_PADDING_CN.t,
        VIEWPORT_PADDING_CN.x,
        className
      )}
    >
      {(title && (
        <>
          <ContentLevelHeading gutterBottom>{title}</ContentLevelHeading>
          <ContentLevelProvider>{children}</ContentLevelProvider>
        </>
      )) ||
        children}
    </div>
  );
}
