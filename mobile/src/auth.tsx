import Feather from '@expo/vector-icons/Feather'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { db, SITE } from './db'
import { Button, colors, Field, Muted, Notice, semibold, Text, Title } from './ui'

const MODES = {
  signIn: { title: 'Assalam O Alaikum', sub: 'Sign in to keep track of your prayers.', action: 'Sign in' },
  create: { title: 'Create your account', sub: 'Only you can see your prayers.', action: 'Create account' },
  reset: { title: 'Reset your password', sub: 'We will email you a link to choose a new one.', action: 'Send reset link' },
}
type Mode = keyof typeof MODES

function explain(error: { code?: string; message: string }) {
  if (error.code === 'invalid_credentials') return 'That email or password is not right.'
  if (error.code === 'email_not_confirmed') return 'Please open the confirmation link in your email first.'
  if (error.code === 'weak_password') return 'Choose a stronger password.'
  if (error.code === 'user_already_exists') return 'An account with this email already exists. Try signing in.'
  if (error.message.includes('signup_limit_reached')) return 'This private preview is full. Registration is currently closed.'
  if (error.code?.includes('rate_limit')) return 'Too many attempts. Please wait a little and try again.'
  return 'Something went wrong. Check your connection and try again.'
}

export default function Auth() {
  const insets = useSafeAreaInsets()
  const [mode, setMode] = useState<Mode>('signIn')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [checked, setChecked] = useState(false)
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null)
  const [busy, setBusy] = useState(false)

  const address = email.trim().toLowerCase()
  const wrong = {
    name: mode === 'create' && !name.trim() ? 'Enter your name.' : undefined,
    email: /^\S+@\S+\.\S+$/.test(address) ? undefined : 'Enter your email address.',
    password: mode === 'reset' ? undefined : mode === 'create' && password.length < 6 ? 'Use at least 6 characters.' : password ? undefined : 'Enter your password.',
  }

  function open(next: Mode) {
    setMode(next)
    setChecked(false)
    setNotice(null)
  }

  async function submit() {
    setNotice(null)
    setChecked(true)
    if (busy || wrong.name || wrong.email || wrong.password) return
    setBusy(true)
    if (mode === 'reset') {
      const { error } = await db.auth.resetPasswordForEmail(address, { redirectTo: `${SITE}/auth/reset-password` })
      setBusy(false)
      return setNotice(error ? { text: explain(error), error: true } : { text: 'If that email has an account, a reset link is on its way.' })
    }
    const { data, error } = mode === 'create'
      ? await db.auth.signUp({ email: address, password, options: { data: { display_name: name.trim() }, emailRedirectTo: `${SITE}/auth/confirmed` } })
      : await db.auth.signInWithPassword({ email: address, password })
    setBusy(false)
    if (error) return setNotice({ text: explain(error), error: true })
    if (!data.session) {
      open('signIn')
      setNotice({ text: 'We sent a confirmation link to your email. Open it, then sign in here.' })
    }
  }

  const { title, sub, action } = MODES[mode]
  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <View style={[styles.header, { paddingTop: insets.top + 28 }]}>
          <View style={styles.column}>
            <View style={styles.brand}>
              <View style={styles.mark}><Feather name="moon" size={18} color={colors.mint} /></View>
              <Title>Siraj</Title>
            </View>
            <Title style={styles.heading}>{title}</Title>
            <Muted style={styles.sub}>{sub}</Muted>
          </View>
        </View>
        <View style={[styles.column, styles.form]}>
          {mode === 'reset' ? null : (
            <View accessibilityRole="tablist" style={styles.switch}>
              {(['signIn', 'create'] as const).map((key) => (
                <Pressable key={key} accessibilityRole="tab" accessibilityState={{ selected: mode === key }} onPress={() => open(key)} style={[styles.segment, mode === key && styles.segmentOn]}>
                  <Text style={[styles.segmentText, mode === key && styles.segmentTextOn]}>{MODES[key].action}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {mode === 'create' ? <Field label="Your name" error={checked ? wrong.name : undefined} value={name} onChangeText={setName} autoComplete="name" maxLength={60} /> : null}
          <Field label="Email" error={checked ? wrong.email : undefined} value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
          {mode === 'reset' ? null : <Field label="Password" error={checked ? wrong.password : undefined} value={password} onChangeText={setPassword} placeholder={mode === 'create' ? 'At least 6 characters' : undefined} secureTextEntry autoCapitalize="none" autoComplete={mode === 'create' ? 'new-password' : 'current-password'} onSubmitEditing={submit} />}
          {notice ? <Notice error={notice.error}>{notice.text}</Notice> : null}
          <Button label={busy ? 'One moment…' : action} disabled={busy} onPress={submit} />
          {mode === 'create' ? null : <Text accessibilityRole="button" style={styles.link} onPress={() => open(mode === 'reset' ? 'signIn' : 'reset')}>{mode === 'reset' ? 'Back to sign in' : 'Forgot your password?'}</Text>}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 24 },
  header: { backgroundColor: colors.deep, paddingBottom: 32, borderBottomWidth: 1, borderBottomColor: colors.cell },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 44 },
  mark: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.cell, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 34, lineHeight: 42 },
  sub: { marginTop: 8, fontSize: 15 },
  form: { gap: 20, paddingTop: 28 },
  switch: { flexDirection: 'row', padding: 4, gap: 4, borderRadius: 16, borderCurve: 'continuous', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  segment: { flex: 1, minHeight: 44, borderRadius: 12, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.cell },
  segmentText: { color: colors.muted },
  segmentTextOn: { ...semibold, color: colors.text },
  link: { color: colors.mint, textAlign: 'center', padding: 12 },
})
