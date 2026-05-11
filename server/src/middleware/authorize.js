import { createApiError } from "../utils/createApiError.js";

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(createApiError(403, "You do not have permission to perform this action."));
      return;
    }

    next();
  };
}
