import { ApiError } from "../utils/apiError.js"

const verifyRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            throw new ApiError(401, "Unauthorized request")
        }
        if (!roles.includes(req.user.role)) {
            throw new ApiError(403, "Access denied. Insufficient permissions")
        }
        next()
    }
}

export { verifyRole }
