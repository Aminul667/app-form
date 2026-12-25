"use client";

import { useState } from "react";
import {
  Control,
  FieldError,
  FieldErrors,
  FieldValues,
  get,
  Path,
  useController,
} from "react-hook-form";
import { Check, Circle, Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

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

const AppPasswordField = <T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  errors,
  autoComplete = "current-password",
  requirements,
  containerClass,
  labelClass,
  inputClass,
  requirementsClass,
  isDisabled = false,
}: FormPasswordFieldProps<T>) => {
  const [visible, setVisible] = useState(false);
  const { field } = useController({ name, control });
  const value: string = field.value ?? "";

  // `get` resolves nested names like "account.password"; cast because newer
  // react-hook-form types its result as unknown.
  const fieldError = get(errors, name) as FieldError | undefined;

  const errorId = `${name}-error`;
  const requirementsId = `${name}-requirements`;
  const describedBy =
    [
      requirements?.length ? requirementsId : null,
      fieldError ? errorId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={containerClass}>
      {label && (
        <Label htmlFor={name} className={cn("mb-2", labelClass)}>
          {label}
        </Label>
      )}
      <div className="relative">
        <Input
          {...field}
          value={value}
          id={name}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          // Keep a visible password out of spellcheckers and autocorrect
          spellCheck={false}
          autoCapitalize="none"
          disabled={isDisabled}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            // ms-reveal: Edge draws its own eye button; hide it so there's one
            "w-full rounded-md border border-gray-400 bg-white px-3 py-1.5 pr-10 [&::-ms-reveal]:hidden",
            inputClass
          )}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          disabled={isDisabled}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-controls={name}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:opacity-50"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden />
          ) : (
            <Eye className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>

      {requirements && requirements.length > 0 && (
        <ul
          id={requirementsId}
          className={cn("mt-2 space-y-1 text-sm", requirementsClass)}
        >
          {requirements.map((rule) => {
            const met = rule.test(value);
            return (
              <li
                key={rule.label}
                className={cn(
                  "flex items-center gap-2",
                  met ? "text-green-700" : "text-muted-foreground"
                )}
              >
                {met ? (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                )}
                {rule.label}
                <span className="sr-only">{met ? "(met)" : "(not met)"}</span>
              </li>
            );
          })}
        </ul>
      )}

      {fieldError && (
        <p id={errorId} className="text-red-500 text-sm mt-1">
          {fieldError.message}
        </p>
      )}
    </div>
  );
};

export default AppPasswordField;
