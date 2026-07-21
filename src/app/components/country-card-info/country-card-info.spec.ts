import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountryCardInfo } from './country-card-info';

describe('CountryCardInfo', () => {
  let component: CountryCardInfo;
  let fixture: ComponentFixture<CountryCardInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CountryCardInfo],
    }).compileComponents();

    fixture = TestBed.createComponent(CountryCardInfo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
