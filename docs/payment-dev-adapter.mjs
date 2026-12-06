const supportedBrands = ['mada', 'visa', 'mastercard'];

export function createTestAdapter({ onChange }) {
  let fixture;

  function loadFixture(brand, scenario) {
    const invalid = scenario === 'invalid';
    fixture = {
      brand: invalid || !supportedBrands.includes(brand) ? null : brand,
      scenario,
      fields: {
        'cardholder-name': invalid ? 'required' : 'valid',
        'card-number': invalid ? 'invalid' : 'valid',
        'card-expiry': invalid ? 'invalid' : 'valid',
        'card-cvv': invalid ? 'required' : 'valid',
      },
    };
    onChange({ brand: fixture.brand, fields: fixture.fields });
  }

  function reset() {
    fixture = undefined;
    onChange({ brand: null, fields: {} });
  }

  async function submit() {
    const current = fixture;
    if (!current || Object.values(current.fields).some((state) => state !== 'valid')) {
      return { status: 'invalid' };
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
    const preview = ['success', 'failure'].includes(current.scenario) ? current.scenario : null;
    return { status: 'unavailable', preview };
  }

  return { loadFixture, reset, submit };
}
