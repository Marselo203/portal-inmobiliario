import { cn } from "@/lib/utils";

const controlStyles =
  "w-full rounded-xl border border-input bg-surface px-3 text-base placeholder:text-muted-foreground aria-invalid:border-danger disabled:opacity-60";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(controlStyles, "h-11", className)} {...props} />;
}

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(controlStyles, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(controlStyles, "min-h-32 py-2", className)} {...props} />;
}

type ControlProps = { id: string; name: string; "aria-invalid": boolean; "aria-describedby"?: string };

type FieldProps = {
  name: string;
  label: string;
  error?: string;
  hint?: React.ReactNode;
  className?: string;
  children: (control: ControlProps) => React.ReactNode;
};

/** Une etiqueta, control, ayuda y error, también para lectores de pantalla. */
export function Field({ name, label, error, hint, className, children }: FieldProps) {
  const messageId = `${name}-message`;
  const message = error || hint;
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <label htmlFor={name} className="text-sm font-semibold">
        {label}
      </label>
      {children({
        id: name,
        name,
        "aria-invalid": Boolean(error),
        "aria-describedby": message ? messageId : undefined,
      })}
      {message && (
        <p id={messageId} className={cn("text-sm", error ? "text-danger" : "text-muted-foreground")}>
          {message}
        </p>
      )}
    </div>
  );
}
