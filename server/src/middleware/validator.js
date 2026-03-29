import validator from 'express-validator';
const { body, validationResult } = validator;

// Validation helper
const validateResult = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

// Validator helpers
const validateEmail = () => {
  return [
    body('email')
      .isEmail()
      .withMessage('Please provide a valid email')
      .normalizeEmail()
  ];
};

const validatePassword = () => {
  return [
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters')
  ];
};

const validateName = () => {
  return [
    body('name')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters')
  ];
};

const validatePhone = () => {
  return [
    body('phone')
      .isMobilePhone(['en-IN', 'en-US', 'en-GB'])
      .withMessage('Please provide a valid phone number')
      .trim()
  ];
};

// Export
export { validateResult, validateEmail, validatePassword, validateName, validatePhone };
