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
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface FormCheckboxGroupProps<T extends FieldValues, TValue = string> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  options: { label: string; value: TValue }[];
  errors?: FieldErrors<T>;
  orientation?: "vertical" | "horizontal";
  containerClass?: string;
  groupClass?: string;
  labelClass?: string;
  itemClass?: string;
  optionLabelClass?: string;
  checkboxClass?: string;
  isDisabled?: boolean;
}

const AppCheckboxGroup = <T extends FieldValues, TValue = string>({
  name,
  control,
  label,
  options,
  errors,
  orientation = "vertical",
  containerClass = "space-y-2",
  groupClass,
  labelClass,
  itemClass,
  optionLabelClass,
  checkboxClass,
  isDisabled = false,
}: FormCheckboxGroupProps<T, TValue>) => {
  // `get` resolves nested names like "address.city"; cast because newer
  // react-hook-form types its result as unknown.
  const fieldError = get(errors, name) as FieldError | undefined;
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const selected: TValue[] = Array.isArray(field.value)
          ? field.value
          : [];

        const toggle = (value: TValue, checked: boolean) => {
          if (checked) {
            field.onChange([...selected, value]);
          } else {
            field.onChange(selected.filter((v) => v !== value));
          }
        };

        return (
          <div className={containerClass}>
            {label && (
              <Label id={`${name}-label`} className={labelClass}>
                {label}
              </Label>
            )}
            <div
              role="group"
              aria-labelledby={label ? `${name}-label` : undefined}
              className={cn(
                orientation === "horizontal"
                  ? "flex flex-wrap gap-4"
                  : "grid gap-3",
                groupClass
              )}
            >
              {options.map((item, index) => {
                const id = `${name}-${index}`;
                return (
                  <div
                    key={index}
                    className={cn("flex items-center space-x-2", itemClass)}
                  >
                    <Checkbox
                      id={id}
                      checked={selected.includes(item.value)}
                      onCheckedChange={(checked) =>
                        toggle(item.value, checked === true)
                      }
                      className={checkboxClass}
                      disabled={isDisabled}
                    />
                    <Label htmlFor={id} className={optionLabelClass}>
                      {item.label}
                    </Label>
                  </div>
                );
              })}
            </div>
            {fieldError && (
              <p className="text-red-500 text-sm mt-1">
                {String(fieldError.message)}
              </p>
            )}
          </div>
        );
      }}
    />
  );
};

export default AppCheckboxGroup;
