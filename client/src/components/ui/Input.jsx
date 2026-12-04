import React, { forwardRef, useId } from 'react';
import PropTypes from 'prop-types';
import './Input.css';

const Input = forwardRef((
  {
    label,
    type = 'text',
    placeholder,
    value,
    onChange,
    onBlur,
    error,
    helperText,
    disabled = false,
    required = false,
    readOnly = false,
    leftIcon,
    rightIcon,
    rightElement,
    fullWidth = false,
    className = '',
    id: providedId,
    name,
    autoComplete,
    maxLength,
    minLength,
    pattern,
    inputMode,
    'aria-describedby': ariaDescribedBy,
    ...props
  },
  ref
) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = [error && errorId, helperText && helperId, ariaDescribedBy].filter(Boolean).join(' ') || undefined;

  const handleChange = (e) => {
    if (onChange) {
      onChange(e.target.value, e);
    }
  };

  const handleBlur = (e) => {
    if (onBlur) {
      onBlur(e.target.value, e);
    }
  };

  return (
    <div className={`input-wrapper ${fullWidth ? 'input-wrapper--full-width' : ''} ${className}`}>
      {label && (
        <label htmlFor={id} className={`input__label ${required ? 'input__label--required' : ''}`}>
          {label}
          {required && <span className="input__required" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="input__container">
        {leftIcon && (
          <span className="input__icon input__icon--left" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          autoComplete={autoComplete}
          maxLength={maxLength}
          minLength={minLength}
          pattern={pattern}
          inputMode={inputMode}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          className={`input__field ${error ? 'input__field--error' : ''} ${disabled ? 'input__field--disabled' : ''}`}
          {...props}
        )}
        {rightIcon && (
          <span className="input__icon input__icon--right" aria-hidden="true">
            {rightIcon}
          </span>
        )}
        {rightElement && (
          <span className="input__right-element">{rightElement}</span>
        )}
      </div>
      {error && (
        <p id={errorId} className="input__error" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={helperId} className="input__helper">
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

Input.propTypes = {
  label: PropTypes.string,
  type: PropTypes.string,
  placeholder: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
  error: PropTypes.string,
  helperText: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  readOnly: PropTypes.bool,
  leftIcon: PropTypes.node,
  rightIcon: PropTypes.node,
  rightElement: PropTypes.node,
  fullWidth: PropTypes.bool,
  className: PropTypes.string,
  id: PropTypes.string,
  name: PropTypes.string,
  autoComplete: PropTypes.string,
  maxLength: PropTypes.number,
  minLength: PropTypes.number,
  pattern: PropTypes.string,
  inputMode: PropTypes.string,
  'aria-describedby': PropTypes.string,
};

export default Input;