import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text as NativeText, TextInput, View, type PressableProps, type TextInputProps, type TextProps, type ViewProps } from 'react-native'

// The same palette as app/globals.css on the website.
export const colors = {
  background: '#10141c', card: '#141b24', deep: '#0e2022', cell: '#1b4237', border: '#262d36',
  text: '#edf8f1', muted: '#8b9b9a', mint: '#5ce0a0', late: '#2f9468', onMint: '#07120e', red: '#fca5a5',
}
export const STATUS_STYLE = {
  on_time: { backgroundColor: colors.mint },
  late: { backgroundColor: colors.late },
  missed: { borderWidth: 1, borderColor: colors.red },
  pending: { backgroundColor: colors.cell },
}

export function Text({ style, ...props }: TextProps) {
  return <NativeText style={[styles.text, style]} {...props} />
}
export function Muted({ style, ...props }: TextProps) {
  return <NativeText style={[styles.muted, style]} {...props} />
}
export function Title({ style, ...props }: TextProps) {
  return <NativeText accessibilityRole="header" style={[styles.title, style]} {...props} />
}
export function Card({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />
}
export function Button({ label, plain, disabled, ...props }: PressableProps & { label: string; plain?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} style={({ pressed }) => [styles.button, plain ? styles.plain : styles.filled, (pressed || disabled) && styles.dim]} {...props}>
      <NativeText style={[styles.buttonText, { color: plain ? colors.text : colors.onMint }]}>{label}</NativeText>
    </Pressable>
  )
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={colors.muted} style={styles.input} {...props} />
    </View>
  )
}
export function IconButton({ label, children, disabled, ...props }: PressableProps & { label: string; children: ReactNode }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} hitSlop={4} style={({ pressed }) => [styles.icon, (pressed || disabled) && styles.dim]} {...props}>{children}</Pressable>
}
/** One choice out of a list. */
export function Option({ label, selected, ...props }: PressableProps & { label: string; selected: boolean }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} style={styles.option} {...props}>
      <Text style={styles.fill}>{label}</Text>
      <View style={[styles.radio, selected && styles.radioOn]} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  text: { color: colors.text, fontSize: 15 },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  title: { color: colors.text, fontFamily: 'Lora', fontSize: 23 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 18, borderCurve: 'continuous', padding: 18, gap: 12 },
  button: { minHeight: 48, borderRadius: 13, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  filled: { backgroundColor: colors.mint },
  plain: { borderWidth: 1, borderColor: colors.border },
  dim: { opacity: 0.45 },
  buttonText: { fontSize: 15, fontWeight: '600' },
  field: { gap: 8 },
  input: { minHeight: 48, borderRadius: 13, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, color: colors.text, fontSize: 16, paddingHorizontal: 14 },
  icon: { width: 42, height: 42, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  option: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 },
  fill: { flex: 1 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: colors.muted },
  radioOn: { borderWidth: 5.5, borderColor: colors.mint },
})
