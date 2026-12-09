import '@/lib/fontawesome';
import {
  NavigationProgressBar,
  NavigationProgressProvider,
  PageCollapseProvider,
  TooltipProvider,
  VisualizerSettingsProvider,
} from '@/components';
import { HeaderProvider } from '@/design-structure/header';
import { AuthModalProvider } from '@/modules/auth/components/AuthModalProvider';
import { FavouritesProvider } from '@/modules/favourites';
import { PlayerProvider } from '@/modules/player';
import { GoogleAnalytics } from './GoogleAnalytics';

// ----------------------------------------------------------------------

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <NavigationProgressProvider>
      <NavigationProgressBar />
      <TooltipProvider>
        <PageCollapseProvider>
          <VisualizerSettingsProvider>
            <AuthModalProvider>
              <FavouritesProvider>
                <HeaderProvider>
                  <PlayerProvider>
                    <GoogleAnalytics />
                    {children}
                  </PlayerProvider>
                </HeaderProvider>
              </FavouritesProvider>
            </AuthModalProvider>
          </VisualizerSettingsProvider>
        </PageCollapseProvider>
      </TooltipProvider>
    </NavigationProgressProvider>
  );
}
