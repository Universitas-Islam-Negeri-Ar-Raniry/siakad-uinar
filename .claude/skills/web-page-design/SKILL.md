---
name: web-page-design
description: Design and improve responsive React web pages using the project's existing architecture, shadcn/ui, Tailwind CSS, Boneyard components, Framer Motion, and Lucide React. Use when asked to create, redesign, or improve website pages and UI.
---

# Web Page Design Skill

## 1. Purpose

Create modern, clean, responsive, and visually consistent web interfaces while preserving the existing project architecture and business logic.

This skill focuses on:

- Visual design and layout.
- Typography and spacing.
- Color and visual hierarchy.
- Responsive design.
- UI interactions and animations.
- Loading, empty, and error states.
- Consistent component presentation.

This skill is an additional design guideline. When working on CRUD modules, it must work together with the `generate-crud-form` skill.

## 2. Skill Priority and Compatibility

When multiple skills are used together, follow this priority:

1. Existing project architecture.
2. Existing reusable components and hooks.
3. Business logic and API integration.
4. TypeScript types and form validation.
5. Existing design system and theme.
6. Visual design improvements.
7. Animations and decorative effects.

### Compatibility with `generate-crud-form`

When both skills are active:

- `generate-crud-form` owns CRUD architecture, API integration, data handling, form logic, and validation.
- `web-page-design` owns visual presentation, layout, spacing, typography, responsive behavior, and animations.
- Do not replace the CRUD skill's required components with custom alternatives.
- Do not modify business logic merely to achieve a visual effect.
- Preserve existing hooks, API endpoints, validation, payload transformation, and event handlers.

## 3. Project Technology Stack

Use the project's existing technology stack:

- React 19
- TypeScript with strict typing
- React Router DOM
- TanStack Form
- TanStack Query
- Tailwind CSS
- shadcn/ui
- Boneyard JS
- Framer Motion / Motion
- Lucide React

Before implementing anything:

1. Inspect `package.json`.
2. Inspect the existing folder structure.
3. Inspect existing page implementations.
4. Inspect reusable components and hooks.
5. Inspect the existing theme and Tailwind configuration.
6. Identify existing Boneyard components and their usage patterns.

Never assume a package, component, or API exists without checking the project.

## 4. Design Principles

### Visual hierarchy

Every page must have a clear visual hierarchy:

- Page title should be easy to identify.
- Supporting descriptions should be visually secondary.
- Primary actions should be easy to find.
- Related content should be grouped logically.
- Important information should stand out without excessive decoration.

### Layout and spacing

Use consistent spacing throughout the application.

- Use Tailwind spacing utilities.
- Avoid arbitrary spacing values unless necessary.
- Keep content aligned.
- Avoid unnecessarily nested containers.
- Use appropriate whitespace to separate sections.
- Keep layouts readable on different screen sizes.

### Typography

- Use the project's existing font configuration.
- Establish consistent heading sizes.
- Use appropriate font weights.
- Avoid excessive font-size variations.
- Keep supporting text readable.
- Use muted text colors for secondary information.

### Colors

- Follow the existing application theme.
- Prefer semantic color tokens.
- Support light and dark themes when configured.
- Avoid introducing unrelated color palettes.
- Use status colors consistently.

### Components

- Prefer existing reusable components.
- Use shadcn/ui components when appropriate.
- Use Boneyard components according to their existing implementation.
- Avoid creating duplicate components.
- Avoid unnecessary custom CSS.

## 5. Mandatory Boneyard Skeleton

**Boneyard Skeleton is mandatory for loading states.**

Every page or component that loads asynchronous data must provide an appropriate loading skeleton using the existing Skeleton component from Boneyard.

### Mandatory rules

1. Always use Boneyard Skeleton for loading placeholders.
2. Inspect the existing project to find the correct Skeleton import and usage pattern before implementation.
3. Follow the existing Boneyard Skeleton API and props exactly.
4. Do not substitute it with the Skeleton component from shadcn/ui.
5. Do not create custom skeleton components using plain `div` elements and animation utilities when Boneyard Skeleton is available.
6. Skeleton layout should resemble the actual content layout.
7. Use multiple skeleton elements when the page contains multiple sections or data columns.
8. Preserve the page structure while data is loading to minimize layout shifts.
9. Use consistent skeleton dimensions with the expected content.
10.   Do not display a blank page while waiting for asynchronous data.

### Required loading coverage

Apply Boneyard Skeleton to relevant loading states, including:

- Page-level data loading.
- Table and list loading.
- Detail data loading.
- Create/edit form data loading.
- Dashboard cards and statistics.
- Dropdown or select options when asynchronous loading requires a placeholder.
- Other asynchronous content that would otherwise appear blank.

### CRUD integration

When working with `generate-crud-form`:

- List pages must use Boneyard Skeleton while table data is loading.
- Edit pages must use Boneyard Skeleton while detail data is loading.
- Create/edit forms must use Boneyard Skeleton for asynchronously loaded content where appropriate.
- Preserve the existing loading logic and query state.
- Do not replace loading behavior with a different data-fetching mechanism.

### Example implementation guidance

The following is conceptual guidance, not a fixed component API:

```tsx
if (isLoading) {
   return <div className="space-y-4">{/* Use the actual Boneyard Skeleton component here */}</div>;
}
```

