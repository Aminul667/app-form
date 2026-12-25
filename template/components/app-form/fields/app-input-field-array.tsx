"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  ArrayPath,
  Control,
  FieldErrors,
  FieldValues,
  get,
  Path,
  useFieldArray,
} from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { useEffect } from "react";

export interface InputFieldArrayProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  /**
   * Input element type ("text", "number", etc.).
   * When set to "number" the field will register with
   * `valueAsNumber` so that RHF treats the value as a number.
   */
  type?: string;
  errors?: FieldErrors<T>;
  containerClass?: string;
  inputClass?: string;
  labelClass?: string;
  addButtonText?: string;
  addButtonClass?: string;
  minFields?: number;
  /** Disables every input and the add/remove buttons. */
  isDisabled?: boolean;
}

const AppInputFieldArray = <T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  type = "text",
  errors,
  containerClass,
  inputClass,
  labelClass,
  addButtonText = "Add",
  addButtonClass,
  minFields = 1,
  isDisabled = false,
}: InputFieldArrayProps<T>) => {
  const { fields, append, remove } = useFieldArray({
    control,
    name: name as ArrayPath<T>,
  });

  // Initialize with minFields if empty. Runs once on mount only — adding the
  // referenced values to the deps would re-seed the array as the user edits it.
  useEffect(() => {
    if (fields.length < minFields) {
      const fieldsToAdd = minFields - fields.length;
      for (let i = 0; i < fieldsToAdd; i++) {
        append("" as never);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const defaultInputClass =
    "flex w-full items-center self-stretch px-3 py-1.5 rounded-md border border-gray-400 bg-white";

  // Array-level error (e.g. min/max length). `get` resolves nested paths
  // like "profile.tags", which errors[name] would miss.
  // Cast because newer react-hook-form types get()'s result as unknown.
  const fieldErrors = get(errors, name) as
    | ({ message?: string; root?: { message?: string } } & Record<
        number,
        { message?: string } | undefined
      >)
    | undefined;
  const errorMessage: string | undefined =
    typeof fieldErrors?.message === "string"
      ? fieldErrors.message
      : fieldErrors?.root?.message;

  return (
    <div className={containerClass}>
      {label && <Label className={cn("mb-2", labelClass)}>{label}</Label>}
      <div className="space-y-3">
        {fields.map((field, index) => {
          // Get individual field error
          const itemError: { message?: string } | undefined =
            fieldErrors?.[index];

          return (
            <div key={field.id}>
              <div className="flex items-center gap-2">
                <Input
                  {...control.register(`${name}.${index}` as never, {
                    valueAsNumber: type === "number",
                  })}
                  type={type}
                  placeholder={placeholder}
                  className={inputClass || defaultInputClass}
                  disabled={isDisabled}
                />
                {fields.length > minFields && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    disabled={isDisabled}
                    aria-label={`Remove item ${index + 1}`}
                    onClick={() => remove(index)}
                    className="shrink-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {itemError?.message && (
                <p className="text-red-500 text-sm mt-1">{itemError.message}</p>
              )}
            </div>
          );
        })}
      </div>
      {errorMessage && (
        <p className="text-red-500 text-sm mt-1">{errorMessage}</p>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={isDisabled}
        onClick={() => append("" as never)}
        className={cn("mt-3", addButtonClass)}
      >
        <Plus className="h-4 w-4 mr-2" />
        {addButtonText}
      </Button>
    </div>
  );
};

export default AppInputFieldArray;
