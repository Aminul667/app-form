# 🧩 app-form

**Type-safe form fields for React Hook Form, Zod and shadcn/ui, copied into your project by a CLI.**

![npm](https://img.shields.io/npm/v/app-form)
![license](https://img.shields.io/npm/l/app-form)
![downloads](https://img.shields.io/npm/dm/app-form)

---

## ✨ Features

- ✅ Built with `react-hook-form` and `zod`: field names, values and errors are typed from your schema
- ✅ Uses `Tailwind CSS` + `shadcn/ui` components, with either Radix or Base UI (shadcn's default)
- ✅ 13 fields: Input, Password, Textarea, Checkbox, Checkbox Group, Switch, Radio Group, Select, Combobox, Multi-Select, Date Picker, File Uploader and Input Field Array
- ✅ You own the code: fields are copied into your project, shadcn-style, one at a time or all at once
- ✅ A careful CLI: adds what a field depends on, never overwrites your edits, and prints the shadcn/ui command you need
- ✅ Works with Next.js App Router ("use client")

---

## 📖 Documentation

### 👉 **[app-form-client.vercel.app](https://app-form-client.vercel.app)**

- [Installation](https://app-form-client.vercel.app/docs/installation): set up a project in a few commands
- [Components](https://app-form-client.vercel.app/docs/components/input-field): a live demo, copy-ready code and a props table for every field
- [CLI](https://app-form-client.vercel.app/docs/cli): `list`, `add`, `init` and `--overwrite`
- [Examples](https://app-form-client.vercel.app/docs/examples/input-field): larger forms, including `setValue`, `watch`, `getValues` and `reset`

---

## 🚀 Getting Started

### 1. Set up shadcn/ui

Skip this if your project already uses shadcn/ui. Both component libraries shadcn offers, Base UI (the default) and Radix, are supported.

```bash
npx shadcn@latest init
```

This sets up Tailwind CSS, the `@/` import alias and `lib/utils.ts`, all of which the fields rely on.

### 2. Install peer dependencies

```bash
npm install react-hook-form zod @hookform/resolvers lucide-react
```

Requires **zod v4**. `lucide-react` is only used by the password field, combobox, multi-select, date picker, file uploader and input field array.

### 3. Add fields

```bash
npx app-form@latest add app-input-field app-date-picker
```

There's no need to install app-form itself: the CLI copies the files into your project, and nothing is imported from the package at runtime.

### 4. Add the shadcn/ui components they use

The CLI prints the exact command after adding fields, e.g.:

```bash
npx shadcn@latest add input label popover calendar
```

### 5. Build a form

```tsx
"use client";

import { z } from "zod";
import { AppForm } from "@/components/app-form/app-form";
import AppInputField from "@/components/app-form/fields/app-input-field";
import AppDatePicker from "@/components/app-form/fields/app-date-picker";
import { Button } from "@/components/ui/button";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  startDate: z.date({ message: "Pick a start date" }),
});

type FormValues = z.infer<typeof schema>;

export default function JoinForm() {
  return (
    <AppForm<FormValues> schema={schema} onSubmit={(data) => console.log(data)}>
      {({ register, control, formState: { errors } }) => (
        <>
          <AppInputField name="name" label="Name" register={register} errors={errors} />
          <AppDatePicker name="startDate" label="Start date" control={control} errors={errors} />
          <Button type="submit">Join</Button>
        </>
      )}
    </AppForm>
  );
}
```

`AppForm` creates the form from your schema and passes `register`, `control` and `errors` to its children. Input Field and Textarea take `register`; every other field takes `control`.

---

## ⚙️ CLI Usage

**List available components:**

```bash
npx app-form@latest list
```

Output:

```text
📦 Available app-form components:

  - app-form — Core form wrapper using react-hook-form and zod
  - app-input-field — Text input field integrated with AppForm
  - app-password-field — Password input with a show/hide button and optional live checklist
  - app-checkbox — Checkbox field integrated with AppForm
  - app-select-item — Select dropdown field integrated with AppForm
  - app-textarea — Multi-line textarea field integrated with AppForm
  - app-switch — Toggle switch field integrated with AppForm
  - app-radio-group — Single-choice radio group field integrated with AppForm
  - app-checkbox-group — Multiple-choice checkbox group field integrated with AppForm
  - app-combobox — Searchable single-select combobox integrated with AppForm
  - app-multi-select — Searchable multi-select with chips and optional selection limit
  - app-date-picker — Date picker (single date or range) with min/max dates and a year dropdown
  - app-input-field-array — Dynamic array of input fields with add/remove functionality
  - app-file-uploader — Image/file uploader with preview, drag-and-drop reordering, and size limits
```

**Add components (recommended):**

```bash
npx app-form@latest add app-input-field
# or several at once
npx app-form@latest add app-input-field app-textarea app-switch
```

What this does:

- Copies the files into `components/app-form/` (or `src/components/app-form/` if your project has a `src/` folder)
- Adds the core `app-form` component automatically if it isn't there yet
- Keeps files you already have: if one differs from the template, it is skipped and the CLI tells you how to replace it
- Lists the `shadcn/ui` components the field needs, as a ready-to-run command
- Warns about external dependencies (e.g. `lucide-react`) and a missing `lib/utils.ts`

**Add all components:**

```bash
npx app-form@latest init
```

Then add every shadcn/ui component they use:

```bash
npx shadcn@latest add input label checkbox select textarea switch radio-group popover command button calendar
```

### Updating components

After a new app-form release, replace your files with the new templates using `--overwrite`:

```bash
npx app-form@latest add app-input-field --overwrite
# or everything
npx app-form@latest init --overwrite
```

Files that already match the template are left alone. Files that differ are replaced, **including the shared `app-form.tsx`**, so any local edits to them are lost. Commit first if you want to review the changes.

Up to 2.6.0, the fields shared a file called `app-form.types.ts`. Each field now contains its own types, so the CLI no longer adds or changes that file. If you have one, keep it until every field has been updated and nothing imports it, then delete it.

---

## 📁 Generated File Structure

Once initialized, you'll get (under `src/` if your project has one):

<pre>
components/
└── app-form/
    ├── app-form.tsx
    └── fields/
        ├── app-input-field.tsx
        ├── app-input-field-array.tsx
        ├── app-password-field.tsx
        ├── app-textarea.tsx
        ├── app-checkbox.tsx
        ├── app-checkbox-group.tsx
        ├── app-switch.tsx
        ├── app-radio-group.tsx
        ├── app-select-item.tsx
        ├── app-combobox.tsx
        ├── app-multi-select.tsx
        ├── app-date-picker.tsx
        └── app-file-uploader.tsx
</pre>

All files are owned by your project and fully editable.

---

## 📄 License

ISC

Built by Md Aminul Islam (Rahat)
