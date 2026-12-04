import { Label } from "@/components/ui/label";

/**
 * Etiqueta + control + mensaje de error accesible.
 * children recibe las props de accesibilidad para el control.
 */
export default function Campo({
  id,
  label,
  error,
  hint,
  children,
  required = false,
}) {
  const describedBy =
    [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {required && !String(label).includes("*") ? " *" : ""}
      </Label>

      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-required": required,
        "aria-describedby": describedBy,
      })}

      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}

      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error.message}
        </p>
      )}
    </div>
  );
}
