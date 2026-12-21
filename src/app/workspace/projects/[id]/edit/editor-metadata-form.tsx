"use client";

import type { Folder } from "@/db/schema";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryPicker } from "@/components/project-form/category-picker";
import { FormField } from "@/components/project-form/form-field";
import { PinOptions } from "@/components/project-form/pin-options";
import { ProPerks } from "@/components/project-form/pro-perks";
import { TagInput } from "@/components/project-form/tag-input";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { useLanguage } from "@/lib/i18n/context";
import { buildIndentedFolderList } from "@/lib/utils";

export type EditorMetadata = {
  title: string;
  description: string;
  category: string;
  folderId: string | null;
  language: "zh" | "en" | "other";
  tags: string[];
  visibility: "public" | "private";
  isPinned: boolean;
  isGlobalPinned: boolean;
  isWhiteLabel: boolean;
  customSubdomain: string;
};

type EditorMetadataFormProps = {
  meta: EditorMetadata;
  onChange: (patch: Partial<EditorMetadata>) => void;
  folders: Folder[];
  slug: string;
  isAdmin: boolean;
};

export function EditorMetadataForm({ meta, onChange, folders, slug, isAdmin }: EditorMetadataFormProps) {
  const { t } = useLanguage();
  const e = t.editor;

  return (
    <div className="h-full overflow-y-auto">
      <PageContainer size="narrow" className="py-6 sm:py-8">
        <PageHeader title={e.metadataSectionTitle} />
        <Card>
          <CardContent className="p-5 space-y-4">
            <FormField label={e.titleLabel} htmlFor="edit-title">
              <Input
                id="edit-title"
                value={meta.title}
                onChange={(ev) => onChange({ title: ev.target.value })}
                className="h-9 text-sm"
              />
            </FormField>

            <FormField label={e.descLabel} htmlFor="edit-description">
              <Textarea
                id="edit-description"
                rows={3}
                value={meta.description}
                onChange={(ev) => onChange({ description: ev.target.value })}
                placeholder={e.descPlaceholder}
                className="min-h-[88px] resize-y py-2 text-sm"
              />
            </FormField>

            <FormField label={e.categoryLabel}>
              <CategoryPicker
                label={e.categoryLabel}
                value={meta.category}
                onChange={(category) => onChange({ category })}
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label={e.folderLabel} htmlFor="edit-folder" hint={e.folderHint}>
                <Select
                  id="edit-folder"
                  value={meta.folderId ?? ""}
                  onValueChange={(value) => onChange({ folderId: value || null })}
                  options={[
                    { value: "", label: t.workspace.rootFolderOption },
                    ...buildIndentedFolderList(folders).map((f) => ({ value: f.id, label: f.name, depth: f.depth })),
                  ]}
                />
              </FormField>
              <FormField label={e.languageLabel} htmlFor="edit-language" hint={e.languageHint}>
                <Select
                  id="edit-language"
                  value={meta.language}
                  onValueChange={(value) => onChange({ language: value as EditorMetadata["language"] })}
                  options={[
                    { value: "zh", label: e.langZh },
                    { value: "en", label: e.langEn },
                    { value: "other", label: e.langOther },
                  ]}
                />
              </FormField>
            </div>

            <FormField label={e.tagsLabel}>
              <TagInput
                tags={meta.tags}
                onChange={(tags) => onChange({ tags })}
                placeholder={e.tagPlaceholder}
                addLabel={e.addTag}
                removeLabel={e.removeTag}
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
              <FormField label={e.visibilityLabel} htmlFor="edit-visibility">
                <Select
                  id="edit-visibility"
                  value={meta.visibility}
                  onValueChange={(value) => onChange({ visibility: value as EditorMetadata["visibility"] })}
                  options={[
                    { value: "public", label: e.visibilityPublic },
                    { value: "private", label: e.visibilityPrivate },
                  ]}
                />
              </FormField>
              <PinOptions
                pinLabel={e.pinLabel}
                isPinned={meta.isPinned}
                onPinnedChange={(isPinned) => onChange({ isPinned })}
                globalPinLabel={isAdmin ? e.globalPinLabel : undefined}
                isGlobalPinned={meta.isGlobalPinned}
                onGlobalPinnedChange={(isGlobalPinned) => onChange({ isGlobalPinned })}
              />
            </div>

            <ProPerks
              idPrefix="edit"
              title={e.proPerksTitle}
              subdomainLabel={e.subdomainLabel}
              subdomainNotice={e.subdomainNotice.replace("{slug}", slug)}
              subdomainPlaceholder={slug}
              subdomain={meta.customSubdomain}
              onSubdomainChange={(customSubdomain) => onChange({ customSubdomain })}
              whiteLabelTitle={e.whiteLabelTitle}
              whiteLabelDesc={e.whiteLabelDesc}
              isWhiteLabel={meta.isWhiteLabel}
              onWhiteLabelChange={(isWhiteLabel) => onChange({ isWhiteLabel })}
            />
          </CardContent>
        </Card>
      </PageContainer>
    </div>
  );
}
