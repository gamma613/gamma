import { cn } from '@/lib/utils';
import { H1 } from '../Headings';
import { PageControls } from '../PageControls';
import { VIEWPORT_PADDING_CN } from './config';

// ----------------------------------------------------------------------

type Props = React.PropsWithChildren & {
  /** Optional page title to be displayed */
  title?: string;
  /** Optional custom class names (e.g. for adjusting max-w) */
  className?: string;
};

export function PageWrapper({ children, className, title }: Props) {
  return (
    <div
      data-id="page-wrapper"
      className={cn(
        'mx-auto max-w-3xl bg-background/75 rounded-xl',
        VIEWPORT_PADDING_CN.x,
        'pt-4 sm:pt-5 lg:pt-6 pb-12',
        className
      )}
    >
      <PageControls />
      {title && <H1>{title}</H1>}
      {children}
    </div>
  );
}
