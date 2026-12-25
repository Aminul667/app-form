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
import { CalendarIcon } from "lucide-react";

import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** Value stored by AppDatePicker in "range" mode. */
export type DateRangeValue = { from?: Date; to?: Date };

export interface FormDatePickerProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  errors?: FieldErrors<T>;
  /**
   * "single" stores a Date. "range" stores { from, to }.
   * Defaults to "single".
   */
  mode?: "single" | "range";
  /** Earliest selectable date. */
  minDate?: Date;
  /** Latest selectable date. */
  maxDate?: Date;
  /** Return true to disable a date, e.g. weekends. */
  disabledDates?: (date: Date) => boolean;
  /**
   * "dropdown" shows month and year selects, handy for birth dates.
   * Defaults to "label".
   */
  captionLayout?: "label" | "dropdown";
  /** Months shown side by side. Defaults to 1 (2 in range mode). */
  numberOfMonths?: number;
  /** Format the selected date(s). Defaults to the browser's locale. */
  formatDate?: (date: Date) => string;
  /** Show a "Clear" button in the popover. */
  clearable?: boolean;
  containerClass?: string;
  labelClass?: string;
  triggerClass?: string;
  contentClass?: string;
  calendarClass?: string;
  isDisabled?: boolean;
}

/* ---------------------------------- */
/* Helpers                             */
/* ---------------------------------- */

/** Accept Dates, ISO strings and timestamps (e.g. defaultValues from an API). */
const toDate = (value: unknown): Date | undefined => {
  if (value instanceof Date) return isNaN(value.getTime()) ? undefined : value;
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return isNaN(date.getTime()) ? undefined : date;
  }
  return undefined;
};

const toRange = (value: unknown): DateRangeValue | undefined => {
  if (!value || typeof value !== "object") return undefined;
  const { from, to } = value as { from?: unknown; to?: unknown };
  const range = { from: toDate(from), to: toDate(to) };
  return range.from || range.to ? range : undefined;
};

const defaultFormat = (date: Date) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);

/* ---------------------------------- */
/* Component                           */
/* ---------------------------------- */

const AppDatePicker = <T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  errors,
  mode = "single",
  minDate,
  maxDate,
  disabledDates,
  captionLayout = "label",
  numberOfMonths,
  formatDate = defaultFormat,
  clearable = false,
  containerClass = "space-y-2",
  labelClass,
  triggerClass,
  contentClass,
  calendarClass,
  isDisabled = false,
}: FormDatePickerProps<T>) => {
  const [open, setOpen] = useState(false);
  // Range mode: the start day picked so far. Kept here (not in the form)
  // until the end day is picked, so the form only ever holds full ranges.
  const [draft, setDraft] = useState<DateRangeValue>();

  // `get` resolves nested names like "trip.dates"; cast because newer
  // react-hook-form types its result as unknown.
  const fieldError = get(errors, name) as
    | (FieldError & { from?: FieldError; to?: FieldError })
    | undefined;
  const errorMessage =
    fieldError?.message ??
    fieldError?.from?.message ??
    fieldError?.to?.message;

  // Dates outside min/max (and any custom rule) can't be picked
  const disabled = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
    ...(disabledDates ? [disabledDates] : []),
  ];

  // The year dropdown needs bounds; default to a wide window
  const thisYear = new Date().getFullYear();
  const startMonth = minDate ?? new Date(thisYear - 100, 0);
  const endMonth = maxDate ?? new Date(thisYear + 10, 11);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const single = mode === "single" ? toDate(field.value) : undefined;
        const range = mode === "range" ? toRange(field.value) : undefined;

        const display =
          mode === "single"
            ? single && formatDate(single)
            : range?.from &&
              (range.to
                ? `${formatDate(range.from)} – ${formatDate(range.to)}`
                : `${formatDate(range.from)} – …`);

        const shared = {
          disabled,
          captionLayout,
          startMonth,
          endMonth,
          className: calendarClass,
        };

        return (
          <div className={containerClass}>
            {label && (
              <Label htmlFor={name} className={labelClass}>
                {label}
              </Label>
            )}
            <Popover
              open={open}
              onOpenChange={(next) => {
                setOpen(next);
                setDraft(undefined);
                if (!next) field.onBlur();
              }}
            >
              <PopoverTrigger
                id={name}
                type="button"
                disabled={isDisabled}
                className={cn(
                  "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-gray-400 bg-white px-3 py-1.5 text-left text-sm disabled:cursor-not-allowed disabled:opacity-50",
                  triggerClass
                )}
              >
                <span className={cn("truncate", !display && "text-muted-foreground")}>
                  {display ||
                    placeholder ||
                    (mode === "range" ? "Pick a date range" : "Pick a date")}
                </span>
                <CalendarIcon className="h-4 w-4 shrink-0 opacity-50" />
              </PopoverTrigger>
              <PopoverContent
                className={cn("w-auto p-0", contentClass)}
                align="start"
              >
                {mode === "single" ? (
                  <Calendar
                    {...shared}
                    mode="single"
                    selected={single}
                    defaultMonth={single}
                    numberOfMonths={numberOfMonths ?? 1}
                    onSelect={(date: Date | undefined) => {
                      // Clicking the selected day again just closes (use
                      // `clearable` to empty the field)
                      if (date) field.onChange(date);
                      setOpen(false);
                    }}
                  />
                ) : (
                  <Calendar
                    {...shared}
                    mode="range"
                    selected={
                      draft || range
                        ? { from: (draft ?? range)?.from, to: (draft ?? range)?.to }
                        : undefined
                    }
                    defaultMonth={range?.from}
                    numberOfMonths={numberOfMonths ?? 2}
                    onSelect={(
                      next: DateRangeValue | undefined,
                      day: Date
                    ) => {
                      // The first click starts a new range rather than
                      // stretching the saved one
                      if (!draft) {
                        setDraft({ from: day });
                        return;
                      }
                      // The second click completes it (clicking the start
                      // day again makes a one-day range)
                      field.onChange(
                        next?.from && next.to ? next : { from: day, to: day }
                      );
                      setDraft(undefined);
                      setOpen(false);
                    }}
                  />
                )}
                {clearable && (single || range) && (
                  <div className="border-t p-2">
                    <button
                      type="button"
                      onClick={() => {
                        field.onChange(undefined);
                        setOpen(false);
                      }}
                      className="w-full rounded-md px-2 py-1.5 text-sm hover:bg-slate-100"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </PopoverContent>
            </Popover>
            {errorMessage && (
              <p className="text-red-500 text-sm mt-1">{errorMessage}</p>
            )}
          </div>
        );
      }}
    />
  );
};

export default AppDatePicker;
