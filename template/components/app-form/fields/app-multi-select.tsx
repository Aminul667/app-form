"use client";

import { useState } from "react";
import {
  Control,
  Controller,
  FieldError,
  FieldErrors,
  FieldValues,
  get,
  Path,
} from "react-hook-form";
import { Check, ChevronsUpDown, X } from "lucide-react";

import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

export interface FormMultiSelectProps<T extends FieldValues, TValue = string> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  options: { label: string; value: TValue }[];
  errors?: FieldErrors<T>;
  parseValue?: (val: string) => TValue;
  /** Cap how many options can be selected. */
  maxSelected?: number;
  containerClass?: string;
  labelClass?: string;
  triggerClass?: string;
  contentClass?: string;
  itemClass?: string;
  chipClass?: string;
  isDisabled?: boolean;
}

const AppMultiSelect = <T extends FieldValues, TValue = string>({
  name,
  control,
  label,
  placeholder = "Select options",
  searchPlaceholder = "Search...",
  emptyText = "No results found.",
  options,
  errors,
  maxSelected,
  containerClass = "space-y-2",
  labelClass,
  triggerClass,
  contentClass,
  itemClass,
  chipClass,
  isDisabled = false,
}: FormMultiSelectProps<T, TValue>) => {
  // `get` resolves nested names like "address.city"; cast because newer
  // react-hook-form types its result as unknown.
  const fieldError = get(errors, name) as FieldError | undefined;
  const [open, setOpen] = useState(false);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const selected: TValue[] = Array.isArray(field.value)
          ? field.value
          : [];

        const isSelected = (value: TValue) => selected.includes(value);

        const toggle = (value: TValue) => {
          if (isSelected(value)) {
            field.onChange(selected.filter((v) => v !== value));
            return;
          }
          if (maxSelected && selected.length >= maxSelected) return;
          field.onChange([...selected, value]);
        };

        const remove = (value: TValue) => {
          field.onChange(selected.filter((v) => v !== value));
        };

        const selectedOptions = options.filter((o) => isSelected(o.value));

        return (
          <div className={containerClass}>
            {label && (
              <Label htmlFor={name} className={labelClass}>
                {label}
              </Label>
            )}
            <Popover open={open} onOpenChange={setOpen}>
              {/* The box opens the list. Selected chips (with their own remove
                  buttons) are rendered below it, so no button is nested in
                  another button. Works with Radix and Base UI shadcn popovers. */}
              <PopoverTrigger
                id={name}
                type="button"
                disabled={isDisabled}
                aria-label={label ? undefined : placeholder}
                className={cn(
                  "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-gray-400 bg-white px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50",
                  triggerClass
                )}
              >
                <span className="text-muted-foreground">
                  {selectedOptions.length === 0
                    ? placeholder
                    : `${selectedOptions.length} selected`}
                </span>
                <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
              </PopoverTrigger>
              <PopoverContent
                className={cn(
                  // Match the trigger's width: Radix and Base UI name the variable differently
                  "w-[var(--radix-popover-trigger-width,var(--anchor-width))] p-0",
                  contentClass
                )}
                align="start"
              >
                <Command>
                  <CommandInput placeholder={searchPlaceholder} />
                  <CommandList>
                    <CommandEmpty>{emptyText}</CommandEmpty>
                    <CommandGroup>
                      {options.map((opt) => {
                        const active = isSelected(opt.value);
                        const atLimit =
                          !!maxSelected &&
                          selected.length >= maxSelected &&
                          !active;
                        return (
                          <CommandItem
                            key={String(opt.value)}
                            value={opt.label}
                            disabled={atLimit}
                            onSelect={() => toggle(opt.value)}
                            className={cn("cursor-pointer", itemClass)}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                active ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {opt.label}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            {selectedOptions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {selectedOptions.map((opt) => (
                  <span
                    key={String(opt.value)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs",
                      chipClass
                    )}
                  >
                    {opt.label}
                    <button
                      type="button"
                      disabled={isDisabled}
                      aria-label={`Remove ${opt.label}`}
                      onClick={() => remove(opt.value)}
                      className="cursor-pointer rounded-full outline-none hover:bg-slate-300 focus-visible:bg-slate-300 disabled:cursor-not-allowed"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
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

export default AppMultiSelect;