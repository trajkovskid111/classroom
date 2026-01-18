/**
 * Sanitize request data to prevent XSS attacks
 * Simple custom sanitizer that doesn't modify read-only properties
 */
const sanitizeRequest = () => {
  return [
    (req, res, next) => {
      // Sanitize body
      if (req.body && typeof req.body === 'object') {
        sanitizeObject(req.body);
      }

      // Note: Not sanitizing req.query or req.params as they may be read-only
      // Use express-validator in route handlers for specific sanitization

      next();
    }
  ];
};

/**
 * Recursively sanitize object properties
 */
function sanitizeObject(obj) {
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      if (typeof obj[key] === 'string') {
        // Basic XSS prevention: escape HTML characters
        obj[key] = obj[key]
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#x27;')
          .replace(/\//g, '&#x2F;');
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitizeObject(obj[key]);
      }
    }
  }
}

module.exports = sanitizeRequest;