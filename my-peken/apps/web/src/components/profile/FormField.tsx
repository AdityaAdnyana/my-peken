import { cn } from "../../lib/utils";
import { Label } from "../ui/label";

interface FormFieldProps {
  htmlFor: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

export function FormField({
  htmlFor,
  label,
  required = false,
  optional = false,
  error,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label
        htmlFor={htmlFor}
        className="text-xs font-semibold text-mypeken-black"
      >
        {label}
        {required && <span className="text-destructive">*</span>}
        {optional && (
          <span className="font-normal text-mypeken-gray">(opsional)</span>
        )}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
