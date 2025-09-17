/**
 * Custom hooks for form handling and validation
 */

import { useState, useCallback, useEffect } from 'react';
import { ValidationBuilder, validateForm } from '../utils/validation';
import type { ValidationResult } from '../utils/validation';

export interface FormField<T = any> {
  value: T;
  error?: string;
  touched: boolean;
  validator?: ValidationBuilder<T>;
}

export interface UseFormOptions<T extends Record<string, any>> {
  initialValues: T;
  validators?: Partial<Record<keyof T, ValidationBuilder<any>>>;
  onSubmit?: (values: T) => void | Promise<void>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

export interface UseFormReturn<T extends Record<string, any>> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isValid: boolean;
  isSubmitting: boolean;
  setValue: (field: keyof T, value: any) => void;
  setError: (field: keyof T, error: string) => void;
  setTouched: (field: keyof T, touched?: boolean) => void;
  handleChange: (field: keyof T) => (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleBlur: (field: keyof T) => (event: React.FocusEvent<HTMLInputElement>) => void;
  handleSubmit: (event: React.FormEvent) => void;
  reset: (newValues?: Partial<T>) => void;
  validate: (field?: keyof T) => boolean;
  setFieldValue: (field: keyof T, value: any) => void;
  setFieldError: (field: keyof T, error: string) => void;
  setFieldTouched: (field: keyof T, touched?: boolean) => void;
}

export function useForm<T extends Record<string, any>>({
  initialValues,
  validators = {},
  onSubmit,
  validateOnChange = true,
  validateOnBlur = true,
}: UseFormOptions<T>): UseFormReturn<T> {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouchedState] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateField = useCallback((field: keyof T, value: any): string | undefined => {
    const validator = validators[field];
    if (validator) {
      const result = validator.validate(value);
      return result.isValid ? undefined : result.errors[0];
    }
    return undefined;
  }, [validators]);

  const validate = useCallback((field?: keyof T): boolean => {
    if (field) {
      const error = validateField(field, values[field]);
      setErrors(prev => ({
        ...prev,
        [field]: error,
      }));
      return !error;
    } else {
      const formValidation = validateForm(values, validators);
      const newErrors: Partial<Record<keyof T, string>> = {};
      
      for (const [key, errorArray] of Object.entries(formValidation.errors)) {
        if (errorArray && errorArray.length > 0) {
          newErrors[key as keyof T] = errorArray[0];
        }
      }
      
      setErrors(newErrors);
      return formValidation.isValid;
    }
  }, [values, validators, validateField]);

  const setValue = useCallback((field: keyof T, value: any) => {
    setValues(prev => ({
      ...prev,
      [field]: value,
    }));

    if (validateOnChange && touched[field]) {
      const error = validateField(field, value);
      setErrors(prev => ({
        ...prev,
        [field]: error,
      }));
    }
  }, [validateOnChange, touched, validateField]);

  const setError = useCallback((field: keyof T, error: string) => {
    setErrors(prev => ({
      ...prev,
      [field]: error,
    }));
  }, []);

  const setTouched = useCallback((field: keyof T, isTouched = true) => {
    setTouchedState(prev => ({
      ...prev,
      [field]: isTouched,
    }));
  }, []);

  const handleChange = useCallback((field: keyof T) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setValue(field, value);
  }, [setValue]);

  const handleBlur = useCallback((field: keyof T) => (_event: React.FocusEvent<HTMLInputElement>) => {
    setTouched(field, true);
    
    if (validateOnBlur) {
      const error = validateField(field, values[field]);
      setErrors(prev => ({
        ...prev,
        [field]: error,
      }));
    }
  }, [validateOnBlur, validateField, values, setTouched]);

  const handleSubmit = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    
    // Mark all fields as touched
    const allTouched: Partial<Record<keyof T, boolean>> = {};
    Object.keys(values).forEach(key => {
      allTouched[key as keyof T] = true;
    });
    setTouchedState(allTouched);

    // Validate all fields
    const isFormValid = validate();
    
    if (isFormValid && onSubmit) {
      setIsSubmitting(true);
      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  }, [values, validate, onSubmit]);

  const reset = useCallback((newValues?: Partial<T>) => {
    const resetValues = newValues ? { ...initialValues, ...newValues } : initialValues;
    setValues(resetValues);
    setErrors({});
    setTouchedState({});
    setIsSubmitting(false);
  }, [initialValues]);

  const isValid = Object.keys(errors).length === 0 || Object.values(errors).every(error => !error);

  return {
    values,
    errors,
    touched,
    isValid,
    isSubmitting,
    setValue,
    setError,
    setTouched,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    validate,
    setFieldValue: setValue,
    setFieldError: setError,
    setFieldTouched: setTouched,
  };
}

// Hook for simple field validation
export function useFieldValidation<T = any>(
  initialValue: T,
  validator?: ValidationBuilder<T>
) {
  const [value, setValue] = useState<T>(initialValue);
  const [error, setError] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);

  const validate = useCallback((val: T = value): boolean => {
    if (validator) {
      const result = validator.validate(val);
      setError(result.isValid ? undefined : result.errors[0]);
      return result.isValid;
    }
    return true;
  }, [validator, value]);

  const handleChange = useCallback((newValue: T) => {
    setValue(newValue);
    if (touched && validator) {
      validate(newValue);
    }
  }, [touched, validator, validate]);

  const handleBlur = useCallback(() => {
    setTouched(true);
    validate();
  }, [validate]);

  const reset = useCallback((newValue: T = initialValue) => {
    setValue(newValue);
    setError(undefined);
    setTouched(false);
  }, [initialValue]);

  return {
    value,
    error,
    touched,
    isValid: !error,
    setValue: handleChange,
    setError,
    setTouched,
    handleBlur,
    validate,
    reset,
  };
}

// Hook for async validation (e.g., checking if username exists)
export function useAsyncValidation<T = any>(
  asyncValidator: (value: T) => Promise<ValidationResult>,
  debounceMs = 500
) {
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const validate = useCallback(async (value: T): Promise<boolean> => {
    setIsValidating(true);
    setError(undefined);

    try {
      const result = await asyncValidator(value);
      setError(result.isValid ? undefined : result.errors[0]);
      return result.isValid;
    } catch (err) {
      setError('Validation failed');
      return false;
    } finally {
      setIsValidating(false);
    }
  }, [asyncValidator]);

  // Debounced validation
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

  const debouncedValidate = useCallback((value: T): Promise<boolean> => {
    return new Promise((resolve) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      const newTimeoutId = setTimeout(async () => {
        const result = await validate(value);
        resolve(result);
      }, debounceMs);

      setTimeoutId(newTimeoutId);
    });
  }, [validate, debounceMs, timeoutId]);

  useEffect(() => {
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [timeoutId]);

  return {
    isValidating,
    error,
    validate,
    debouncedValidate,
  };
}