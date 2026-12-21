import { useEffect, useState } from 'react'
import { BrandMark } from '../components/Brand'
import { supabase } from '../auth/supabase'
import { friendlyAuthError } from '../auth/authMessages'

type Mode = 'login' | 'signup'

// Something, then @, then something with a dot in it. Good enough to catch typos.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Login and signup screens. We check the email and password look right,
 * then Supabase checks them for real. Because "Confirm email" is on in
 * Supabase, a new account must tap the link in its email before logging in.
 */
export function AuthPage({
  initialMode = 'login',
  onModeChange,
  onAuthenticated,
  onBack,
}: {
  initialMode?: Mode
  /** Tells the app when we switch between log in and sign up, to update the address */
  onModeChange?: (mode: Mode) => void
  onAuthenticated: () => void
  onBack: () => void
}) {
  const [mode, setMode] = useState<Mode>(initialMode)
  // The back arrow can change the address from #/signup to #/login: follow it
  useEffect(() => setMode(initialMode), [initialMode])
  const changeMode = (next: Mode) => {
    setMode(next)
    onModeChange?.(next)
  }
  const isSignup = mode === 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({})
  // A problem from Supabase (wrong password, no internet...) or a happy note
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  function validate() {
    const next: typeof errors = {}
    if (isSignup && !name.trim()) next.name = 'Tell us your name so your family knows it is you.'
    if (!email.trim()) next.email = 'Pop in your email.'
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = "That email doesn't look quite right. It should look like name@example.com."
    if (!password) next.password = 'Pop in a password.'
    else if (password.length < 8)
      next.password = `Your password needs at least 8 characters. You have ${password.length} so far.`
    return next
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    setFormError('')
    setNotice('')
    if (Object.keys(next).length > 0) return

    if (!supabase) {
      setFormError("Accounts aren't switched on in this copy of HerWay. SOS and emergency numbers still work without logging in.")
      return
    }

    setBusy(true)
    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { name: name.trim() },
            // Where the "confirm your email" link sends you back to
            emailRedirectTo: window.location.origin + import.meta.env.BASE_URL,
          },
        })
        if (error) {
          setFormError(friendlyAuthError(error))
        } else if (data.session) {
          onAuthenticated() // Confirm email is off: you're in straight away
        } else if (data.user && data.user.identities?.length === 0) {
          // Supabase's quiet way of saying this email already has an account
          setFormError(friendlyAuthError({ code: 'user_already_exists' }))
        } else {
          setNotice(`Nearly there! We sent an email to ${email.trim()}. Tap the link in it, then come back here and log in. Check your spam folder if you can't see it.`)
          changeMode('login')
          setPassword('')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (error) setFormError(friendlyAuthError(error))
        else onAuthenticated()
      }
    } catch (err) {
      setFormError(friendlyAuthError(err as { message?: string }))
    } finally {
      setBusy(false)
    }
  }

  function switchMode() {
    changeMode(isSignup ? 'login' : 'signup')
    setErrors({})
    setFormError('')
    setNotice('')
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-head">
          <button className="brand" type="button" onClick={onBack} aria-label="Back to home">
            <BrandMark />
          </button>
          <h1>{isSignup ? 'Create your account' : 'Welcome back'}</h1>
          <p>
            {isSignup
              ? 'Set up your safety companion in under a minute.'
              : 'Log in to continue travelling safely.'}
          </p>
        </div>

        <form className="form" onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                placeholder="Your name"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setErrors((p) => ({ ...p, name: undefined }))
                }}
                aria-invalid={!!errors.name}
              />
              {errors.name && <p className="error">{errors.name}</p>}
            </div>
          )}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setErrors((p) => ({ ...p, email: undefined }))
              }}
              aria-invalid={!!errors.email}
            />
            {errors.email && <p className="error">{errors.email}</p>}
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setErrors((p) => ({ ...p, password: undefined }))
              }}
              aria-invalid={!!errors.password}
            />
            {errors.password ? (
              <p className="error">{errors.password}</p>
            ) : (
              <p className="muted">At least 8 characters.</p>
            )}
          </div>

          {isSignup && (
            <label className="checkbox-label">
              <input type="checkbox" required /> I agree to travel safely and to the terms.
            </label>
          )}

          {formError && (
            <p className="error" role="alert">
              {formError}
            </p>
          )}
          {notice && (
            <p className="auth-notice" role="status">
              {notice}
            </p>
          )}

          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup ? 'Already have an account?' : 'New to HerWay?'}{' '}
          <button
            className="link-button"
            type="button"
            onClick={switchMode}
          >
            {isSignup ? 'Log in' : 'Create an account'}
          </button>
        </p>

        <p className="auth-note">
          🔒 Your contacts stay on this phone for now. Saving them to your account is coming next.
        </p>
      </div>
    </div>
  )
}
