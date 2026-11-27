import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { expect } from '@jest/globals';
import { SessionService } from '../../core/service/session.service';
import { MeComponent } from './me.component';

// Intégration : MeComponent + vrais UserService / SessionService / HttpClient + template.
describe('Account (intégration)', () => {
  it('affiche les informations de l\'utilisateur', async () => {
    await TestBed.configureTestingModule({
      imports: [MeComponent],
      providers: [provideRouter([]), provideNoopAnimations(), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    TestBed.inject(SessionService).logIn({
      token: 'jwt', type: 'Bearer', id: 1, username: 'user@test.com',
      firstName: 'John', lastName: 'Doe', admin: false,
    });
    const httpMock = TestBed.inject(HttpTestingController);

    const fixture = TestBed.createComponent(MeComponent);
    fixture.detectChanges();
    httpMock.expectOne('api/user/1').flush({
      id: 1, email: 'user@test.com', firstName: 'John', lastName: 'Doe', admin: false,
    });
    fixture.detectChanges();

    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain('Name: John DOE');
    expect(text).toContain('Email: user@test.com');
    httpMock.verify();
  });
});
