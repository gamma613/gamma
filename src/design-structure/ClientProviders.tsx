import '@/lib/fontawesome';
import {
  NavigationProgressBar,
  NavigationProgressProvider,
  PageCollapseProvider,
  TooltipProvider,
  VisualizerSettingsProvider,
} from '@/components';
import { HeaderProvider } from '@/design-structure/header';
import { AuthProvider } from '@/modules/auth';
import { AuthModalProvider } from '@/modules/auth/components/AuthModalProvider';
import { CommentsProvider } from '@/modules/comments';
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
            <AuthProvider>
              <AuthModalProvider>
                <FavouritesProvider>
                  <HeaderProvider>
                    <PlayerProvider>
                      <CommentsProvider>
                        <GoogleAnalytics />
                        {children}
                      </CommentsProvider>
                    </PlayerProvider>
                  </HeaderProvider>
                </FavouritesProvider>
              </AuthModalProvider>
            </AuthProvider>
          </VisualizerSettingsProvider>
        </PageCollapseProvider>
      </TooltipProvider>
    </NavigationProgressProvider>
  );
}
