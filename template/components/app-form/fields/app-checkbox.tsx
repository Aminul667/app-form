"use client";

import { Controller, FieldValues, FieldError, get } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FormCheckboxProps } from "../app-form.types";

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
