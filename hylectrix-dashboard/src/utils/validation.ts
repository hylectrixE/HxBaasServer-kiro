/**
 * Form validation utilities
 */

export interface ValidationRule<T = any> {
  validate: (value: T) => boolean;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class ValidationBuilder<T = any> {
  private rules: ValidationRule<T>[] = [];

  required(message = 'This field is required'): ValidationBuilder<T> {
    this.rules.push({
      validate: (value: T) => {
        if (typeof value === 'string') {
          return value.trim().length > 0;
        }
        return value !== null && value !== undefined && value !== '';
      },
      message,
    });
    return this;
  }

  minLength(min: number, message?: string): ValidationBuilder<T> {
    this.rules.push({
      validate: (value: T) => {
        if (typeof value === 'string') {
          return value.length >= min;
        }
        return true;
      },
      message: message || `Must be at least ${min} characters`,
    });
    return this;
  }

  maxLength(max: number, message?: string): ValidationBuilder<T> {
    this.rules.push({
      validate: (value: T) => {
        if (typeof value === 'string') {
          return value.length <= max;
        }
        return true;
      },
      message: message || `Must be no more than ${max} characters`,
    });
    return this;
  }

  email(message = 'Please enter a valid email address'): ValidationBuilder<T> {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    this.rules.push({
      validate: (value: T) => {
        if (typeof value === 'string') {
          return emailRegex.test(value);
        }
        return true;
      },
      message,
    });
    return this;
  }

  pattern(regex: RegExp, message: string): ValidationBuilder<T> {
    this.rules.push({
      validate: (value: T) => {
        if (typeof value === 'string') {
          return regex.test(value);
        }
        return true;
      },
      message,
    });
    return this;
  }

  custom(validator: (value: T) => boolean, message: string): ValidationBuilder<T> {
    this.rules.push({
      validate: validator,
      message,
    });
    return this;
  }

  min(min: number, message?: string): ValidationBuilder<T> {
    this.rules.push({
      validate: (value: T) => {
        const num = Number(value);
        return !isNaN(num) && num >= min;
      },
      message: message || `Must be at least ${min}`,
    });
    return this;
  }

  max(max: number, message?: string): ValidationBuilder<T> {
    this.rules.push({
      validate: (value: T) => {
        const num = Number(value);
        return !isNaN(num) && num <= max;
      },
      message: message || `Must be no more than ${max}`,
    });
    return this;
  }

  url(message = 'Please enter a valid URL'): ValidationBuilder<T> {
    this.rules.push({
      validate: (value: T) => {
        if (typeof value === 'string') {
          try {
            new URL(value);
            return true;
          } catch {
            return false;
          }
        }
        return true;
      },
      message,
    });
    return this;
  }

  validate(value: T): ValidationResult {
    const errors: string[] = [];
    
    for (const rule of this.rules) {
      if (!rule.validate(value)) {
        errors.push(rule.message);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  build(): ValidationRule<T>[] {
    return [...this.rules];
  }
}

// Convenience function to create a new validation builder
export function createValidator<T = any>(): ValidationBuilder<T> {
  return new ValidationBuilder<T>();
}

// Common validation patterns
export const commonValidators = {
  required: () => createValidator().required(),
  email: () => createValidator().required().email(),
  password: (minLength = 8) => 
    createValidator()
      .required()
      .minLength(minLength)
      .pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      ),
  username: () =>
    createValidator()
      .required()
      .minLength(3)
      .maxLength(50)
      .pattern(
        /^[a-zA-Z0-9_-]+$/,
        'Username can only contain letters, numbers, underscores, and hyphens'
      ),
  deviceName: () =>
    createValidator()
      .required()
      .minLength(1)
      .maxLength(255)
      .pattern(
        /^[a-zA-Z0-9\s_-]+$/,
        'Device name can only contain letters, numbers, spaces, underscores, and hyphens'
      ),
  url: () => createValidator().required().url(),
  positiveNumber: () =>
    createValidator()
      .required()
      .custom(
        (value) => {
          const num = Number(value);
          return !isNaN(num) && num > 0;
        },
        'Must be a positive number'
      ),
};

// Utility function to validate an entire form
export function validateForm<T extends Record<string, any>>(
  data: T,
  validators: Partial<Record<keyof T, ValidationBuilder<any>>>
): { isValid: boolean; errors: Partial<Record<keyof T, string[]>> } {
  const errors: Partial<Record<keyof T, string[]>> = {};
  let isValid = true;

  for (const [field, validator] of Object.entries(validators)) {
    if (validator && field in data) {
      const result = validator.validate(data[field]);
      if (!result.isValid) {
        errors[field as keyof T] = result.errors;
        isValid = false;
      }
    }
  }

  return { isValid, errors };
}