import {
  ContentLevelProvider,
  NavigationProgressBar,
  NavigationProgressProvider,
  PageCollapseProvider,
  ToastProvider,
  TooltipProvider,
  VisualizerSettingsProvider,
} from '@/components';
import { HeaderProvider } from '@/design-structure/header';
import '@/lib/fontawesome';
import { AuthProvider } from '@/modules/auth';
import { AuthModalProvider } from '@/modules/auth/components/AuthModalProvider';
import { CommentsProvider } from '@/modules/comments';
import { FavouritesProvider } from '@/modules/favourites';
import { PlayerProvider } from '@/modules/player';

// ----------------------------------------------------------------------

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <NavigationProgressProvider>
      <NavigationProgressBar />
      <TooltipProvider>
        <ToastProvider>
          <PageCollapseProvider>
            <VisualizerSettingsProvider>
              <AuthProvider>
                <AuthModalProvider>
                  <FavouritesProvider>
                    <HeaderProvider>
                      <PlayerProvider>
                        <CommentsProvider>
                          <ContentLevelProvider>{children}</ContentLevelProvider>
                        </CommentsProvider>
                      </PlayerProvider>
                    </HeaderProvider>
                  </FavouritesProvider>
                </AuthModalProvider>
              </AuthProvider>
            </VisualizerSettingsProvider>
          </PageCollapseProvider>
        </ToastProvider>
      </TooltipProvider>
    </NavigationProgressProvider>
  );
}
