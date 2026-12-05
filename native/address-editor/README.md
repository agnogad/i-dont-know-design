# Delivery address

Edit a delivery address, leave a field empty, then save and reopen it. The Before and After buttons switch between two implementations with the same sample address and validation rules. Each edition starts fresh when selected. Addresses stay in memory for the demo session.

| Before | After |
| --- | --- |
| ![Original form](../../examples/address-editor/before.png) | ![Revised form with visible field labels](../../examples/address-editor/after.png) |

Both images were captured from Expo for web at 390 × 844. This hand-built comparison demonstrates the mobile guide independently of the agent-generated web benchmark.

## Run

Use Node 22.13+ and npm. From this directory:

```sh
npm ci
npm start
```

Use an Expo Go client compatible with SDK 55, an Android emulator or an iOS simulator. For a browser preview, run `npm run web`.

## Verify

From the repository root, run `npm run check -- native/address-editor/Before.jsx` and repeat with `After.jsx`. Before returns exit code 2 with two Floor findings, `fixed-text-size` and `keyboard-cover`. After passes. Its inline Reflex waiver documents why a fixed form with three fields can render all inputs in one scroll view.

From this directory, run the following with Python 3 available for the local static server:

```sh
npm run export
npx playwright install chromium
npm test
```

The export builds Android, iOS and web bundles. The browser tests exercise invalid input, error focus, trimming, save and re-edit, and keyboard submission at a compact viewport. Set `CAPTURE_GALLERY=1` to refresh the two screenshots during the tests.

On a device, enable large system text, focus the postal code input with the software keyboard open, and check that the label, value and save action remain reachable. Leave the town empty, save, and check focus and the spoken error with TalkBack or VoiceOver. These checks require a native runtime.
