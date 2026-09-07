import { ApiError } from "../utils/apiError.js"

const errorHandler = (err, req, res, next) => {
    let error = err

    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode || error instanceof SyntaxError ? 400 : 500
        const message = error.message || "Internal Server Error"
        error = new ApiError(statusCode, message, error?.errors || [], err.stack)
    }

    const { statusCode, message, errors, stack } = error
    const response = {
        statusCode,
        message,
        errors,
        data: null,
        success: false,
        ...(process.env.NODE_ENV === "development" ? { stack } : {})
    }

    return res.status(statusCode).json(response)
}

export { errorHandler }
