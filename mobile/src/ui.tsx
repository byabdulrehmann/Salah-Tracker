import { useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, Text as NativeText, TextInput, View, type PressableProps, type TextInputProps, type TextProps, type ViewProps } from 'react-native'
import { colors } from '../../lib/theme'

export { colors }
export const semibold = { fontFamily: 'GeistSemiBold' }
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
/** A labelled text box. Password boxes get a Show button. */
export function Field({ label, error, secureTextEntry, ...props }: TextInputProps & { label: string; error?: string }) {
  const [focused, setFocused] = useState(false)
  const [shown, setShown] = useState(false)
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && styles.boxFocused, Boolean(error) && styles.boxError]}>
        <TextInput accessibilityLabel={label} aria-invalid={Boolean(error)} placeholderTextColor={colors.muted} selectionColor={colors.mint} keyboardAppearance="dark" secureTextEntry={secureTextEntry && !shown} style={styles.input} {...props} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
        {secureTextEntry ? <Pressable accessibilityRole="button" accessibilityLabel={shown ? 'Hide password' : 'Show password'} onPress={() => setShown(!shown)} style={styles.show}><Text style={styles.showText}>{shown ? 'Hide' : 'Show'}</Text></Pressable> : null}
      </View>
      {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
    </View>
  )
}
export function Notice({ error, children }: { error?: boolean; children: ReactNode }) {
  return <View style={[styles.notice, error && styles.noticeError]}><Text accessibilityLiveRegion="polite" style={[styles.noticeText, error && styles.error]}>{children}</Text></View>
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
  text: { color: colors.text, fontFamily: 'Geist', fontSize: 15 },
  muted: { color: colors.muted, fontFamily: 'Geist', fontSize: 14, lineHeight: 20 },
  title: { color: colors.text, fontFamily: 'Lora', fontSize: 23 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 18, borderCurve: 'continuous', padding: 18, gap: 12 },
  button: { minHeight: 52, borderRadius: 14, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  filled: { backgroundColor: colors.mint },
  plain: { borderWidth: 1, borderColor: colors.outline },
  dim: { opacity: 0.45 },
  buttonText: { ...semibold, fontSize: 16 },
  field: { gap: 8 },
  label: { fontSize: 14 },
  box: { minHeight: 52, flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderCurve: 'continuous', borderWidth: 1, borderColor: colors.outline, backgroundColor: colors.deep },
  boxFocused: { borderColor: colors.mint, boxShadow: `0 0 0 3px ${colors.cell}` },
  boxError: { borderColor: colors.red },
  input: { flex: 1, minWidth: 0, minHeight: 50, color: colors.text, fontFamily: 'Geist', fontSize: 16, paddingHorizontal: 16 },
  show: { minHeight: 50, paddingHorizontal: 16, justifyContent: 'center' },
  showText: { ...semibold, color: colors.mint, fontSize: 14 },
  error: { color: colors.red, fontSize: 14, lineHeight: 20 },
  notice: { borderRadius: 14, borderCurve: 'continuous', borderWidth: 1, borderColor: colors.cell, backgroundColor: colors.deep, paddingHorizontal: 16, paddingVertical: 12 },
  noticeError: { borderColor: colors.red },
  noticeText: { fontSize: 14, lineHeight: 20 },
  icon: { width: 42, height: 42, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  option: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 },
  fill: { flex: 1 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: colors.muted },
  radioOn: { borderWidth: 5.5, borderColor: colors.mint },
})
