/**
 * Tests for useForm hook
 */

import { renderHook, act } from '@testing-library/react';
import { useForm, useFieldValidation } from '../useForm';
import { createValidator } from '../../utils/validation';

describe('useForm', () => {
  const initialValues = {
    name: '',
    email: '',
    age: '',
  };

  const validators = {
    name: createValidator().required('Name is required'),
    email: createValidator().required().email('Invalid email'),
    age: createValidator().required().min(18, 'Must be at least 18'),
  };

  it('initializes with default values', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validators,
      })
    );

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
    expect(result.current.isValid).toBe(true);
    expect(result.current.isSubmitting).toBe(false);
  });

  it('updates field values', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validators,
      })
    );

    act(() => {
      result.current.setValue('name', 'John Doe');
    });

    expect(result.current.values.name).toBe('John Doe');
  });

  it('validates fields on change when touched', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validators,
        validateOnChange: true,
      })
    );

    // Mark field as touched first
    act(() => {
      result.current.setTouched('name', true);
    });

    // Then set invalid value
    act(() => {
      result.current.setValue('name', '');
    });

    expect(result.current.errors.name).toBe('Name is required');
  });

  it('validates fields on blur', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validators,
        validateOnBlur: true,
      })
    );

    const mockEvent = {
      target: { value: '' },
    } as React.FocusEvent<HTMLInputElement>;

    act(() => {
      result.current.handleBlur('name')(mockEvent);
    });

    expect(result.current.touched.name).toBe(true);
    expect(result.current.errors.name).toBe('Name is required');
  });

  it('handles form submission', async () => {
    const mockSubmit = vi.fn();
    const { result } = renderHook(() =>
      useForm({
        initialValues: {
          name: 'John Doe',
          email: 'john@example.com',
          age: '25',
        },
        validators,
        onSubmit: mockSubmit,
      })
    );

    const mockEvent = {
      preventDefault: vi.fn(),
    } as unknown as React.FormEvent;

    await act(async () => {
      result.current.handleSubmit(mockEvent);
    });

    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect(mockSubmit).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@example.com',
      age: '25',
    });
  });

  it('prevents submission with validation errors', async () => {
    const mockSubmit = vi.fn();
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validators,
        onSubmit: mockSubmit,
      })
    );

    const mockEvent = {
      preventDefault: vi.fn(),
    } as unknown as React.FormEvent;

    await act(async () => {
      result.current.handleSubmit(mockEvent);
    });

    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect(mockSubmit).not.toHaveBeenCalled();
    expect(result.current.errors.name).toBe('Name is required');
  });

  it('resets form to initial values', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validators,
      })
    );

    act(() => {
      result.current.setValue('name', 'John Doe');
      result.current.setError('email', 'Test error');
      result.current.setTouched('name', true);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
  });

  it('resets form with new values', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validators,
      })
    );

    const newValues = { name: 'Jane Doe' };

    act(() => {
      result.current.reset(newValues);
    });

    expect(result.current.values).toEqual({
      ...initialValues,
      ...newValues,
    });
  });

  it('handles change events', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validators,
      })
    );

    const mockEvent = {
      target: { value: 'John Doe', type: 'text' },
    } as React.ChangeEvent<HTMLInputElement>;

    act(() => {
      result.current.handleChange('name')(mockEvent);
    });

    expect(result.current.values.name).toBe('John Doe');
  });

  it('handles checkbox change events', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues: { ...initialValues, subscribe: false },
        validators,
      })
    );

    const mockEvent = {
      target: { checked: true, type: 'checkbox' },
    } as React.ChangeEvent<HTMLInputElement>;

    act(() => {
      result.current.handleChange('subscribe')(mockEvent);
    });

    expect(result.current.values.subscribe).toBe(true);
  });
});

describe('useFieldValidation', () => {
  it('initializes with default value', () => {
    const { result } = renderHook(() =>
      useFieldValidation('', createValidator().required())
    );

    expect(result.current.value).toBe('');
    expect(result.current.error).toBeUndefined();
    expect(result.current.touched).toBe(false);
    expect(result.current.isValid).toBe(true);
  });

  it('validates on value change when touched', () => {
    const { result } = renderHook(() =>
      useFieldValidation('', createValidator().required('Required'))
    );

    act(() => {
      result.current.handleBlur();
    });

    act(() => {
      result.current.setValue('');
    });

    expect(result.current.error).toBe('Required');
    expect(result.current.isValid).toBe(false);
  });

  it('validates on blur', () => {
    const { result } = renderHook(() =>
      useFieldValidation('', createValidator().required('Required'))
    );

    act(() => {
      result.current.handleBlur();
    });

    expect(result.current.touched).toBe(true);
    expect(result.current.error).toBe('Required');
  });

  it('resets to initial state', () => {
    const { result } = renderHook(() =>
      useFieldValidation('initial', createValidator().required())
    );

    act(() => {
      result.current.setValue('changed');
      result.current.setError('Test error');
      result.current.setTouched(true);
    });

    act(() => {
      result.current.reset();
    });

    expect(result.current.value).toBe('initial');
    expect(result.current.error).toBeUndefined();
    expect(result.current.touched).toBe(false);
  });

  it('resets with new value', () => {
    const { result } = renderHook(() =>
      useFieldValidation('initial', createValidator().required())
    );

    act(() => {
      result.current.reset('new value');
    });

    expect(result.current.value).toBe('new value');
  });
});