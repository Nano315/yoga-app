import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { expect } from '@jest/globals';
import { SessionService } from '../core/service/session.service';
import { customJwtInterceptorFn } from './customJwtInterceptorFn';

// Intégration : intercepteur + vrai SessionService + vrai HttpClient (seul le serveur est simulé)
describe('customJwtInterceptorFn (intégration)', () => {
  it('ajoute le token Bearer quand l\'utilisateur est connecté', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([customJwtInterceptorFn])), provideHttpClientTesting()],
    });
    TestBed.inject(SessionService).logIn({
      token: 'mon-token', type: 'Bearer', id: 1, username: 'yoga@studio.com',
      firstName: 'Admin', lastName: 'Admin', admin: true,
    });
    const httpMock = TestBed.inject(HttpTestingController);

    TestBed.inject(HttpClient).get('/api/test').subscribe();

    expect(httpMock.expectOne('/api/test').request.headers.get('Authorization')).toBe('Bearer mon-token');
  });
});
