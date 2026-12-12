"use client";

import { useState } from "react";
import { Controller, FieldValues, FieldError, get } from "react-hook-form";
import { Check, ChevronsUpDown, X } from "lucide-react";

import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverAnchor,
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
import { FormMultiSelectProps } from "../app-form.types";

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
              {/* The bordered box is the anchor (positions the list and sets its
                  width). Chips and their remove buttons sit beside the trigger,
                  not inside it, so no button is nested in another button. */}
              <PopoverAnchor asChild>
                <div
                  aria-disabled={isDisabled || undefined}
                  className={cn(
                    "flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border border-gray-400 bg-white px-3 py-1.5 text-sm focus-within:ring-2 focus-within:ring-slate-300",
                    isDisabled && "cursor-not-allowed opacity-50",
                    triggerClass
                  )}
                >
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
                  <PopoverTrigger
                    id={name}
                    type="button"
                    disabled={isDisabled}
                    aria-label={label ? undefined : placeholder}
                    className="flex min-w-16 flex-1 items-center justify-between gap-2 self-stretch text-left outline-none disabled:cursor-not-allowed"
                  >
                    <span className="text-muted-foreground">
                      {selectedOptions.length === 0 ? placeholder : ""}
                    </span>
                    <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                  </PopoverTrigger>
                </div>
              </PopoverAnchor>
              <PopoverContent
                className={cn(
                  "w-(--radix-popover-trigger-width) p-0",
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