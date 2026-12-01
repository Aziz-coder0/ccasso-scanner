import React from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, { Circle, Ellipse, Line, Path, Polygon, Polyline, Rect } from "react-native-svg";
import { iconNodes } from "./iconNodes";

export const colors = {
  background: "#f9fcff", surface: "#ffffff", navy: "#071638", muted: "#49617f",
  blue: "#075ce5", blueSoft: "#edf5ff", border: "#e0e9f3", orange: "#ff8500",
  amberSoft: "#fff1db", green: "#13823b", greenSoft: "#e8f7ef",
  red: "#c63f36", redSoft: "#fff0ee", graySoft: "#eff4f9",
};

export function createStyles(definitions) {
  const families = { "400": "Inter_400Regular", "500": "Inter_500Medium", "600": "Inter_600SemiBold", "700": "Inter_700Bold", "800": "Inter_800ExtraBold", "900": "Inter_800ExtraBold" };
  return StyleSheet.create(Object.fromEntries(Object.entries(definitions).map(([name, style]) => [
    name, style.fontSize || style.fontWeight ? { ...style, fontFamily: families[style.fontWeight || "400"], fontWeight: "normal" } : style,
  ])));
}

const shapes = { circle: Circle, ellipse: Ellipse, line: Line, path: Path, polygon: Polygon, polyline: Polyline, rect: Rect };

export function Icon({ name, size = 22, color = colors.navy, strokeWidth = 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" accessible={false} aria-hidden={true}>
      {iconNodes[name]?.map(([shape, attributes], index) =>
        React.createElement(shapes[shape], { ...attributes, key: index })
      )}
    </Svg>
  );
}

export function IconButton({ name, label, onPress, disabled, color = colors.muted }) {
  return <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} onPress={onPress} disabled={disabled} style={[ui.iconButton, disabled && ui.disabled]}><Icon name={name} color={color} /></TouchableOpacity>;
}

export function Brand() {
  return <View><Text style={ui.brand}>CCASSO</Text><Text style={ui.brandSub}>SCANNER</Text></View>;
}

export function ConnectionBadge({ online }) {
  if (online == null) return <View style={[ui.connection, { backgroundColor: colors.graySoft }]}><ActivityIndicator size="small" color={colors.muted} /><Text style={[ui.connectionText, { color: colors.muted }]}>Checking network</Text></View>;
  return <View style={[ui.connection, !online && ui.connectionOffline]}><View style={[ui.dot, { backgroundColor: online ? colors.green : colors.orange }]} /><Text style={[ui.connectionText, !online && { color: "#a85800" }]}>{online ? "Online" : "Offline"}</Text></View>;
}

export function MetricStrip({ metrics, bordered = false }) {
  return <View style={[ui.metrics, bordered && ui.metricsBorder]}>{metrics.map(({ value, label, warning, labelColor, onPress }, index) => {
    const contents = <><Text style={[ui.metricValue, warning && { color: colors.orange }]}>{value}</Text><Text style={[ui.metricLabel, labelColor && { color: labelColor }, warning && { color: "#ba6100" }]}>{label}</Text></>;
    return <View key={label} style={[ui.metric, index > 0 && ui.metricDivider]}>{onPress ? <TouchableOpacity accessibilityRole="button" accessibilityLabel={`${value} ${label}`} onPress={onPress} style={ui.metricTouch}>{contents}</TouchableOpacity> : contents}</View>;
  })}</View>;
}

export function Button({ label, icon, iconEnd, onPress, busy = false, disabled = false, secondary = false, style }) {
  return <TouchableOpacity accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: disabled || busy, busy }} onPress={onPress} disabled={disabled || busy} activeOpacity={0.8} style={[ui.button, secondary && ui.secondaryButton, (disabled || busy) && ui.disabled, style]}>{busy ? <ActivityIndicator color={secondary ? colors.blue : "white"} /> : <>{icon && <Icon name={icon} size={21} color={secondary ? colors.blue : "white"} />}<Text style={[ui.buttonText, secondary && { color: colors.blue }]}>{label}</Text>{iconEnd && <Icon name={iconEnd} size={19} color={secondary ? colors.blue : "white"} />}</>}</TouchableOpacity>;
}

