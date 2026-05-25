# LegendList + native context-menu overlap on fast fling

Minimal repro: when a **native-hosted view** (here `@expo/ui`'s `MenuView`, a
SwiftUI `UIMenu` host) is placed inside `LegendList` rows, **fast-flinging** a
large list makes those rows lag a frame behind their neighbours and render
**overlapping** the adjacent item. Slow scrolling is fine, and the overlap
**self-heals** once the list settles — so it reads as intermittent.

Uses `@legendapp/list@3.0.0-beta.56` and the `keyboard-chat` components
(`KeyboardChatLegendList`).

## Repro

```bash
bun install        # or: npm install / yarn
npx expo prebuild  # @expo/ui + keyboard-controller need a dev build (no Expo Go)
npx expo run:ios   # iOS; a native context menu (UIMenu) is the trigger
```

1. The list opens with ~120 alternating user (green, right) / assistant
   (white, full-width) messages of varying heights.
2. **Fast-fling** up through the history (a hard swipe, not a slow drag).
3. Watch the green user bubbles: mid-fling they sit **on top of** the
   assistant message below them. Stop scrolling → it corrects itself.
4. Toggle **"Wrap user rows in @expo/ui MenuView" OFF** (top switch) and
   repeat the fast fling → **no overlap**. Toggle back ON → overlap returns.

The switch is the entire report: the only variable is whether each row
contains a native `MenuView` host.

## Expected vs actual

- **Expected:** rows stay correctly positioned during a fling regardless of
  what they contain.
- **Actual:** rows containing a native `MenuView` overlap their neighbour
  during the fling, then settle correctly.

## Already ruled out

Toggling each of these did **not** change the overlap (the only differentiator
was the presence of `MenuView`):

- `recycleItems` on / off
- flat `estimatedItemSize` vs content-aware `getEstimatedItemSize`
- `drawDistance` (default vs large, to pre-measure ahead)
- `maintainVisibleContentPosition` on / off
- `contentContainerStyle.gap` vs per-item measured padding (the
  "disable separators / unique keys" suggestion from #301)

## Environment

| | |
|---|---|
| `@legendapp/list` | `3.0.0-beta.56` |
| expo | `~56.0.3` |
| react-native | `0.85.3` (New Architecture) |
| react | `19.2.3` |
| react-native-reanimated | `4.3.1` (+ `react-native-worklets` `0.8.1`) |
| react-native-keyboard-controller | `1.21.6` |
| @expo/ui | `~56.0.12` |
| Platform | iOS (simulator + device), iOS 26 |

## Notes

- The native view here is `@expo/ui` `MenuView`, but the suspected cause is
  general: any per-row child whose layout is applied on a different
  thread/pass than LegendList's per-item repositioning (native menus, video,
  maps, etc.) can lag during a fast fling.
- Workaround in our app: don't put the native menu in the row — present it
  on demand from a `Pressable` `onLongPress` (action sheet), keeping rows pure
  RN/Reanimated views.
