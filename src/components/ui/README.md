# Newtoz UI Design System

**Project:** NewtozApp (React Native / Expo)  
**Task:** LT009-D03 — UI Component Library

> **Token status:** All colors, spacing, typography sizes, and corner radii below are provisional placeholders for LT009-D03. They are not officially approved LT012 design tokens. Replace them with the approved LT012 specification when it is available.

## Overview

This library provides reusable, typed React Native components and a shared light/dark theme. Components are exported from `src/components/ui`. Theme values are centralized in `src/theme/tokens.ts`; `ThemeProvider` and `useAppTheme` are in `src/theme/ThemeProvider.tsx`.

Preview the components in the app at `/components-preview`.

## Theme and provisional tokens

| Token group | Available values |
| --- | --- |
| Theme modes | Light, dark |
| Color roles | Background, surface, muted surface, text, muted text, border, primary, secondary, disabled, success, error, warning, info, focus |
| Spacing | `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 20, `xxl` 24, `xxxl` 32 |
| Typography sizes | Caption 12, body 14, large body 16, title 18, heading 22, display 28 |
| Corner radii | `sm` 8, `md` 12, `lg` 18, `xl` 24, pill 999 |

Color values for both modes are in `provisionalTokens` in `src/theme/tokens.ts`. Consumers should use `useAppTheme()` rather than hardcoding these values.

```tsx
import { ThemeProvider, useAppTheme } from '../theme/ThemeProvider';

function Screen() {
  const { theme, mode, toggleMode } = useAppTheme();
  return null; // use theme.colors, theme.spacing, theme.typography, and theme.radii
}

export function App() {
  return <ThemeProvider><Screen /></ThemeProvider>;
}
```

## Components

### AppButton

Props include `title`, `onPress`, `variant`, `disabled`, `loading`, and standard pressable accessibility props. Variants: `primary`, `secondary`, `outline`, and `disabled`. Loading shows an activity indicator and prevents repeated presses.

```tsx
<AppButton title="Continue" onPress={onContinue} variant="primary" />
<AppButton title="Save" onPress={onSave} variant="outline" loading={saving} />
```

### AppCard

Use `variant="basic"` for general content, `variant="information"` for supporting information, or `variant="summary"` with `title` and `value` for dashboard metrics. Basic and information cards support children; all variants support an accessory element.

```tsx
<AppCard variant="information" title="Account" description="Your profile is ready." />
<AppCard variant="summary" title="Orders" value="12" />
```

### AppToast

Toast variants: `success`, `error`, `warning`, `information`. It is controlled through `visible` and `onDismiss`, with a required message and an optional title. It dismisses after 4 seconds by default. Set `autoDismissMs={0}` for manual dismissal only.

```tsx
<AppToast visible={visible} variant="success" message="Changes saved" onDismiss={() => setVisible(false)} />
```

### AppInput

Input variants: `text`, `password`, `search`. Supports required `label` and `placeholder`, controlled value/change props, `errorMessage`, and `disabled`. Password inputs include a visibility toggle; search inputs show a search icon.

```tsx
<AppInput label="Email" placeholder="name@example.com" value={email} onChangeText={setEmail} errorMessage={emailError} />
<AppInput variant="password" label="Password" placeholder="Enter your password" value={password} onChangeText={setPassword} />
```

### AppBadge

Compact status label with `neutral`, `success`, `error`, `warning`, or `information` variant and customizable text.

```tsx
<AppBadge label="Active" variant="success" />
```

### AppAvatar

Displays an image when `source` is supplied. If the image is absent or fails to load, it shows initials derived from `name`; size and accessibility label can be customized.

```tsx
<AppAvatar name="Alex Morgan" source={{ uri: avatarUrl }} size={48} />
```

## Theme switching

`ThemeProvider` exposes the active theme and `toggleMode` through `useAppTheme()`. Use the provider at the desired app subtree; the preview route wraps itself so its theme toggle remains local to the preview.

## File map

- `src/components/ui/` — components and barrel exports
- `src/components/ui/README.md` — this design-system guide
- `src/theme/tokens.ts` — provisional theme, color, spacing, typography, and radius values
- `src/theme/ThemeProvider.tsx` — theme context and hook
- `src/app/components-preview.tsx` — interactive preview of component states and variants
