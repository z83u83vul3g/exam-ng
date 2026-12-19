import { TestBed } from '@angular/core/testing';

import { LegacyApi } from './legacy-api';

describe('LegacyApi', () => {
  let service: LegacyApi;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LegacyApi);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
