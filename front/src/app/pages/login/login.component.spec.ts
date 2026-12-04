import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router, provideRouter } from '@angular/router';
import { expect, jest } from '@jest/globals';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../core/service/auth.service';
import { SessionService } from '../../core/service/session.service';
import { LoginComponent } from './login.component';

describe('LoginComponent (unitaire)', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let router: Router;

  const authService = { login: jest.fn() };
  const sessionService = { logIn: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: AuthService, useValue: authService },
        { provide: SessionService, useValue: sessionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();
  });

  it('submit connecte l\'utilisateur et redirige vers /sessions', () => {
    const response = {
      token: 'jwt', type: 'Bearer', id: 1, username: 'yoga@studio.com',
      firstName: 'Admin', lastName: 'Admin', admin: true,
    };
    authService.login.mockReturnValue(of(response));
    component.form.setValue({ email: 'yoga@studio.com', password: 'test!1234' });

    component.submit();

    expect(sessionService.logIn).toHaveBeenCalledWith(response);
    expect(router.navigate).toHaveBeenCalledWith(['/sessions']);
  });

  it('submit passe onError à true quand la connexion échoue', () => {
    authService.login.mockReturnValue(throwError(() => new Error('401')));

    component.submit();

    expect(component.onError).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
