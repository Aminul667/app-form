"use client";

import { ReactNode } from "react";
import {
  Control,
  Controller,
  FieldError,
  FieldErrors,
  FieldValues,
  get,
  Path,
} from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export interface FormCheckboxProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label: string;
  icon?: ReactNode;
  errors?: FieldErrors<T>;
  labelClass?: string;
  containerClass?: string;
  checkboxClass?: string;
  isDisabled?: boolean;
}

const AppCheckbox = <T extends FieldValues>({
  name,
  control,
  label,
  icon,
  errors,
  isDisabled = false,
  containerClass = "",
  labelClass = "",
  checkboxClass = "",
}: FormCheckboxProps<T>) => {
  // `get` resolves nested names like "address.city"; cast because newer
  // react-hook-form types its result as unknown.
  const fieldError = get(errors, name) as FieldError | undefined;
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div className="space-y-2">
          <div className={`flex items-center space-x-2 ${containerClass}`}>
            <Checkbox
              id={name}
              checked={field.value ?? false}
              onCheckedChange={field.onChange}
              className={checkboxClass}
              disabled={isDisabled}
            />
            <Label htmlFor={name} className={labelClass}>
              {icon && <span className="mr-2">{icon}</span>}
              {label}
            </Label>
          </div>
          {fieldError && (
            <p className="text-red-500 text-sm mt-1">
              {String(fieldError.message)}
            </p>
          )}
        </div>
      )}
    />
  );
};

export default AppCheckbox;
