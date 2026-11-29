# Native Mobile Platform Guide

Load this file for iOS (SwiftUI, UIKit), Android (Jetpack Compose, Android Views/XML), and cross-platform mobile stacks (React Native, Expo, Flutter, Ionic/Capacitor).

**Core rule:** Never build a website inside a phone. No marketing hero inside an app, no hamburger drawer hiding 3–5 main tabs, no hover-only interactions, no hand-drawn back buttons that break native swipe/predictive back, and no tiny desktop text links.

---

## 1. iOS & iPadOS (SwiftUI / UIKit)

*Test: Would someone who has used an iPhone for 10 years trust this screen immediately?*

- **Navigation:** Bottom `TabView` for 2–5 peer destinations (tabs are places, never actions). `NavigationStack` for drilling in (large titles at root collapsing on scroll, inline deeper in). Sheets with detents for short side tasks; full-screen covers only for immersive flows.
- **Gestures & Safe Areas:** Preserve edge-swipe back (never break it with custom nav bars). Respect Dynamic Island, notch, and home indicator (`ignoresSafeArea()` for backgrounds only, never interactive controls).
- **Controls & Icons:** Prefer native `Toggle`, `Picker`, `Menu`, swipe actions, confirmation dialogs, and inset grouped `List` for settings (not stacks of rounded cards). Use **SF Symbols** matched to text style weight/scale. Minimum touch target **44×44pt**.
- **Type & Color:** Use Dynamic Type text styles (`.body`, `.headline`, `.title2`) or scale custom fonts with `relativeTo:` / `UIFontMetrics` so Accessibility XXXL text never clips. Use semantic colors (`Color.primary`, `secondary`, `systemBackground`, `separator`) + one accent tint.
- **Feedback:** Haptics via `.sensoryFeedback` / `UIFeedbackGenerator` for confirmations and selection changes (not every tap). Honor `accessibilityReduceMotion`.

**Simulator Verification Commands (when available):**
```bash
xcrun simctl io booted screenshot screen.png
xcrun simctl ui booted appearance dark
xcrun simctl ui booted content_size accessibility-extra-extra-extra-large
```

---

## 2. Android (Jetpack Compose / XML Views)

*Test: Would a long-time Android user trust this, or trip on an iOS clone?*

- **Navigation:** Material 3 `NavigationBar` for 3–5 peer destinations on phones; `NavigationRail` or permanent drawer on tablets/foldables (never stretch a phone layout across a tablet). One FAB only when a screen has one clear primary action.
- **Back & Edge-to-Edge:** Preserve system Back and predictive back (`BackHandler` / `OnBackPressedCallback` only to guard real data loss, never deprecated `onBackPressed`). Handle insets properly (`WindowInsets.safeDrawing`, `Modifier.imePadding()`) so keyboards and system bars never cover inputs or actions.
- **Controls & Icons:** Use Material 3 components (filled, tonal, outlined, text buttons; chips; bottom sheets; snackbars with Undo). Use **Material Symbols**. Minimum touch target **48×48dp**.
- **Type & Color:** Use `MaterialTheme.typography` with `sp` units so font scaling works cleanly. Define real `MaterialTheme.colorScheme` roles (`primary`, `onPrimary`, `surface`, `surfaceContainer`, `outline`, `error`)—if `Color.kt` still ships template `Purple40`/`Purple80`, replace it.
- **Feedback:** Material motion + honor system "Remove animations". Haptics via `LocalHapticFeedback` for meaningful actions.

**Emulator / Device Verification Commands (when available):**
```bash
adb exec-out screencap -p > screen.png
adb shell cmd uimode night yes
adb shell settings put system font_scale 2.0   # remember to restore previous value afterward
```

---

## 3. Cross-Platform Stacks (React Native / Expo / Flutter)

Share brand color, copy voice, and business logic—**adapt navigation and controls to each OS** rather than shipping an uncanny hybrid:

- **React Native / Expo:**
  - Always virtualize lists (`FlatList` / `FlashList` with `keyExtractor`—never `.map()` inside `ScrollView` for dynamic lists).
  - Wrap forms in `KeyboardAvoidingView` (or `react-native-keyboard-controller`) + `keyboardShouldPersistTaps="handled"`.
  - Respect safe areas via `react-native-safe-area-context` (`SafeAreaView` / `useSafeAreaInsets`).
  - Use `hitSlop` to meet 44pt/48dp targets on compact icons; use `Pressable` with visible pressed feedback; allow font scaling (`allowFontScaling` kept `true`).
  - Prefer native navigation (`expo-router` / `@react-navigation/native-stack` + native tabs/headers) so swipe-back and predictive back stay intact.
- **Flutter:**
  - Never leave starter `Colors.deepPurple` seed themes in `ThemeData`.
  - Use `ListView.builder` / `SliverList` instead of `ListView(children: ...)` for dynamic collections.
  - Wrap content with `SafeArea` (edge-to-edge backgrounds allowed) and `resizeToAvoidBottomInset: true` / scroll padding for keyboards.
  - Respect `MediaQuery.textScalerOf(context)` and avoid fixed heights that clip scaled text.
  - Use `PopScope` (not deprecated `WillPopScope`) only when guarding unsaved data loss.

---

## 4. Honest Reporting on Mobile

- Simulators and emulators verify **layout, dark mode, and large text**—they do *not* prove 60/120fps scroll smoothness, real-device haptics, or gesture feel. Always state whether you verified on a simulator, real device, or code-only, and keep `Performance: Not profiled` unless measured with Instruments / Android Profiler / Flutter DevTools on a profile/release build.
