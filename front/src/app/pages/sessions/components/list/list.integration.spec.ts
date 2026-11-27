import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { expect } from '@jest/globals';
import { SessionService } from '../../../../core/service/session.service';
import { ListComponent } from './list.component';

// Intégration : ListComponent + vrais SessionApiService / SessionService / HttpClient + template.
describe('Sessions (intégration)', () => {
  let fixture: ComponentFixture<ListComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListComponent],
      providers: [provideRouter([]), provideNoopAnimations(), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    TestBed.inject(SessionService).logIn({
      token: 'jwt', type: 'Bearer', id: 1, username: 'yoga@studio.com',
      firstName: 'Admin', lastName: 'Admin', admin: true,
    });
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ListComponent);
    fixture.detectChanges();

    httpMock.expectOne('api/session').flush([
      { id: 1, name: 'Yoga du matin', description: 'Réveil en douceur', date: '2026-12-01', teacher_id: 1, users: [] },
    ]);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('affiche la liste des sessions', () => {
    expect(fixture.nativeElement.textContent).toContain('Yoga du matin');
    expect(fixture.nativeElement.textContent).toContain('Réveil en douceur');
  });

  it('un admin voit les boutons Create et Detail', () => {
    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain('Create');
    expect(text).toContain('Detail');
  });
});
