import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/nextjs-vite';
import '@fortawesome/fontawesome-svg-core/styles.css';
import { useEffect } from 'react';
import { monoFonts, sansFonts } from '../src/theme/fonts';
import '../src/theme/styles/app.css';

// ----------------------------------------------------------------------

const fontVars = [
  ...Object.values(sansFonts).map((f) => f.variable),
  ...Object.values(monoFonts).map((f) => f.variable),
];

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [
    (Story) => {
      useEffect(() => {
        // Matches <html lang="en" className={cn('font-sans', fontVars)}>
        document.documentElement.classList.add('font-sans', ...fontVars);
        document.body.classList.add('antialiased');
      }, []);

      return <Story />;
    },
  ],
  parameters: {
    backgrounds: {
      disable: true, // Lets your CSS --background token control the canvas
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  tags: ['autodocs'],
});
