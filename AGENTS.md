# AGENTS.md - Satiety Project Guidelines

## Overview

This is a Next.js 16 project using the App Router, TypeScript strict mode, Tailwind CSS v4, and shadcn/ui components (radix-maia style).

---

## Build / Lint / Test Commands

### Package Manager
- **MUST** use `bun` as the package manager (not npm/yarn/pnpm)

### Commands
```bash
bun run dev      # Start development server
bun run build    # Production build
bun run start    # Start production server
bun run lint     # Run ESLint
```

### Running a Single Test
- **No testing framework is currently configured**
- If tests are added, document the single-test command here

---

## Project Structure

```
satiety/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Home page
│   └── globals.css         # Global styles + Tailwind
├── components/
│   ├── ui/                 # Reusable UI components (shadcn/ui)
│   └── *.tsx               # Feature/page components
├── lib/
│   └── utils.ts            # Utility functions (cn helper)
├── public/                 # Static assets
├── components.json         # shadcn/ui configuration
└── tsconfig.json           # TypeScript configuration
```

---

## Code Style Guidelines

### Imports

**MUST** use path aliases for absolute imports:
```typescript
// Good
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

// Bad
import { cn } from "../../lib/utils"
```

**Import Order** (organize imports in this order):
1. External libraries (React, Next.js, Radix UI)
2. Internal utilities (`@/lib/*`)
3. Internal components (`@/components/*`)
4. Types (use `import type` for type-only imports)

```typescript
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

import type { Metadata } from "next"
```

### Formatting

- **MUST** use double quotes for strings in TypeScript/TSX
- **MUST** omit semicolons (project uses no-semicolon style)
- Indentation: 2 spaces
- Max line length: ~100 characters (soft limit)

### TypeScript

**MUST** use strict TypeScript:
- `strict: true` is enabled in tsconfig.json
- **NEVER** use `any` type without explicit justification
- **MUST** use `React.ComponentProps<>` for extending HTML element props
- **MUST** use `import type` for type-only imports

```typescript
// Component props pattern
function Button({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  // ...
}
```

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Components | PascalCase | `Button`, `CardHeader` |
| Functions | camelCase | `cn`, `buttonVariants` |
| Files (components) | kebab-case | `input-group.tsx`, `alert-dialog.tsx` |
| Files (single word) | lowercase | `button.tsx`, `card.tsx` |
| CSS variables | kebab-case | `--primary-foreground` |
| Variants | camelCase | `variant`, `size`, `asChild` |

### Components

**MUST** follow shadcn/ui patterns:

1. **Use functional components** (no class components)
2. **Use `data-slot` attributes** for styling hooks
3. **Use CVA** for variant definitions
4. **Use `cn()` helper** for className merging

```typescript
"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-4xl ...",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        outline: "border-border bg-input/30",
        // ...
      },
      size: {
        default: "h-9 px-3",
        sm: "h-8 px-3",
        // ...
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
```

**Client Components:**
- **MUST** add `"use client"` directive at the top of files that use:
  - React hooks (useState, useEffect, useRef, etc.)
  - Browser APIs
  - Event handlers

### Styling

**MUST** use Tailwind CSS v4 with CSS variables:

- Use semantic color tokens: `bg-primary`, `text-foreground`, `border-border`
- **NEVER** use hardcoded colors like `bg-blue-500`
- Use the `cn()` utility for conditional classes
- Border radius tokens: `rounded-4xl`, `rounded-2xl`, `rounded-xl`

```typescript
// Good
className={cn("bg-primary text-primary-foreground", className)}

// Bad
className={`bg-blue-500 text-white ${className}`}
```

### Error Handling

- **MUST** handle errors gracefully in async operations
- **SHOULD** use error boundaries for component error handling
- **SHOULD** provide user-friendly error messages

### Icons

**MUST** use Lucide React icons:
```typescript
import { ChevronDownIcon, CheckIcon } from "lucide-react"
```

---

## Dependencies

### Core
- Next.js 16.1.1 (App Router)
- React 19.2.3
- TypeScript 5.x

### UI
- Tailwind CSS v4
- shadcn/ui (radix-maia style)
- Radix UI primitives
- Class Variance Authority
- Lucide React icons

### Utilities
- clsx + tailwind-merge (via `cn()` helper)

---

## Configuration Files

- `tsconfig.json` - TypeScript config (strict mode, path aliases)
- `eslint.config.mjs` - ESLint flat config (Next.js rules)
- `postcss.config.mjs` - PostCSS with Tailwind
- `next.config.ts` - Next.js configuration
- `components.json` - shadcn/ui configuration

---

## Common Patterns

### Adding a New UI Component

1. Create file in `components/ui/` with kebab-case naming
2. Add `"use client"` if using hooks/events
3. Import `cn` from `@/lib/utils`
4. Define variants with CVA if needed
5. Add `data-slot` attribute for styling hooks
6. Export component and variants

### Using the cn() Utility

```typescript
import { cn } from "@/lib/utils"

// Merge classes conditionally
cn("base-class", isActive && "active-class", className)

// With CVA variants
cn(buttonVariants({ variant, size }), className)
```

---

## Do Not

- **NEVER** use npm/yarn/pnpm (use bun)
- **NEVER** use `any` type without justification
- **NEVER** use relative imports when path aliases work
- **NEVER** use hardcoded color values
- **NEVER** skip `"use client"` directive when required
- **NEVER** use class components
