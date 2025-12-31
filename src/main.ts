import { enableProdMode, importProvidersFrom } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { IonicModule } from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [
    // Ionic route strategy for proper navigation behavior
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    // Ionic Angular provider for standalone mode
    provideIonicAngular({ mode: 'ios' }),
    // Router with preloading for better UX
    provideRouter(routes, withPreloading(PreloadAllModules)),
    // Import IonicModule for components
    importProvidersFrom(IonicModule.forRoot({ mode: 'ios' }))
  ],
}).catch((err) => console.error(err));
