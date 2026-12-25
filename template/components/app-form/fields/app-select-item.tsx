"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Control,
  Controller,
  FieldError,
  FieldErrors,
  FieldValues,
  get,
  Path,
} from "react-hook-form";

export interface FormSelectProps<T extends FieldValues, TValue = string> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  options: { label: string; value: TValue }[];
  errors?: FieldErrors<T>;
  parseValue?: (val: string) => TValue;
  containerClass?: string;
  labelClass?: string;
  triggerClass?: string;
  contentClass?: string;
  itemClass?: string;
  isDisabled?: boolean;
}

const AppSelectItem = <T extends FieldValues, TValue = string>({
  name,
  control,
  label,
  placeholder = "Select an option",
  options,
  errors,
  parseValue = (val) => val as unknown as TValue,
  containerClass = "space-y-2",
  triggerClass = "w-full",
  labelClass,
  contentClass,
  itemClass,
  isDisabled = false,
}: FormSelectProps<T, TValue>) => {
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
            <Label htmlFor={name} className={labelClass}>
              {label}
            </Label>
          )}
          <Select
            disabled={isDisabled}
            value={field.value !== undefined ? String(field.value) : ""}
            // Base UI's select can report null (cleared); Radix never does
            onValueChange={(val: string | null) =>
              field.onChange(val == null ? undefined : parseValue(val))
            }
          >
            <SelectTrigger id={name} className={triggerClass}>
              {/* Pass the label explicitly: Base UI's select shows the raw
                  value ("female") otherwise. Radix shows it either way. */}
              <SelectValue placeholder={placeholder}>
                {
                  options.find(
                    (o) =>
                      field.value !== undefined &&
                      String(o.value) === String(field.value)
                  )?.label
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent className={contentClass}>
              {options.map((item, index) => (
                <SelectItem
                  key={index}
                  value={String(item.value)}
                  className={itemClass}
                >
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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

export default AppSelectItem;
