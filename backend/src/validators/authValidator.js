import validator from "validator";

export const validateRegister = (data) => {
  const errors = {};

  // Full Name
  if (!data.full_name || data.full_name.trim().length < 3) {
    errors.full_name = "Nama lengkap minimal 3 karakter.";
  }

  // Email
  if (!data.email || !validator.isEmail(data.email)) {
    errors.email = "Format email tidak valid.";
  }

  // Password
  if (!data.password || data.password.length < 8) {
    errors.password = "Password minimal 8 karakter.";
  }

  // Confirm Password
  if (data.password !== data.confirm_password) {
    errors.confirm_password = "Konfirmasi password tidak sama.";
  }

  // Phone
  if (
    !data.phone ||
    !validator.isMobilePhone(data.phone, "id-ID")
  ) {
    errors.phone = "Nomor HP tidak valid.";
  }

  // Identity Number (NIK)
  if (
    !data.identity_number ||
    !validator.isLength(data.identity_number, {
      min: 16,
      max: 16,
    })
  ) {
    errors.identity_number = "NIK harus 16 digit.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateLogin = (data) => {

    const errors = {};

    if (!data.email)
        errors.email = "Email wajib diisi.";

    if (!data.password)
        errors.password = "Password wajib diisi.";

    return {

        isValid:
            Object.keys(errors).length === 0,

        errors,

    };

};