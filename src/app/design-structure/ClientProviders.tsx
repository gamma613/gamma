import '@/app/fontawesome';
import { HeaderProvider } from '@/app/design-structure/header';
import {
  NavigationProgressBar,
  NavigationProgressProvider,
  PageCollapseProvider,
  TooltipProvider,
} from '@/components';
import { AuthModalProvider } from '@/modules/auth/components/auth-modal-provider';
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
        </PageCollapseProvider>
      </TooltipProvider>
    </NavigationProgressProvider>
  );
}
