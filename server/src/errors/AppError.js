export class AppError extends Error {
  constructor({ code, message, status = 400, severity = 'error', details = null }) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.status = status
    this.severity = severity
    this.details = details
  }
}
