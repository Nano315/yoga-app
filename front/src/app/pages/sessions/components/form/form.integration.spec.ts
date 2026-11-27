import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { expect } from '@jest/globals';
import { SessionService } from '../../../../core/service/session.service';
import { FormComponent } from './form.component';

// Intégration : FormComponent + vrais SessionApiService / TeacherService / SessionService / HttpClient + template.
describe('Création / modification de session (intégration)', () => {
  let fixture: ComponentFixture<FormComponent>;
  let httpMock: HttpTestingController;
  let router: Router;

  const fillInput = (controlName: string, value: string): void => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector(`[formControlName="${controlName}"]`);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  const saveButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button[type="submit"]');

  /** Rend le formulaire en simulant l'URL courante (création ou modification). */
  const render = async (url: string): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [FormComponent],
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
    jest.spyOn(router, 'url', 'get').mockReturnValue(url);

    fixture = TestBed.createComponent(FormComponent);
    fixture.detectChanges();
  };

  afterEach(() => httpMock.verify());

  describe('création', () => {
    beforeEach(async () => {
      await render('/sessions/create');
      httpMock.expectOne('api/teacher').flush([{ id: 2, firstName: 'Hélène', lastName: 'THIERCELIN' }]);
      fixture.detectChanges();
    });

    it('la session est créée avec les valeurs saisies', () => {
      fillInput('name', 'Yoga du matin');
      fillInput('date', '2026-12-01');
      fillInput('description', 'Réveil en douceur');
      fixture.componentInstance.sessionForm?.get('teacher_id')?.setValue(2);
      fixture.detectChanges();

      saveButton().click();
      const req = httpMock.expectOne('api/session');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        name: 'Yoga du matin', date: '2026-12-01', teacher_id: 2, description: 'Réveil en douceur',
      });
      req.flush({ id: 10 });

      expect(router.navigate).toHaveBeenCalledWith(['sessions']);
    });

    it('le bouton Save est désactivé si un champ obligatoire est vide', () => {
      fillInput('name', 'Yoga du matin');

      expect(saveButton().disabled).toBe(true);
    });
  });

  describe('modification', () => {
    beforeEach(async () => {
      await render('/sessions/update/1');
      httpMock.expectOne('api/session/1').flush({
        id: 1, name: 'Yoga du matin', date: '2026-12-01T00:00:00.000+00:00',
        teacher_id: 2, description: 'Réveil en douceur', users: [],
      });
      // Le formulaire (et donc la liste des professeurs) n'apparaît qu'une fois la session reçue
      fixture.detectChanges();
      httpMock.expectOne('api/teacher').flush([{ id: 2, firstName: 'Hélène', lastName: 'THIERCELIN' }]);
      fixture.detectChanges();
    });

    it('la session est modifiée avec les nouvelles valeurs', () => {
      fillInput('name', 'Yoga du soir');

      saveButton().click();
      const req = httpMock.expectOne('api/session/1');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body.name).toBe('Yoga du soir');
      req.flush({ id: 1 });

      expect(router.navigate).toHaveBeenCalledWith(['sessions']);
    });

    it('le bouton Save est désactivé si on vide un champ obligatoire', () => {
      fillInput('name', '');

      expect(saveButton().disabled).toBe(true);
    });
  });
});
