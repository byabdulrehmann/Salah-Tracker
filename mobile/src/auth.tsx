import Feather from '@expo/vector-icons/Feather'
import { useState } from 'react'
import { KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { db, SITE } from './db'
import { Button, colors, Field, Muted, Text, Title } from './ui'

function explain(error: { code?: string; message: string }) {
  if (error.code === 'invalid_credentials') return 'Invalid email or password.'
  if (error.code === 'email_not_confirmed') return 'Please open the confirmation link in your email first.'
  if (error.code === 'weak_password') return 'Choose a stronger password (at least 6 characters).'
  if (error.code === 'user_already_exists') return 'An account with this email already exists. Try signing in.'
  if (error.message.includes('signup_limit_reached')) return 'This private preview is full. Registration is currently closed.'
  if (error.code?.includes('rate_limit')) return 'Too many attempts. Please wait a little and try again.'
  return 'Something went wrong. Check your connection and try again.'
}

export default function Auth() {
  const insets = useSafeAreaInsets()
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    const address = email.trim().toLowerCase()
    if (!address || password.length < 6 || (creating && !name.trim())) return setMessage(creating ? 'Enter your name, email and a password of at least 6 characters.' : 'Enter your email and password.')
    setBusy(true)
    setMessage('')
    const { data, error } = creating
      ? await db.auth.signUp({ email: address, password, options: { data: { display_name: name.trim() }, emailRedirectTo: `${SITE}/auth/login` } })
      : await db.auth.signInWithPassword({ email: address, password })
    setBusy(false)
    if (error) return setMessage(explain(error))
    if (!data.session) {
      setCreating(false)
      setMessage('We sent a confirmation link to your email. Open it, then sign in here.')
    }
  }

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.page, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }]}>
        <View style={styles.brand}>
          <View style={styles.mark}><Feather name="moon" size={18} color={colors.mint} /></View>
          <Text style={styles.word}>SIRAJ</Text>
        </View>
        <View>
          <Title style={styles.heading}>{creating ? 'Create your Siraj account' : 'Sign in to Siraj'}</Title>
          <Muted style={styles.sub}>{creating ? 'Your personal prayer record will be private to you.' : 'Continue your daily salah and Tahajjud record.'}</Muted>
        </View>
        {creating ? <Field label="Name" value={name} onChangeText={setName} autoComplete="name" maxLength={60} /> : null}
        <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete={creating ? 'new-password' : 'current-password'} onSubmitEditing={submit} />
        {message ? <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text> : null}
        <Button label={busy ? 'One moment…' : creating ? 'Create account' : 'Sign in'} disabled={busy} onPress={submit} />
        <Button plain label={creating ? 'I already have an account' : 'Create an account'} onPress={() => { setCreating(!creating); setMessage('') }} />
        {creating ? null : <Text accessibilityRole="link" style={styles.link} onPress={() => Linking.openURL(`${SITE}/auth/forgot-password`)}>Forgot your password?</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1, justifyContent: 'center', gap: 18, paddingHorizontal: 24, width: '100%', maxWidth: 480, alignSelf: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  mark: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.cell, alignItems: 'center', justifyContent: 'center' },
  word: { letterSpacing: 4 },
  heading: { fontSize: 32 },
  sub: { marginTop: 8 },
  message: { color: colors.mint, lineHeight: 21 },
  link: { color: colors.mint, textAlign: 'center', padding: 12 },
})
