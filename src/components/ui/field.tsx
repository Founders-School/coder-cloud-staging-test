import * as React from "react";
import { Input } from "./input";

/* A labelled text field with the server's messages for it underneath. */
export function Field({
  label,
  errors,
  ...props
}: React.ComponentProps<"input"> & { label: string; errors?: string[] }) {
  const id = React.useId();
  const invalid = Boolean(errors?.length);
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-xs font-medium text-body">
        {label}
      </label>
      <Input
        id={id}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        {...props}
      />
      {invalid ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {errors?.join(" ")}
        </p>
      ) : null}
    </div>
  );
}
