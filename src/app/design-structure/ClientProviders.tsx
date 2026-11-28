import '@/app/fontawesome';
import { HeaderProvider } from '@/app/design-structure/header';
import {
  NavigationProgressBar,
  NavigationProgressProvider,
  PageCollapseProvider,
  TooltipProvider,
} from '@/components';
import { PlayerProvider } from '@/modules/player';
import { GoogleAnalytics } from './GoogleAnalytics';

// ----------------------------------------------------------------------

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <NavigationProgressProvider>
      <NavigationProgressBar />
      <TooltipProvider>
        <PageCollapseProvider>
          <HeaderProvider>
            <PlayerProvider>
              <GoogleAnalytics />
              {children}
            </PlayerProvider>
          </HeaderProvider>
        </PageCollapseProvider>
      </TooltipProvider>
    </NavigationProgressProvider>
  );
}
