export const validators = {
  email: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  password: (password) => {
    return password.length >= 8 &&
      /[a-z]/.test(password) &&
      /[A-Z]/.test(password) &&
      /\d/.test(password) &&
      /[@$!%*?&]/.test(password);
  },

  name: (name) => {
    return name.trim().length >= 2 && name.trim().length <= 100;
  },

  phoneNumber: (phone) => {
    return /^[0-9]{10}$/.test(phone);
  },

  cgpa: (cgpa) => {
    const num = parseFloat(cgpa);
    return !isNaN(num) && num >= 0 && num <= 10;
  },

  url: (url) => {
    try {
      new URL(url);
      return true;
    } catch (e) {
      return false;
    }
  }
};

export const getPasswordStrength = (password) => {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (password.length >= 12) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/\d/.test(password)) strength++;
  if (/[@$!%*?&]/.test(password)) strength++;

  if (strength < 2) return 'weak';
  if (strength < 4) return 'fair';
  if (strength < 5) return 'good';
  return 'strong';
};

export const passwordRequirements = {
  length: 'At least 8 characters',
  uppercase: 'At least one uppercase letter',
  lowercase: 'At least one lowercase letter',
  number: 'At least one number',
  special: 'At least one special character (@$!%*?&)'
};

export const getPasswordErrors = (password) => {
  const errors = [];
  if (password.length < 8) errors.push('Length: ' + passwordRequirements.length);
  if (!/[A-Z]/.test(password)) errors.push('Uppercase: ' + passwordRequirements.uppercase);
  if (!/[a-z]/.test(password)) errors.push('Lowercase: ' + passwordRequirements.lowercase);
  if (!/\d/.test(password)) errors.push('Number: ' + passwordRequirements.number);
  if (!/[@$!%*?&]/.test(password)) errors.push('Special: ' + passwordRequirements.special);
  return errors;
};