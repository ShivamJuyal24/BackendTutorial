// Importing mongoose for MongoDB modeling, jwt for token generation, and bcrypt for password hashing
import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt"; // 

// Define the User schema
const userSchema = new Schema(
    {
        username: {
            type: String,
            required: true,     // username is mandatory
            unique: true,       // must be unique
            lowercase: true,    // always stored in lowercase
            trim: true,         // trims whitespace
            index: true         // improves search performance
        },
        email: {
            type: String,
            required: true,     // email is mandatory
            unique: true,       // must be unique
            lowercase: true,    // always stored in lowercase
            trim: true          // trims whitespace
        },
        fullName: {
            type: String,
            required: true,     // full name is mandatory
            trim: true,         // trims whitespace
            index: true         // searchable field
        },
        avatar: {
            type: String,       // URL (e.g., Cloudinary)
            required: true
        },
        coverImage: {
            type: String        // optional cover image URL
        },
        watchHistory: [
            {
                type: Schema.Types.ObjectId,  // reference to Video model
                ref: "Video"
            }
        ],
        password: {
            type: String,
            required: [true, "Password is required"] // mandatory field with custom error
        },
        refreshToken: {
            type: String // used for generating new access tokens
        }
    },
    {
        timestamps: true // adds createdAt and updatedAt fields automatically
    }
);

// 🔑 Middleware: Hash password before saving
userSchema.pre("save", async function (next) {
    // If password is not modified, skip re-hashing
    if (!this.isModified("password")) return next();

    // Hash the password with salt rounds = 10
    this.password = await bcrypt.hash(this.password, 10); // ✅ fixed: added await
    next();
});

// 🔑 Instance method: Check if given password matches stored hash
userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// 🔑 Instance method: Generate Access Token (short-lived)
userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,         // user ID
            email: this.email,     // user email
            username: this.username,
            fullName: this.fullName
        },
        process.env.ACCESS_TOKEN_SECRET, // secret key
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY // expiry time (e.g., "15m")
        }
    );
};

// 🔑 Instance method: Generate Refresh Token (long-lived)
userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id
        },
        process.env.REFRESH_TOKEN_SECRET, // secret key
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRY // expiry time (e.g., "7d")
        }
    );
};

// Export the User model
export const User = mongoose.model("User", userSchema);
