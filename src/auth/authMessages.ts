/**
 * Turns Supabase's error codes into plain, calm messages.
 * Codes are listed at supabase.com/docs/guides/auth/debugging/error-codes
 */
export function friendlyAuthError(error: { code?: string; message?: string; status?: number } | null): string {
  if (!error) return ''
  switch (error.code) {
    case 'invalid_credentials':
      return "That email or password isn't right. Check them and try again."
    case 'email_not_confirmed':
      return "You haven't confirmed your email yet. Open the email from HerWay and tap the link, then log in."
    case 'user_already_exists':
    case 'email_exists':
      return 'This email already has an account. Try logging in instead.'
    case 'weak_password':
      return 'That password is too easy to guess. Try a longer one with a mix of letters and numbers.'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many tries in a short time. Wait a few minutes and try again.'
    case 'signup_disabled':
      return "New accounts can't be made right now. Please try again later."
  }
  // fetch failed: no internet, or Supabase can't be reached
  if (!error.status || error.message?.toLowerCase().includes('fetch')) {
    return "We couldn't reach HerWay. Check your internet and try again. SOS and emergency numbers still work without logging in."
  }
  return 'Something went wrong. Please try again.'
}
