import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { AffixInput } from "./affix-input";
import { FormField } from "./form-field";

type ProPerksProps = {
  title: string;
  subdomainLabel: string;
  subdomainNotice: string;
  subdomainPlaceholder: string;
  subdomain: string;
  onSubdomainChange: (value: string) => void;
  whiteLabelTitle: string;
  whiteLabelDesc: string;
  isWhiteLabel: boolean;
  onWhiteLabelChange: (value: boolean) => void;
  idPrefix: string;
};

function ProPerks({
  title,
  subdomainLabel,
  subdomainNotice,
  subdomainPlaceholder,
  subdomain,
  onSubdomainChange,
  whiteLabelTitle,
  whiteLabelDesc,
  isWhiteLabel,
  onWhiteLabelChange,
  idPrefix,
}: ProPerksProps) {
  const inputId = `${idPrefix}-subdomain`;

  return (
    <div className="pt-4 border-t border-border space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" />
          <span>{title}</span>
        </span>
        <Badge variant="outline" className="text-xs font-mono border-border text-foreground">
          PRO
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label={subdomainLabel} htmlFor={inputId} hint={subdomainNotice}>
          <AffixInput
            id={inputId}
            value={subdomain}
            placeholder={subdomainPlaceholder}
            onChange={(value) => onSubdomainChange(value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
            prefix="https://"
            suffix=".pagepod.dev"
          />
        </FormField>

        <label className="flex cursor-pointer select-none items-start gap-2.5 sm:pt-6">
          <Checkbox checked={isWhiteLabel} onCheckedChange={onWhiteLabelChange} className="mt-0.5" />
          <div>
            <span className="block text-sm font-medium text-foreground">{whiteLabelTitle}</span>
            <span className="block text-xs leading-tight text-muted-foreground">{whiteLabelDesc}</span>
          </div>
        </label>
      </div>
    </div>
  );
}

export { ProPerks };
