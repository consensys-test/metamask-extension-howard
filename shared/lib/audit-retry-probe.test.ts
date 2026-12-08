// Fails on purpose so the audit repair plans a retry; delete with the fork test branch.
describe('audit retry probe', () => {
  it('fails on every attempt', () => {
    expect(1).toBe(2);
  });
});
