import { TestBed } from '@angular/core/testing';
import { expect } from '@jest/globals';
import { SessionService } from './session.service';

describe('SessionService (unitaire)', () => {
  let service: SessionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SessionService);
  });

  it('logIn connecte l\'utilisateur', () => {
    service.logIn({
      token: 'jwt', type: 'Bearer', id: 1, username: 'yoga@studio.com',
      firstName: 'Admin', lastName: 'Admin', admin: true,
    });

    expect(service.isLogged).toBe(true);
    expect(service.sessionInformation?.id).toBe(1);
  });

  it('logOut déconnecte l\'utilisateur', () => {
    let logged = true;
    service.$isLogged().subscribe((value: boolean) => (logged = value));

    service.logOut();

    expect(service.isLogged).toBe(false);
    expect(service.sessionInformation).toBeUndefined();
    expect(logged).toBe(false);
  });
});
