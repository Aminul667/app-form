"use client";

import {
  Control,
  Controller,
  FieldError,
  FieldErrors,
  FieldValues,
  get,
  Path,
} from "react-hook-form";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export interface FormSwitchProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label: string;
  description?: string;
  errors?: FieldErrors<T>;
  labelClass?: string;
  descriptionClass?: string;
  containerClass?: string;
  switchClass?: string;
  isDisabled?: boolean;
}

const AppSwitch = <T extends FieldValues>({
  name,
  control,
  label,
  description,
  errors,
  isDisabled = false,
  containerClass = "",
  labelClass = "",
  descriptionClass = "",
  switchClass = "",
}: FormSwitchProps<T>) => {
  // `get` resolves nested names like "address.city"; cast because newer
  // react-hook-form types its result as unknown.
  const fieldError = get(errors, name) as FieldError | undefined;
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div className="space-y-2">
          <div
            className={`flex items-center justify-between gap-4 ${containerClass}`}
          >
            <div className="space-y-0.5">
              <Label htmlFor={name} className={labelClass}>
                {label}
              </Label>
              {description && (
                <p className={descriptionClass || "text-sm text-gray-500"}>
                  {description}
                </p>
              )}
            </div>
            <Switch
              id={name}
              checked={field.value ?? false}
              onCheckedChange={field.onChange}
              className={switchClass}
              disabled={isDisabled}
            />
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

export default AppSwitch;