Before writing the actual implementation, inspect the project's existing Boneyard Skeleton usage and reproduce its correct import, props, and composition.

**A page with asynchronous loading is not considered complete if its loading state has no Boneyard Skeleton.**

## 6. Responsive Design

Every page must support:

- Mobile.
- Tablet.
- Desktop.

Guidelines:

- Use responsive Tailwind breakpoints.
- Avoid fixed widths that break smaller screens.
- Use responsive grid and flex layouts.
- Ensure buttons and inputs remain usable on mobile.
- Prevent horizontal overflow.
- Tables should follow the project's existing responsive table pattern.
- Adjust spacing and typography for smaller screens.

## 7. Animation and Interaction

Use Framer Motion or Motion only if already installed.

### Dependency detection

- If `framer-motion` exists, use imports from `framer-motion`.
- If `motion` exists, use imports from `motion/react`.
- If neither exists, do not install a new dependency without user approval.

### Animation guidelines

Use subtle animations for:

- Page entrance.
- Section appearance.
- Staggered list items.
- Modal and dialog transitions.
- Button and card interactions.
- Expandable content.

Avoid:

- Excessive animation.
- Unnecessary movement.
- Long animation durations.
- Animations that interfere with form interactions.
- Animations that make loading skeletons distracting.

Respect reduced-motion preferences.

## 8. Page States

Every page must consider the following states:

### Loading state

- Must use Boneyard Skeleton.
- Skeleton should resemble the actual page content.
- Avoid blank screens and unnecessary layout shifts.

### Empty state

- Display a clear message.
- Explain what content is missing.
- Provide an appropriate action when possible.
- Follow the existing empty-state component pattern.

### Error state

- Display an understandable error message.
- Provide retry functionality when appropriate.
- Follow the project's existing error-handling pattern.

### Success state

- Use the existing notification or feedback mechanism.
- Avoid introducing a new notification library.

## 9. CRUD Page Design Rules

When designing CRUD pages, follow `generate-crud-form` without changing its architecture.

### List page

Must preserve:

- `CardTable`
- `defineColumns`
- `DataTableAction`
- Existing endpoint configuration.
- Existing query hooks.
- Existing pagination and filtering logic.

Visual improvements may include:

- Better page header.
- Consistent action placement.
- Improved spacing.
- Responsive table layout.
- Clear status badges.
- Boneyard Skeleton for loading state.
- Proper empty and error states.

### Create and edit forms

Must preserve:

- `CardForms`
- `useAppForm`
- `useSubmitData`
- `form.AppField`
- `FieldSet`
- `FieldGroup`
- `div.row`
- Existing field components and validation.
- Existing payload transformation.
- Existing API integration.
- Boneyard Skeleton for asynchronous loading.

Visual improvements may include:

- Logical field grouping.
- Better section headings.
- Consistent form spacing.
- Responsive field columns.
- Clear primary and secondary actions.
- Improved form readability.

Do not replace the required form architecture with a custom implementation.

## 10. Code Quality

- Use TypeScript strict typing.
- Never use `any`.
- Avoid duplicated code.
- Prefer reusable components.
- Keep components focused and readable.
- Follow the existing project naming conventions.
- Follow the existing Prettier configuration.
- Do not introduce unnecessary dependencies.
- Do not modify unrelated files.
- Do not invent API fields, routes, or component props.

## 11. Implementation Workflow

Before implementation:

1. Inspect the existing project structure.
2. Read `package.json`.
3. Inspect the relevant page implementation.
4. Identify reusable UI components.
5. Identify the correct Boneyard Skeleton import and usage.
6. Check the existing theme and styling conventions.
7. Determine whether the task also requires `generate-crud-form`.

During implementation:

1. Preserve the existing application architecture.
2. Implement the requested layout.
3. Reuse existing components.
4. Apply responsive styles.
5. Add Boneyard Skeleton to asynchronous loading states.
6. Add empty and error states.
7. Add subtle animations only when appropriate.
8. Preserve existing business logic.

After implementation:

1. Review all modified files.
2. Verify imports and component props.
3. Verify responsive behavior.
4. Verify loading states use Boneyard Skeleton.
5. Verify empty and error states.
6. Run the available TypeScript/build checks when possible.
7. Fix errors introduced by the implementation.

## 12. Completion Checklist

Before considering the task complete, verify:

- [ ] Existing architecture is preserved.
- [ ] Existing reusable components are reused.
- [ ] Existing theme and design system are followed.
- [ ] Layout is responsive on mobile, tablet, and desktop.
- [ ] Typography and spacing are consistent.
- [ ] Boneyard Skeleton is used for asynchronous loading states.
- [ ] Skeleton follows the actual Boneyard API and existing project usage.
- [ ] Loading states do not display blank pages.
- [ ] Empty states are handled.
- [ ] Error states are handled.
- [ ] Animations are subtle and appropriate.
- [ ] TypeScript strict typing is maintained.
- [ ] No unnecessary dependencies are introduced.
- [ ] Existing business logic and API integration remain intact.

## 13. Final Report

After implementation, provide a concise report containing:

1. Files created or modified.
2. Design and layout changes.
3. Responsive improvements.
4. Loading states implemented with Boneyard Skeleton.
5. Empty and error state handling.
6. Animation or interaction improvements.
7. TypeScript/build check results.

If a required Boneyard component or its API cannot be identified in the project, explain the limitation instead of inventing an implementation.
