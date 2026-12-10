"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import type { FieldDef } from "@/admin/resources";
import { initialState, type FormState } from "@/lib/form";
import { Checkbox, Field, FormMessage, Select, Submit, TextArea } from "@/components/ui/Form";

type Action = (s: FormState, fd: FormData) => Promise<FormState>;

function ImageField({ f, value, state }: { f: FieldDef; value: string; state: FormState }) {
  const [url, setUrl] = useState(state.values?.[f.name] ?? value);
  const showPreview = url && (url.startsWith("/") || url.startsWith("https://")) && !/youtu/.test(url);
  return (
    <div className="md:col-span-2">
      <p className="mb-2 block text-sm font-medium">{f.label}{f.required ? <span className="text-danger"> *</span> : <span className="opacity-50"> (optional)</span>}</p>
      <div className="grid gap-4 rounded-md border border-white/10 p-4 sm:grid-cols-[120px_1fr]">
        <div className="relative aspect-square overflow-hidden rounded bg-white/5">
          {showPreview ? <Image src={url} alt="" fill sizes="120px" className="object-cover" unoptimized={url.startsWith("/api/")} /> : <span className="grid h-full place-items-center text-xs text-chalk/40">No image</span>}
        </div>
        <div className="space-y-3">
          <Field name={`${f.name}__file`} label="Upload (JPG, PNG or WebP, max 8 MB)" type="file" accept="image/jpeg,image/png,image/webp" />
          <Field name={f.name} label="…or image path / link" defaultValue={value} state={state} onChange={(e) => setUrl(e.target.value)} hint={f.hint ?? "An upload replaces this value."} />
        </div>
      </div>
    </div>
  );
}

export function ResourceForm({ action, fields, values, relations, isNew, singular }: { action: Action; fields: FieldDef[]; values: Record<string, string>; relations: Record<string, { value: string; label: string }[]>; isNew: boolean; singular: string }) {
  const [state, formAction] = useActionState(action, initialState);
  return (
    <form action={formAction} className="space-y-6" encType="multipart/form-data">
      <div className="grid gap-5 md:grid-cols-2">
        {fields.map((f) => {
          const v = values[f.name] ?? (f.default !== undefined ? String(f.default) : "");
          const span = f.wide ? "md:col-span-2" : undefined;
          switch (f.type) {
            case "boolean":
              return (
                <div key={f.name} className={span ?? "md:col-span-2"}>
                  <Checkbox name={f.name} label={<>{f.label}{f.hint && <span className="block text-xs text-chalk/50">{f.hint}</span>}</>} defaultChecked={state.values ? state.values[f.name] === "on" : v === "true"} />
                </div>
              );
            case "textarea":
            case "richtext":
            case "tags":
              return <TextArea key={f.name} name={f.name} label={f.label} required={f.required} maxLength={f.max} rows={f.type === "richtext" ? 12 : f.type === "tags" ? 4 : 4} defaultValue={v} state={state} hint={f.hint} className={span ?? "md:col-span-2"} />;
            case "select":
              return <Select key={f.name} name={f.name} label={f.label} required={f.required} options={f.options ?? []} defaultValue={v} placeholder={f.required ? undefined : "—"} state={state} hint={f.hint} className={span} />;
            case "relation":
              return <Select key={f.name} name={f.name} label={f.label} required={f.required} options={relations[f.name] ?? []} defaultValue={v} placeholder={f.required ? "Choose…" : "— none —"} state={state} hint={f.hint} className={span} />;
            case "image":
              return <ImageField key={f.name} f={f} value={v} state={state} />;
            default:
              return (
                <Field
                  key={f.name}
                  name={f.name}
                  label={f.label}
                  required={f.required}
                  type={f.type === "datetime" ? "datetime-local" : f.type === "text" ? "text" : f.type}
                  maxLength={f.type === "text" ? f.max : undefined}
                  min={f.type === "number" ? f.min : undefined}
                  max={f.type === "number" ? f.max : undefined}
                  defaultValue={v}
                  state={state}
                  hint={f.hint}
                  className={span}
                />
              );
          }
        })}
      </div>
      <FormMessage state={state} />
      <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-white/10 bg-[#0b100d]/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6">
        <Submit>{isNew ? `Create ${singular.toLowerCase()}` : "Save changes"}</Submit>
      </div>
    </form>
  );
}
