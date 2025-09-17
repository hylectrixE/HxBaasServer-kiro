/**
 * Tests for validation utilities
 */

import { 
  ValidationBuilder, 
  createValidator, 
  commonValidators, 
  validateForm 
} from '../validation';

describe('ValidationBuilder', () => {
  it('validates required fields', () => {
    const validator = createValidator().required();
    
    expect(validator.validate('').isValid).toBe(false);
    expect(validator.validate('   ').isValid).toBe(false);
    expect(validator.validate(null).isValid).toBe(false);
    expect(validator.validate(undefined).isValid).toBe(false);
    expect(validator.validate('test').isValid).toBe(true);
  });

  it('validates minimum length', () => {
    const validator = createValidator().minLength(5);
    
    expect(validator.validate('test').isValid).toBe(false);
    expect(validator.validate('testing').isValid).toBe(true);
  });

  it('validates maximum length', () => {
    const validator = createValidator().maxLength(5);
    
    expect(validator.validate('test').isValid).toBe(true);
    expect(validator.validate('testing').isValid).toBe(false);
  });

  it('validates email format', () => {
    const validator = createValidator().email();
    
    expect(validator.validate('invalid-email').isValid).toBe(false);
    expect(validator.validate('test@example.com').isValid).toBe(true);
  });

  it('validates custom patterns', () => {
    const validator = createValidator().pattern(/^\d+$/, 'Must be numbers only');
    
    expect(validator.validate('abc').isValid).toBe(false);
    expect(validator.validate('123').isValid).toBe(true);
  });

  it('validates custom functions', () => {
    const validator = createValidator().custom(
      (value: string) => value.includes('test'),
      'Must contain "test"'
    );
    
    expect(validator.validate('hello').isValid).toBe(false);
    expect(validator.validate('test123').isValid).toBe(true);
  });

  it('validates numeric ranges', () => {
    const validator = createValidator().min(10).max(100);
    
    expect(validator.validate('5').isValid).toBe(false);
    expect(validator.validate('150').isValid).toBe(false);
    expect(validator.validate('50').isValid).toBe(true);
  });

  it('validates URLs', () => {
    const validator = createValidator().url();
    
    expect(validator.validate('not-a-url').isValid).toBe(false);
    expect(validator.validate('https://example.com').isValid).toBe(true);
  });

  it('chains multiple validations', () => {
    const validator = createValidator()
      .required()
      .minLength(3)
      .maxLength(10)
      .pattern(/^[a-zA-Z]+$/, 'Letters only');
    
    expect(validator.validate('').isValid).toBe(false);
    expect(validator.validate('ab').isValid).toBe(false);
    expect(validator.validate('verylongname').isValid).toBe(false);
    expect(validator.validate('test123').isValid).toBe(false);
    expect(validator.validate('test').isValid).toBe(true);
  });

  it('returns all validation errors', () => {
    const validator = createValidator()
      .required('Required field')
      .minLength(5, 'Too short');
    
    const result = validator.validate('');
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(2);
    expect(result.errors).toContain('Required field');
    expect(result.errors).toContain('Too short');
  });
});

describe('commonValidators', () => {
  it('validates required fields', () => {
    const validator = commonValidators.required();
    expect(validator.validate('test').isValid).toBe(true);
    expect(validator.validate('').isValid).toBe(false);
  });

  it('validates email addresses', () => {
    const validator = commonValidators.email();
    expect(validator.validate('test@example.com').isValid).toBe(true);
    expect(validator.validate('invalid-email').isValid).toBe(false);
  });

  it('validates passwords', () => {
    const validator = commonValidators.password();
    expect(validator.validate('Password123').isValid).toBe(true);
    expect(validator.validate('password').isValid).toBe(false); // No uppercase or number
    expect(validator.validate('123').isValid).toBe(false); // Too short
  });

  it('validates usernames', () => {
    const validator = commonValidators.username();
    expect(validator.validate('user123').isValid).toBe(true);
    expect(validator.validate('user@name').isValid).toBe(false); // Invalid characters
    expect(validator.validate('ab').isValid).toBe(false); // Too short
  });

  it('validates device names', () => {
    const validator = commonValidators.deviceName();
    expect(validator.validate('Device 1').isValid).toBe(true);
    expect(validator.validate('Device-1_test').isValid).toBe(true);
    expect(validator.validate('Device@1').isValid).toBe(false); // Invalid character
  });

  it('validates URLs', () => {
    const validator = commonValidators.url();
    expect(validator.validate('https://example.com').isValid).toBe(true);
    expect(validator.validate('not-a-url').isValid).toBe(false);
  });

  it('validates positive numbers', () => {
    const validator = commonValidators.positiveNumber();
    expect(validator.validate('10').isValid).toBe(true);
    expect(validator.validate('0').isValid).toBe(false);
    expect(validator.validate('-5').isValid).toBe(false);
    expect(validator.validate('abc').isValid).toBe(false);
  });
});

describe('validateForm', () => {
  it('validates entire form', () => {
    const formData = {
      name: 'John',
      email: 'john@example.com',
      age: '25',
    };

    const validators = {
      name: commonValidators.required(),
      email: commonValidators.email(),
      age: commonValidators.positiveNumber(),
    };

    const result = validateForm(formData, validators);
    expect(result.isValid).toBe(true);
    expect(Object.keys(result.errors)).toHaveLength(0);
  });

  it('returns validation errors for invalid form', () => {
    const formData = {
      name: '',
      email: 'invalid-email',
      age: '-5',
    };

    const validators = {
      name: commonValidators.required(),
      email: commonValidators.email(),
      age: commonValidators.positiveNumber(),
    };

    const result = validateForm(formData, validators);
    expect(result.isValid).toBe(false);
    expect(result.errors.name).toBeDefined();
    expect(result.errors.email).toBeDefined();
    expect(result.errors.age).toBeDefined();
  });

  it('handles partial validation', () => {
    const formData = {
      name: 'John',
      email: 'john@example.com',
      age: '25',
    };

    const validators = {
      name: commonValidators.required(),
      // Only validate name, not email or age
    };

    const result = validateForm(formData, validators);
    expect(result.isValid).toBe(true);
    expect(Object.keys(result.errors)).toHaveLength(0);
  });
});