export function BottomNav({ navigation, active, pending = 0, disabled = false }) {
  return <View style={ui.nav}>{[{ route: "Modes", label: "Home", icon: "home" }, { route: "Sessions", label: "Attendance", icon: "calendar" }, { route: "Queue", label: "Sync", icon: "sync" }, { route: "Setup", label: "Setup", icon: "settings" }].map((item) => {
    const selected = active === item.route;
    return <TouchableOpacity key={item.route} testID={`nav-${item.route.toLowerCase()}`} accessibilityRole="tab" accessibilityLabel={item.route === "Modes" ? "Home, choose scanner mode" : item.label} accessibilityState={{ selected, disabled }} onPress={() => { if (!selected) navigation.navigate(item.route, undefined, { pop: true }); }} disabled={disabled} style={ui.navItem}><View><Icon name={item.icon} color={selected ? colors.blue : colors.muted} />{item.route === "Queue" && pending > 0 && <View style={ui.navBadge}><Text style={ui.navBadgeText}>{pending > 99 ? "99+" : pending}</Text></View>}</View><Text style={[ui.navLabel, selected && { color: colors.blue }]}>{item.label}</Text></TouchableOpacity>;
  })}</View>;
}

export function sessionDate(value) {
  if (!value) return "Date not set";
  const date = new Date(String(value).length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function localTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export const ui = createStyles({
  root: { flex: 1, backgroundColor: colors.background },
  headerRow: { flexDirection: "row", alignItems: "center", minHeight: 48 },
  screenTitle: { color: colors.navy, fontSize: 16, fontWeight: "700", flex: 1, marginLeft: 7 },
  heading: { color: colors.navy, fontSize: 28, fontWeight: "800", letterSpacing: -0.7 },
  body: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  iconButton: { width: 44, height: 44, justifyContent: "center", alignItems: "center" },
  brand: { color: "#07388b", fontSize: 23, fontWeight: "900", letterSpacing: -0.7 },
  brandSub: { color: "#7992b0", fontSize: 9, letterSpacing: 5, fontWeight: "600", marginTop: 1 },
  connection: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#e2fbe7", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  connectionOffline: { backgroundColor: colors.amberSoft },
  connectionText: { color: colors.green, fontSize: 11, fontWeight: "600" },
  dot: { width: 8, height: 8, borderRadius: 4 },
  metrics: { flexDirection: "row", paddingVertical: 13, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  metricsBorder: { borderWidth: 1, borderRadius: 15, backgroundColor: colors.surface, paddingVertical: 14 },
  metric: { flex: 1, justifyContent: "center", alignItems: "center" },
  metricDivider: { borderLeftWidth: 1, borderColor: colors.border },
  metricTouch: { alignItems: "center", width: "100%" },
  metricValue: { fontSize: 23, fontWeight: "800", color: colors.navy, letterSpacing: -0.5 },
  metricLabel: { fontSize: 12, color: colors.navy, marginTop: 3 },
  button: { minHeight: 46, borderRadius: 10, backgroundColor: colors.blue, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  secondaryButton: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.blue },
  buttonText: { color: "white", fontSize: 14, fontWeight: "700" },
  disabled: { opacity: 0.5 },
  nav: { flexDirection: "row", borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.background, paddingTop: 9, paddingBottom: 4 },
  navItem: { flex: 1, alignItems: "center", justifyContent: "center", minHeight: 55, gap: 5 },
  navLabel: { color: colors.muted, fontSize: 11, fontWeight: "500" },
  navBadge: { position: "absolute", left: 18, top: -4, backgroundColor: colors.orange, minWidth: 20, paddingHorizontal: 4, height: 17, borderRadius: 9, borderWidth: 1.5, borderColor: colors.background, alignItems: "center", justifyContent: "center" },
  navBadgeText: { color: "white", fontSize: 9, fontWeight: "700" },
});
