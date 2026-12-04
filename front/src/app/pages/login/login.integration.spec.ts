import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router, provideRouter } from '@angular/router';
import { expect, jest } from '@jest/globals';
import { SessionService } from '../../core/service/session.service';
import { LoginComponent } from './login.component';

// Intégration : LoginComponent + vrais AuthService / SessionService / HttpClient + template.
// Seul le serveur est simulé avec HttpTestingController.
describe('Login (intégration)', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let httpMock: HttpTestingController;
  let sessionService: SessionService;
  let router: Router;

  const fillInput = (controlName: string, value: string): void => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector(`input[formControlName="${controlName}"]`);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  const submitButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button[type="submit"]');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), provideNoopAnimations(), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    httpMock = TestBed.inject(HttpTestingController);
    sessionService = TestBed.inject(SessionService);
    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('la connexion connecte l\'utilisateur et redirige vers /sessions', () => {
    fillInput('email', 'yoga@studio.com');
    fillInput('password', 'test!1234');

    submitButton().click();
    httpMock.expectOne('/api/auth/login').flush({
      token: 'jwt', type: 'Bearer', id: 1, username: 'yoga@studio.com',
      firstName: 'Admin', lastName: 'Admin', admin: true,
    });

    expect(sessionService.isLogged).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['/sessions']);
  });

  it('un mauvais login / mot de passe affiche un message d\'erreur', () => {
    fillInput('email', 'yoga@studio.com');
    fillInput('password', 'mauvais');

    submitButton().click();
    httpMock.expectOne('/api/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.error').textContent).toContain('An error occurred');
    expect(sessionService.isLogged).toBe(false);
  });

  it('le bouton Submit est désactivé si un champ obligatoire est vide', () => {
    fillInput('email', 'yoga@studio.com');

    expect(submitButton().disabled).toBe(true);
  });
});
