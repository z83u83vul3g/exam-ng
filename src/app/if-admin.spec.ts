import { IfAdmin } from './if-admin';

describe('IfAdmin', () => {
  it('should create an instance', () => {
    const directive = new IfAdmin();
    expect(directive).toBeTruthy();
  });
});
