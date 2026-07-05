export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(msg, code = 'BAD_REQUEST') {
    return new AppError(msg, 400, code);
  }

  static notFound(resource = 'Resource') {
    return new AppError(`${resource} not found`, 404, 'NOT_FOUND');
  }

  static conflict(msg) {
    return new AppError(msg, 409, 'CONFLICT');
  }

  static unprocessable(msg) {
    return new AppError(msg, 422, 'UNPROCESSABLE');
  }

  static unauthorized(msg = 'Unauthorized') {
    return new AppError(msg, 401, 'UNAUTHORIZED');
  }

  static forbidden(msg = 'Forbidden') {
    return new AppError(msg, 403, 'FORBIDDEN');
  }

  static internal(msg = 'Internal server error') {
    return new AppError(msg, 500, 'INTERNAL_ERROR');
  }
}
