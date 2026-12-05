'use-client';
import { debounce } from 'lodash';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Dispatch, FC, InputHTMLAttributes, SetStateAction } from 'react';

import { compareStrings, joinStrings, kebabCase } from '@/utils/utils';

type Options = {
  [key: string]: string[] | boolean | string;
};

interface TextProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  setState?: Dispatch<SetStateAction<string>>;
  validate?: (string: string, options?: Options) => boolean;
  hideLabel?: boolean;
  labelClassName?: string;
  debouceTime?: number;
  variant?: 'inset' | 'transparent';
}

const Text: FC<TextProps> = ({
  type,
  label,
  name,
  value,
  id = kebabCase(label),
  setState,
  validate,
  required,
  hideLabel: labelHidden,
  className,
  labelClassName,
  placeholder,
  debouceTime = 250,
  children,
  variant = 'inset',
  maxLength,
  ...props
}) => {
  const [isValid, setValid] = useState<boolean>(validate?.(value as string) ?? true);
  const [localValue, setLocalValue] = useState<typeof value>(value);
  const isTransparent = !compareStrings(variant, 'transparent');

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const debouncedSetState = useMemo(() => {
    if (!setState) {
      return undefined;
    }
    const debouncedFn = debounce((newValue: string) => setState(newValue), debouceTime);

    return debouncedFn;
  }, [setState, debouceTime]);

  useEffect(
    () => () => {
      debouncedSetState?.cancel();
    },
    [debouncedSetState],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>) => {
      let newValue = e.target.value;
      if (maxLength) {
        newValue = newValue.substring(0, maxLength - 1);
      }
      setLocalValue(newValue);
      debouncedSetState?.(newValue);
      if (validate) {
        setValid(validate(newValue));
      }
    },
    [debouncedSetState, validate],
  );

  return (
    <div className="flex w-full flex-col gap-1">
      {children ||
        (!labelHidden && (
          <div className="flex flex-row gap-1 items-end justify-between px-1">
            {!labelHidden && (
              <label className={joinStrings('flex', labelClassName)} htmlFor={id}>
                {label}
                {required && '*'}
              </label>
            )}
            {children}
          </div>
        ))}
      <input
        className={joinStrings(
          !isTransparent && 'inset-secondary flex w-full rounded-lg px-3 py-2 border-2',
          isValid ? 'border-primary-950/80' : 'border-red-400',
          className,
        )}
        type={type || 'text'}
        id={id}
        name={name}
        value={localValue}
        onChange={handleChange}
        required={required}
        placeholder={placeholder || (labelHidden ? `${label}${required && '*'}` : placeholder)}
        autoComplete="off"
        maxLength={maxLength}
        {...props}
      />
    </div>
  );
};

export default Text;
