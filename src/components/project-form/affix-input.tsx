import { cn } from "@/lib/utils";

type AffixInputProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  mono?: boolean;
};

function AffixInput({ id, value, onChange, placeholder, prefix, suffix, mono }: AffixInputProps) {
  return (
    <div className="flex h-9 items-center rounded-md border border-input bg-transparent px-3 text-sm shadow-xs focus-within:ring-2 focus-within:ring-ring">
      {prefix ? <span className="mr-1 select-none font-mono text-xs text-muted-foreground">{prefix}</span> : null}
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground",
          mono && "font-mono"
        )}
      />
      {suffix ? <span className="ml-1 select-none text-xs text-muted-foreground">{suffix}</span> : null}
    </div>
  );
}

export { AffixInput };
