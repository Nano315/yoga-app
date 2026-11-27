import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router, provideRouter } from '@angular/router';
import { expect } from '@jest/globals';
import { RegisterComponent } from './register.component';

// Intégration : RegisterComponent + vrai AuthService / HttpClient + template.
describe('Register (intégration)', () => {
  let fixture: ComponentFixture<RegisterComponent>;
  let httpMock: HttpTestingController;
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
      imports: [RegisterComponent],
      providers: [provideRouter([]), provideNoopAnimations(), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('la création de compte envoie le formulaire et redirige vers /login', () => {
    fillInput('firstName', 'John');
    fillInput('lastName', 'Doe');
    fillInput('email', 'new@test.com');
    fillInput('password', 'password');

    submitButton().click();
    const req = httpMock.expectOne('/api/auth/register');
    expect(req.request.body).toEqual({
      email: 'new@test.com', firstName: 'John', lastName: 'Doe', password: 'password',
    });
    req.flush(null);

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('le bouton Submit est désactivé si un champ obligatoire est vide', () => {
    fillInput('firstName', 'John');
    fillInput('email', 'new@test.com');
    fillInput('password', 'password');

    expect(submitButton().disabled).toBe(true);
  });
});
