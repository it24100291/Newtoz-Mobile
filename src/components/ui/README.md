# Reusable UI library

`AppButton`, `AppCard`, `AppToast`, `AppInput`, `AppBadge`, and `AppAvatar` are reusable TypeScript components. Import from `src/components/ui`.

Wrap consumers in `ThemeProvider` and use `useAppTheme()` for the active theme and mode control. The preview route owns its theme provider and exposes a light/dark toggle without changing the existing app screens.

## Provisional tokens

The values in `src/theme/tokens.ts` are **provisional placeholders for LT009-D03**. They are **not approved LT012 tokens**. Replace them with the official LT012 values once they are supplied.

## Toast behavior

`AppToast` is controlled with `visible` and `onDismiss`. It automatically calls `onDismiss` after `autoDismissMs` (4 seconds by default). Set `autoDismissMs={0}` to keep a toast visible until the user presses its dismiss control.
