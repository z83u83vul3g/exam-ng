import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Notifier } from './notifier';

describe('Notifier', () => {
  let component: Notifier;
  let fixture: ComponentFixture<Notifier>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Notifier]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Notifier);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
