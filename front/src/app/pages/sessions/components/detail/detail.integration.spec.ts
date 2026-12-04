import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { expect, jest } from '@jest/globals';
import { SessionService } from '../../../../core/service/session.service';
import { DetailComponent } from './detail.component';

// Intégration : DetailComponent + vrais SessionApiService / TeacherService / SessionService / HttpClient + template.
describe('Informations session (intégration)', () => {
  let fixture: ComponentFixture<DetailComponent>;
  let httpMock: HttpTestingController;
  let router: Router;

  const deleteButton = (): HTMLButtonElement | undefined =>
    Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>)
      .find((button: HTMLButtonElement) => button.textContent?.includes('Delete'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } },
      ],
    }).compileComponents();

    TestBed.inject(SessionService).logIn({
      token: 'jwt', type: 'Bearer', id: 1, username: 'yoga@studio.com',
      firstName: 'Admin', lastName: 'Admin', admin: true,
    });
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(DetailComponent);
    fixture.detectChanges();
    httpMock.expectOne('api/session/1').flush({
      id: 1, name: 'yoga du matin', description: 'Réveil en douceur',
      date: '2026-12-01', teacher_id: 3, users: [5, 6],
    });
    httpMock.expectOne('api/teacher/3').flush({ id: 3, firstName: 'Margot', lastName: 'Delahaye' });
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('affiche correctement les informations de la session', () => {
    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain('Yoga Du Matin');
    expect(text).toContain('Margot DELAHAYE');
    expect(text).toContain('2 attendees');
    expect(text).toContain('Réveil en douceur');
  });

  it('un admin voit le bouton Delete', () => {
    expect(deleteButton()).toBeDefined();
  });

  it('la session est supprimée via le bouton Delete', () => {
    deleteButton()?.click();

    const req = httpMock.expectOne('api/session/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    expect(router.navigate).toHaveBeenCalledWith(['sessions']);
  });
});
