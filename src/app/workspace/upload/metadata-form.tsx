"use client";

import type { Folder } from "@/db/schema";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AffixInput } from "@/components/project-form/affix-input";
import { CategoryPicker } from "@/components/project-form/category-picker";
import { FormField } from "@/components/project-form/form-field";
import { PinOptions } from "@/components/project-form/pin-options";
import { ProPerks } from "@/components/project-form/pro-perks";
import { TagInput } from "@/components/project-form/tag-input";
import { useLanguage } from "@/lib/i18n/context";
import { buildIndentedFolderList } from "@/lib/utils";
import type { UploadMetadata, UploadVisibility } from "./use-upload-form";

const SUGGESTED_TAGS = ["Canvas", "SVG", "Three.js", "Tailwind", "Vue", "React", "WebAudio", "ECharts"] as const;

type MetadataFormProps = {
  meta: UploadMetadata;
  onChange: (patch: Partial<UploadMetadata>) => void;
  onVisibilityChange: (visibility: UploadVisibility) => void;
  folders: Folder[];
  detectedLangHint: string | null;
  titlePlaceholder: string;
  isAdmin: boolean;
  isPro: boolean;
};

export function MetadataForm({
  meta,
  onChange,
  onVisibilityChange,
  folders,
  detectedLangHint,
  titlePlaceholder,
  isAdmin,
  isPro,
}: MetadataFormProps) {
  const { t } = useLanguage();
  const u = t.upload;

  const languageNames: Record<string, string> = { zh: u.langZh, en: u.langEn, other: u.langOther };
  const autoLabel = detectedLangHint
    ? u.languageAutoDetected.replace("{language}", languageNames[detectedLangHint] ?? u.langOther)
    : u.languageAuto;

  return (
    <Card>
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-base font-semibold text-foreground">{u.sectionMetadata}</CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label={u.titleLabel} htmlFor="upload-title">
            <Input
              id="upload-title"
              value={meta.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder={titlePlaceholder}
              className="h-9 text-sm"
            />
          </FormField>
          <FormField label={u.slugLabel} htmlFor="upload-slug">
            <AffixInput
              id="upload-slug"
              value={meta.slug}
              onChange={(slug) => onChange({ slug })}
              placeholder={u.slugPlaceholder}
              prefix={u.slugPrefix}
              mono
            />
          </FormField>
        </div>

        <FormField label={u.descLabel} htmlFor="upload-description">
          <Input
            id="upload-description"
            value={meta.description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder={u.descPlaceholder}
            className="h-9 text-sm"
          />
        </FormField>

        <FormField label={u.categoryLabel}>
          <CategoryPicker label={u.categoryLabel} value={meta.category} onChange={(category) => onChange({ category })} />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label={u.folderLabel} htmlFor="upload-folder" hint={u.folderHint}>
            <Select
              id="upload-folder"
              value={meta.folderId ?? ""}
              onValueChange={(value) => onChange({ folderId: value || null })}
              options={[
                { value: "", label: t.workspace.rootFolderOption },
                ...buildIndentedFolderList(folders).map((f) => ({ value: f.id, label: f.name, depth: f.depth })),
              ]}
            />
          </FormField>
          <FormField label={u.languageLabel} htmlFor="upload-language" hint={u.languageHint}>
            <Select
              id="upload-language"
              value={meta.language}
              onValueChange={(language) => onChange({ language })}
              options={[
                { value: "auto", label: autoLabel },
                { value: "zh", label: u.langZh },
                { value: "en", label: u.langEn },
                { value: "other", label: u.langOther },
              ]}
            />
          </FormField>
        </div>

        <FormField label={u.tagsLabel}>
          <TagInput
            tags={meta.tags}
            onChange={(tags) => onChange({ tags })}
            placeholder={u.tagPlaceholder}
            addLabel={u.addTag}
            removeLabel={u.removeTag}
            suggestions={SUGGESTED_TAGS}
            suggestionsLabel={u.recommendedTags}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
          <FormField label={u.visibilityLabel} htmlFor="upload-visibility">
            <Select
              id="upload-visibility"
              value={meta.visibility}
              onValueChange={(value) => onVisibilityChange(value as UploadVisibility)}
              options={[
                { value: "public", label: u.visibilityPublic },
                { value: "private", label: u.visibilityPrivate },
              ]}
            />
          </FormField>
          <PinOptions
            pinLabel={u.pinLabel}
            isPinned={meta.isPinned}
            onPinnedChange={(isPinned) => onChange({ isPinned })}
            globalPinLabel={isAdmin ? u.globalPinLabel : undefined}
            isGlobalPinned={meta.isGlobalPinned}
            onGlobalPinnedChange={(isGlobalPinned) => onChange({ isGlobalPinned })}
          />
        </div>

        {isPro && (
          <ProPerks
            idPrefix="upload"
            title={u.proPerksTitle}
            subdomainLabel={u.subdomainLabel}
            subdomainNotice={u.subdomainNotice}
            subdomainPlaceholder={meta.slug || "my-app"}
            subdomain={meta.customSubdomain}
            onSubdomainChange={(customSubdomain) => onChange({ customSubdomain })}
            whiteLabelTitle={u.whiteLabelTitle}
            whiteLabelDesc={u.whiteLabelDesc}
            isWhiteLabel={meta.isWhiteLabel}
            onWhiteLabelChange={(isWhiteLabel) => onChange({ isWhiteLabel })}
          />
        )}
      </CardContent>
    </Card>
  );
}
