/**
 * Success response format
 */
class SuccessResponse {
  constructor(message, data = null, statusCode = 200) {
    this.success = true;
    this.message = message;
    if (data !== null) {
      this.data = data;
    }
    this.statusCode = statusCode;
  }

  send(res) {
    return res.status(this.statusCode).json({
      success: this.success,
      message: this.message,
      ...(this.data && { data: this.data })
    });
  }
}

/**
 * Paginated response format
 */
class PaginatedResponse extends SuccessResponse {
  constructor(message, data, pagination) {
    super(message, data);
    this.pagination = pagination;
  }

  send(res) {
    return res.status(this.statusCode).json({
      success: this.success,
      message: this.message,
      data: this.data,
      pagination: this.pagination
    });
  }
}

/**
 * Helper to create pagination metadata
 */
const createPagination = (page, limit, total) => {
  return {
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalItems: total,
    itemsPerPage: limit,
    hasNextPage: page < Math.ceil(total / limit),
    hasPrevPage: page > 1
  };
};

module.exports = {
  SuccessResponse,
  PaginatedResponse,
  createPagination
};