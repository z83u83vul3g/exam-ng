import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection, provideCheckNoChangesConfig, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes), provideClientHydration(withEventReplay()),
    ...(isDevMode() ? [provideCheckNoChangesConfig({exhaustive: true, interval: 1000})] : [])
  ]
};
