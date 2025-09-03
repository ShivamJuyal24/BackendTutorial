import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

// Middleware to verify JWT token
export const verifyJWT = asyncHandler(async (req, _, next) => {
  try {
    // Extract token from either cookies or Authorization header
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "");

    // If no token is found, throw an error
    if (!token) {
      throw new ApiError("No token provided", 401);
    }

    // Verify token using the secret key
    // NOTE: Check your env var spelling, should be ACCESS_TOKEN_SECRET not ACESS_TOKEN_SECRET
    const decodedToken = jwt.verify(token, process.env.ACESS_TOKEN_SECRET);

    // Find the user from the decoded token payload
    // Exclude password and refreshToken from the response for security
    const user = await User.findById(decodedToken?._id).select(
      "-password -refreshToken"
    );

    // If no user is found, the token is invalid
    if (!user) {
      throw new ApiError(401, "Invalid Access Token");
    }

    // Attach user object to request for further usage in protected routes
    req.user = user;

    // Pass control to next middleware/controller
    next();
  } catch (error) {
    // Handle any error (invalid token, expired token, malformed, etc.)
    throw new ApiError(401, error?.message || "Invalid Access Token");
  }
});

export default verifyJWT;
