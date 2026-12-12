"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { Controller, FieldValues, FieldError, get } from "react-hook-form";
import { FormRadioGroupProps } from "../app-form.types";

const AppRadioGroup = <T extends FieldValues, TValue = string>({
  name,
  control,
  label,
  options,
  errors,
  parseValue = (val) => val as unknown as TValue,
  orientation = "vertical",
  containerClass = "space-y-2",
  groupClass,
  labelClass,
  itemClass,
  optionLabelClass,
  isDisabled = false,
}: FormRadioGroupProps<T, TValue>) => {
  // `get` resolves nested names like "address.city"; cast because newer
  // react-hook-form types its result as unknown.
  const fieldError = get(errors, name) as FieldError | undefined;
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <div className={containerClass}>
          {label && (
            <Label id={`${name}-label`} className={labelClass}>
              {label}
            </Label>
          )}
          <RadioGroup
            aria-labelledby={label ? `${name}-label` : undefined}
            disabled={isDisabled}
            value={field.value !== undefined ? String(field.value) : ""}
            onValueChange={(val) => field.onChange(parseValue(val))}
            className={cn(
              orientation === "horizontal" ? "flex flex-wrap gap-4" : "grid gap-3",
              groupClass
            )}
          >
            {options.map((item, index) => {
              const id = `${name}-${index}`;
              return (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem
                    id={id}
                    value={String(item.value)}
                    className={itemClass}
                  />
                  <Label htmlFor={id} className={optionLabelClass}>
                    {item.label}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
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

export default AppRadioGroup;
