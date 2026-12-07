import { TestBed } from '@angular/core/testing';

import { Counter } from './counter';

describe('Counter', () => {
  let service: Counter;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Counter);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('logs on change', () => {
  service.count.set(3);
  TestBed.tick();
  expect(console.log).toHaveBeenCalledWith(3);
});
});
