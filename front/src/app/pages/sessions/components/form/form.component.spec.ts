import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { expect } from '@jest/globals';
import { of } from 'rxjs';
import { SessionApiService } from '../../../../core/service/session-api.service';
import { SessionService } from '../../../../core/service/session.service';
import { TeacherService } from '../../../../core/service/teacher.service';
import { FormComponent } from './form.component';

describe('FormComponent (unitaire)', () => {
  it('redirige vers /sessions un utilisateur qui n\'est pas admin', async () => {
    await TestBed.configureTestingModule({
      imports: [FormComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({}) } } },
        { provide: SessionApiService, useValue: {} },
        { provide: TeacherService, useValue: { all: () => of([]) } },
        { provide: SessionService, useValue: { sessionInformation: { admin: false } } },
      ],
    }).compileComponents();
    const router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(FormComponent);
    fixture.detectChanges();

    expect(router.navigate).toHaveBeenCalledWith(['/sessions']);
  });
});
