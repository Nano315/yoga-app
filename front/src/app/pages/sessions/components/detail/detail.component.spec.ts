import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { expect } from '@jest/globals';
import { of } from 'rxjs';
import { SessionApiService } from '../../../../core/service/session-api.service';
import { SessionService } from '../../../../core/service/session.service';
import { TeacherService } from '../../../../core/service/teacher.service';
import { DetailComponent } from './detail.component';

describe('DetailComponent (unitaire)', () => {
  let component: DetailComponent;
  let fixture: ComponentFixture<DetailComponent>;

  const session = (users: number[]) => ({
    id: 1, name: 'Yoga', description: 'Séance', date: new Date(), teacher_id: 3, users,
  });

  const sessionApiService = { detail: jest.fn(), participate: jest.fn(), unParticipate: jest.fn() };
  const teacherService = { detail: jest.fn(() => of({ id: 3, firstName: 'Margot', lastName: 'DELAHAYE' })) };
  const sessionService = { sessionInformation: { id: 2, admin: false } };

  beforeEach(async () => {
    sessionApiService.detail.mockReturnValue(of(session([])));
    await TestBed.configureTestingModule({
      imports: [DetailComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } },
        { provide: SessionApiService, useValue: sessionApiService },
        { provide: TeacherService, useValue: teacherService },
        { provide: SessionService, useValue: sessionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('participate inscrit l\'utilisateur puis recharge la session', () => {
    sessionApiService.participate.mockReturnValue(of(undefined));
    sessionApiService.detail.mockReturnValue(of(session([2])));

    component.participate();

    expect(sessionApiService.participate).toHaveBeenCalledWith('1', '2');
    expect(component.isParticipate).toBe(true);
  });

  it('unParticipate désinscrit l\'utilisateur puis recharge la session', () => {
    sessionApiService.unParticipate.mockReturnValue(of(undefined));
    sessionApiService.detail.mockReturnValue(of(session([])));

    component.unParticipate();

    expect(sessionApiService.unParticipate).toHaveBeenCalledWith('1', '2');
    expect(component.isParticipate).toBe(false);
  });

  it('back revient à la page précédente', () => {
    const backSpy = jest.spyOn(window.history, 'back').mockImplementation(() => undefined);

    component.back();

    expect(backSpy).toHaveBeenCalled();
  });
});
