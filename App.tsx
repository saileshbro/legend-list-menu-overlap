import type { LegendListRef } from "@legendapp/list";

import { MenuView } from "@expo/ui/community/menu";
import { KeyboardChatLegendList } from "@legendapp/list/keyboard-chat";
import { useMemo, useRef, useState } from "react";
import { SafeAreaView, StyleSheet, Switch, Text, View } from "react-native";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useSharedValue } from "react-native-reanimated";

type Msg = { id: string; role: "user" | "assistant"; text: string };

const LOREM =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod " +
  "tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, " +
  "quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. " +
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore.";

// Heterogeneous, variable-height messages — short user prompts, long assistant
// replies — mirrors a real chat. The height variance is what makes the
// mispositioning during a fast fling visible.
function makeMessages(n: number): Msg[] {
  const out: Msg[] = [];
  for (let i = 0; i < n; i++) {
    if (i % 2 === 0) {
      out.push({ id: String(i), role: "user", text: `Question #${i}: ${LOREM.slice(0, 30 + (i % 70))}` });
    } else {
      out.push({ id: String(i), role: "assistant", text: `Reply #${i}. ${LOREM.slice(0, 140 + ((i * 37) % 220))}` });
    }
  }
  return out;
}

export default function App() {
  // Flip this OFF and the overlap disappears — that is the whole report.
  const [useMenu, setUseMenu] = useState(true);
  const data = useMemo(() => makeMessages(120), []);
  const listRef = useRef<LegendListRef>(null);
  // KeyboardChatLegendList forwards this to its KeyboardChatScrollView.
  const contentInsetEndAdjustment = useSharedValue(0);

  const renderItem = ({ item }: { item: Msg }) => {
    if (item.role !== "user") {
      return (
        <View style={styles.assistantRow}>
          <Text style={styles.assistantText}>{item.text}</Text>
        </View>
      );
    }
    const bubble = (
      <View style={styles.userBubble}>
        <Text style={styles.userText}>{item.text}</Text>
      </View>
    );
    return (
      <View style={styles.userRow}>
        {useMenu ? (
          <MenuView
            shouldOpenOnLongPress
            actions={[{ id: "copy", title: "Copy" }]}
            onPressAction={() => {}}
          >
            {bubble}
          </MenuView>
        ) : (
          bubble
        )}
      </View>
    );
  };

  return (
    <KeyboardProvider>
      <SafeAreaView style={styles.root}>
        <View style={styles.toolbar}>
          <Text style={styles.toolbarText}>Wrap user rows in @expo/ui MenuView</Text>
          <Switch value={useMenu} onValueChange={setUseMenu} />
        </View>
        <KeyboardChatLegendList
          ref={listRef}
          data={data}
          keyExtractor={(m: Msg) => m.id}
          renderItem={renderItem}
          estimatedItemSize={80}
          recycleItems
          maintainVisibleContentPosition
          contentInsetEndAdjustment={contentInsetEndAdjustment}
          contentContainerStyle={styles.listContent}
          style={styles.flex}
        />
      </SafeAreaView>
    </KeyboardProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  flex: { flex: 1 },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#333",
  },
  toolbarText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  listContent: { paddingHorizontal: 12, paddingVertical: 12, gap: 12 },
  userRow: { alignSelf: "flex-end", maxWidth: "80%", alignItems: "flex-end" },
  userBubble: { backgroundColor: "#34d399", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14 },
  userText: { color: "#06281d", fontSize: 16 },
  assistantRow: { alignSelf: "stretch" },
  assistantText: { color: "#fff", fontSize: 16, lineHeight: 22 },
});
