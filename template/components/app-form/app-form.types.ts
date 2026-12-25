import React from "react";
import {
  FieldErrors,
  UseFormRegister,
  FieldValues,
  Path,
  Control,
} from "react-hook-form";

// input field props
export interface InputFieldProps<T extends FieldValues = FieldValues> {
  name: Path<T>;
  label?: string;
  placeholder?: string;
  type?: string;
  containerClass?: string;
  inputClass?: string;
  labelClass?: string;
  isDisabled?: boolean;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
}

// password field props

/** One line of the password checklist. */
export interface PasswordRequirement {
  label: string;
  /** Return true when the password meets this rule. */
  test: (value: string) => boolean;
}

export interface FormPasswordFieldProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  errors?: FieldErrors<T>;
  /**
   * Tells password managers whether to fill or suggest a password. Use
   * "new-password" on sign-up and change-password forms.
   * Defaults to "current-password".
   */
  autoComplete?: "current-password" | "new-password" | "off";
  /**
   * Checklist shown under the field, ticked off as the user types. Display
   * only: enforce the same rules in your schema.
   */
  requirements?: PasswordRequirement[];
  containerClass?: string;
  labelClass?: string;
  inputClass?: string;
  requirementsClass?: string;
  isDisabled?: boolean;
}

// Option type
export interface Option<T = string> {
  label: string;
  value: T;
}

// select props
export interface FormSelectProps<T extends FieldValues, TValue = string> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  options: Option<TValue>[];
  errors?: FieldErrors<T>;
  parseValue?: (val: string) => TValue;
  containerClass?: string;
  labelClass?: string;
  triggerClass?: string;
  contentClass?: string;
  itemClass?: string;
  isDisabled?: boolean;
}

// textarea props
export interface TextareaFieldProps<T extends FieldValues = FieldValues> {
  name: Path<T>;
  label?: string;
  placeholder?: string;
  rows?: number;
  containerClass?: string;
  textareaClass?: string;
  labelClass?: string;
  isDisabled?: boolean;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
}

// radio group props
export interface FormRadioGroupProps<T extends FieldValues, TValue = string> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  options: Option<TValue>[];
  errors?: FieldErrors<T>;
  parseValue?: (val: string) => TValue;
  orientation?: "vertical" | "horizontal";
  containerClass?: string;
  groupClass?: string;
  labelClass?: string;
  itemClass?: string;
  optionLabelClass?: string;
  isDisabled?: boolean;
}

// switch props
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

// checkbox group props
export interface FormCheckboxGroupProps<T extends FieldValues, TValue = string> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  options: Option<TValue>[];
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

// combobox (searchable single-select) props
export interface FormComboboxProps<T extends FieldValues, TValue = string> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  options: Option<TValue>[];
  errors?: FieldErrors<T>;
  parseValue?: (val: string) => TValue;
  /** Allow clearing the current selection by re-selecting it. */
  clearable?: boolean;
  containerClass?: string;
  labelClass?: string;
  triggerClass?: string;
  contentClass?: string;
  itemClass?: string;
  isDisabled?: boolean;
}

// multi-select (searchable combobox) props
export interface FormMultiSelectProps<T extends FieldValues, TValue = string> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  options: Option<TValue>[];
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

// checkbox props
export interface FormCheckboxProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label: string;
  icon?: React.ReactNode;
  errors?: FieldErrors<T>;
  labelClass?: string;
  containerClass?: string;
  checkboxClass?: string;
  isDisabled?: boolean;
}

// input field array props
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

// date picker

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

// file upload

export type UploadZoneCtx = {
  maxFileSizeMB: number;
  /** Max number of files allowed (the `maxImages` prop). */
  maxFiles: number;
  /** How many more files can still be added. */
  remaining: number;
  /** True while files are being dragged over the upload zone. */
  isDragging: boolean;
};

export interface FormImageUploadProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  maxImages?: number;
  maxFileSizeMB?: number;
  /**
   * Accepted file types, same syntax as the input's `accept` attribute
   * (e.g. "image/*", "application/pdf", ".png,.jpg"). Defaults to "image/*".
   * Also enforced for drag-and-drop, which bypasses the native attribute.
   */
  accept?: string;
  label?: string;
  labelClass?: string;
  containerClass?: string;
  uploadZoneInner?: React.ReactNode | ((ctx: UploadZoneCtx) => React.ReactNode);
}
