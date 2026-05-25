# Native context-menu in list rows overlaps neighbours during fast fling (3.0.0-beta.56)

### Summary

When a **native-hosted view** is rendered inside `LegendList` rows — in our
case `@expo/ui`'s `MenuView` (a SwiftUI `UIMenu` host, used for a long-press
"Copy" menu on chat bubbles) — **fast-flinging** a large list makes those rows
lag a frame behind their neighbours and render **overlapping** the adjacent
item. Slow scrolling is fine, and the overlap **self-heals** once the list
settles, so it reads as intermittent. We hit it on the `keyboard-chat`
components (`KeyboardChatLegendList`) but it does not appear to be specific to
them.

### Minimal repro

Repro repo: https://github.com/saileshbro/legend-list-menu-overlap

```bash
bun install
npx expo prebuild   # @expo/ui + keyboard-controller need a dev build (no Expo Go)
npx expo run:ios
```

1. ~120 alternating user (green, right) / assistant (white, full-width)
   messages of varying heights.
2. **Fast-fling** up through history (hard swipe, not a slow drag).
3. The green user bubbles render **on top of** the assistant message below
   them mid-fling; stop scrolling → it corrects.
4. Toggle the top switch **"Wrap user rows in @expo/ui MenuView" OFF** and
   repeat → **no overlap**. Back ON → overlap returns.

The switch is the whole report: the only variable is whether each row contains
a native `MenuView` host.

### Expected vs actual

- **Expected:** rows stay correctly positioned during a fling regardless of
  their content.
- **Actual:** rows containing a native `MenuView` overlap their neighbour
  during the fling, then settle correctly.

### Already ruled out

Toggling each of these did **not** change the overlap — the only differentiator
was the presence of `MenuView`:

- `recycleItems` on / off
- flat `estimatedItemSize` vs content-aware `getEstimatedItemSize`
- `drawDistance` (default vs large, to pre-measure ahead)
- `maintainVisibleContentPosition` on / off
- `contentContainerStyle.gap` vs per-item measured padding (the
  "disable separators / ensure unique keys" suggestion from #301)

### Environment

| | |
|---|---|
| `@legendapp/list` | `3.0.0-beta.56` |
| expo | `56.0.3` |
| react-native | `0.85.3` (New Architecture) |
| react | `19.2.3` |
| react-native-reanimated | `4.3.1` (+ `react-native-worklets` `0.8.3`) |
| react-native-keyboard-controller | `1.21.6` |
| @expo/ui | `56.0.13` |
| Platform | iOS 26 (simulator + device) |

### Note

The native view here is `@expo/ui` `MenuView`, but the suspected cause looks
general: any per-row child whose layout is applied on a different thread/pass
than LegendList's per-item repositioning (native menus, video, maps, …) can
lag during a fast fling. Possibly related to #301 (closed, not reproduced) and
#335 (stale-container overlap, fixed in beta.2 — present here on beta.56 only
with the native child).
