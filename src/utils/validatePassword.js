export function validatePassword(password) {
  if (!password || password.length < 6) {
    return {
      valid: false,
      message: 'Password must be at least 6 characters long',
    }
  }

  return {
    valid: true,
    message: '',
  }
}

