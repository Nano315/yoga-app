import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { expect } from '@jest/globals';
import { AppComponent } from './app.component';
import { routes } from './app.routes';
import { SessionService } from './core/service/session.service';

// Intégration : barre de navigation (AppComponent) + vrai SessionService.
describe('Logout (intégration)', () => {
  it('Logout déconnecte l\'utilisateur et réaffiche le lien Login', async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), provideNoopAnimations(), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const sessionService = TestBed.inject(SessionService);
    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    sessionService.logIn({
      token: 'jwt', type: 'Bearer', id: 1, username: 'user@test.com',
      firstName: 'John', lastName: 'Doe', admin: false,
    });
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const logout: HTMLElement = Array.from(fixture.nativeElement.querySelectorAll('span.link') as NodeListOf<HTMLElement>)
      .find((span: HTMLElement) => span.textContent?.includes('Logout'))!;
    logout.click();
    fixture.detectChanges();

    expect(sessionService.isLogged).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['']);
    expect(fixture.nativeElement.textContent).toContain('Login');
  });
});

// Intégration : vraies routes de l'application + AuthGuard + SessionService.
describe('Routage (intégration)', () => {
  it('un visiteur non connecté qui demande /sessions est redirigé vers /login', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideNoopAnimations(), provideHttpClient(), provideHttpClientTesting()],
    });
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/sessions');

    expect(TestBed.inject(Router).url).toBe('/login');
  });
});
