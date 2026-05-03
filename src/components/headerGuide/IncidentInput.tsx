import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { incidentOptions } from "@/services/incidentRoutes";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface IncidentInputProps {
  variant?: "default" | "compact";
}

export const IncidentInput = ({ variant = "default" }: IncidentInputProps) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSelect = (value: string) => {
    const option = incidentOptions.find((o) => o.value === value);
    if (!option) return;
    if (isAuthenticated) {
      navigate(option.path);
    } else {
      navigate(`/login?redirect=${encodeURIComponent(option.path)}`);
    }
  };

  return (
    <Select onValueChange={handleSelect}>
      <SelectTrigger className={variant === "compact" ? "h-9 text-sm" : "h-12 text-base"}>
        <SelectValue placeholder={variant === "compact" ? "What happened?" : "Tell us what happened to you..."} />
      </SelectTrigger>
      <SelectContent>
        {incidentOptions.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            <div>
              <div className="font-medium">{opt.label}</div>
              {variant === "default" && (
                <div className="text-xs text-muted-foreground">{opt.description}</div>
              )}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
