import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { expect } from '@jest/globals';
import { of } from 'rxjs';
import { SessionService } from '../../core/service/session.service';
import { UserService } from '../../core/service/user.service';
import { MeComponent } from './me.component';

describe('MeComponent (unitaire)', () => {
  let component: MeComponent;
  let fixture: ComponentFixture<MeComponent>;

  const userService = { getById: jest.fn(() => of({ id: 1, email: 'user@test.com' })) };
  const sessionService = { sessionInformation: { id: 1 } };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeComponent],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: UserService, useValue: userService },
        { provide: SessionService, useValue: sessionService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('charge l\'utilisateur connecté au démarrage', () => {
    expect(userService.getById).toHaveBeenCalledWith('1');
    expect(component.user?.email).toBe('user@test.com');
  });

  it('back revient à la page précédente', () => {
    const backSpy = jest.spyOn(window.history, 'back').mockImplementation(() => undefined);

    component.back();

    expect(backSpy).toHaveBeenCalled();
  });
});
