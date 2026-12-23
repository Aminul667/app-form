# 🧩 app-form

**A CLI for generating reusable, type-safe form components using React Hook Form, Zod, Tailwind CSS, and shadcn/ui.**

![npm](https://img.shields.io/npm/v/app-form)
![license](https://img.shields.io/npm/l/app-form)
![downloads](https://img.shields.io/npm/dm/app-form)

---

## ✨ Features

- ✅ Built with `react-hook-form` and `zod`
- ✅ Uses `Tailwind CSS` + `shadcn/ui` components, with either Radix or Base UI (shadcn's default)
- ✅ Reusable form fields: Input, Textarea, Select, Checkbox, Radio, Switch, Combobox, Multi-Select, Date Picker, File/Image Upload, and more
- ✅ One-by-one component installation (shadcn-style)
- ✅ Dependency-aware CLI (auto-installs internal deps)
- ✅ Clear warnings for required shadcn & external packages
- ✅ Works with Next.js App Router ("use client")

---

## 📖 Documentation, Setup & Examples

Full setup instructions and live, copy-paste examples for every field are on the website:

### 👉 **[app-form-client.vercel.app](https://app-form-client.vercel.app)**

Visit the site for the complete setup guide and runnable examples — basic forms, login forms, and advanced programmatic control with `setValue`, `watch`, `getValues`, and `reset`.

---

## 🚀 Getting Started

### 1. Set up shadcn/ui

Skip this if your project already uses shadcn/ui. Both component libraries shadcn offers, Base UI (the default) and Radix, are supported.

```bash
npx shadcn@latest init
```

This sets up Tailwind CSS, the `@/` import alias and `lib/utils.ts`, all of which the generated components rely on.

### 2. Install peer dependencies

```bash
npm install react-hook-form zod @hookform/resolvers lucide-react
```

Requires **zod v4**. `lucide-react` is only used by the combobox, multi-select, date picker, file uploader and input field array.

### 3. Install the package

```bash
npm install app-form
```

---

## ⚙️ CLI Usage

**List available components:**

```bash
npx app-form list
```

Output:

```text
📦 Available app-form components:

  - app-form — Core form wrapper using react-hook-form and zod
  - app-input-field — Text input field integrated with AppForm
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

**Install components (recommended):**

```bash
npx app-form add app-input-field
# or several at once
npx app-form add app-input-field app-textarea app-switch
```

What this does:

- Copies the files into `components/app-form/` (or `src/components/app-form/` if your project has a `src/` folder)
- Adds the core `app-form` component automatically if it isn't there yet
- Keeps files you already have: if one differs from the template, it is skipped and the CLI tells you how to replace it
- Lists the `shadcn/ui` components the field needs, as a ready-to-run command
- Warns about external dependencies (e.g. `lucide-react`) and a missing `lib/utils.ts`

**Install all components:**

```bash
npx app-form init
```

### Updating components

After upgrading app-form, replace your files with the new templates using `--overwrite`:

```bash
npx app-form@latest add app-input-field --overwrite
# or everything
npx app-form@latest init --overwrite
```

Files that already match the template are left alone. Files that differ are replaced, **including the shared `app-form.tsx` and `app-form.types.ts`**, so any local edits to them are lost. Commit first if you want to review the changes.

### Add the shadcn/ui components

After each install the CLI prints exactly which shadcn/ui components are needed. For example, `app-input-field` needs:

```bash
npx shadcn@latest add input label
```

If you ran `npx app-form init`, you need all of them:

```bash
npx shadcn@latest add input label checkbox select textarea switch radio-group popover command button calendar
```

---

## 📁 Generated File Structure

Once initialized, you'll get (under `src/` if your project has one):

<pre>
components/
└── app-form/
    ├── app-form.tsx
    ├── app-form.types.ts
    └── fields/
        ├── app-input-field.tsx
        ├── app-input-field-array.tsx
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
