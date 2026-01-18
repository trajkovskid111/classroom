const { validationResult } = require('express-validator');
const { ValidationError } = require('../utils/customErrors');

/**
 * Validation middleware to check express-validator results
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map(err => ({
      field: err.param,
      message: err.msg,
      value: err.value
    }));

    throw new ValidationError('Validation failed', extractedErrors);
  }
  
  next();
};

module.exports = validate;