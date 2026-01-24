const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const pool = require("../config/db");
const sendEmail = require("../utils/sendEmail");

// Allowed roles for registration (Admin is seeded separately)
const ALLOWED_ROLES = ["CITIZEN", "SUB_CITY_ADMIN", "CITY_ADMIN", "ASSOCIATION_LEADER"];

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Trim and normalize role
    const normalizedRole = role ? role.trim() : '';

    // Debug logging
    console.log("Registration attempt - Role received:", JSON.stringify(role));
    console.log("Normalized role:", JSON.stringify(normalizedRole));
    console.log("Allowed roles:", ALLOWED_ROLES);

    if (!normalizedRole || !ALLOWED_ROLES.includes(normalizedRole)) {
      return res.status(400).json({
        error:
          "Invalid role. Allowed roles are CITIZEN, SUB_CITY_ADMIN, CITY_ADMIN, ASSOCIATION_LEADER.",
        received: normalizedRole,
        allowed: ALLOWED_ROLES
      });
    }

    const hashed = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000);
    const expiry = new Date(Date.now() + 10 * 60000);

    await pool.query(
      `INSERT INTO users
       (name, email, password_hash, role, phone_number, otp_code, otp_expires)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name || null, email, hashed, normalizedRole, null, otp, expiry]
    );

    // Try to send email, but don't fail registration if email fails
    try {
      await sendEmail(
        email,
        "DWMS Email Verification",
        `Your OTP code is ${otp}. It expires in 10 minutes.`
      );
      console.log(`✅ OTP email sent to ${email}`);
    } catch (emailError) {
      console.error("⚠️ Email sending failed (registration still successful):", emailError.message);
      // Log OTP to console for development/testing
      console.log(`📧 OTP for ${email}: ${otp} (Email service unavailable)`);
    }

    res.json({ 
      message: "Registration successful. Please check your email for OTP code.",
      // Include OTP in response for development (remove in production)
      ...(process.env.NODE_ENV !== 'production' && { otp: otp })
    });
  } catch (err) {
    console.error("REGISTER ERROR:", err);

    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Email already registered" });
    }

    res.status(500).json({ error: err.message || "Internal server error" });
  }
};

// Verify OTP
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ? AND otp_code = ? AND otp_expires > NOW()",
      [email, otp]
    );

    if (!rows.length) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    await pool.query(
      "UPDATE users SET is_verified = TRUE, otp_code = NULL, otp_expires = NULL WHERE email = ?",
      [email]
    );

    res.json({ message: "Email verified successfully" });
  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
};

// Forgot password - send reset email
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);

    if (!rows.length) {
      // Do not reveal whether the email exists
      return res.json({ message: "If that email is registered, a reset link has been sent." });
    }

    const user = rows[0];

    // Only allow reset for verified users
    if (!user.is_verified) {
      return res.status(400).json({ error: "Please verify your email before resetting password" });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await pool.query(
      "UPDATE users SET reset_token = ?, reset_expires = ? WHERE user_id = ?",
      [resetToken, resetExpires, user.user_id]
    );

    const resetLink = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password?token=${resetToken}&email=${encodeURIComponent(
      email
    )}`;

    try {
      await sendEmail(
        email,
        "DWMS Password Reset",
        `You requested a password reset. Click the link below to reset your password (valid for 1 hour):\n\n${resetLink}\n\nIf you did not request this, please ignore this email.`
      );
    } catch (err) {
      console.error("FORGOT PASSWORD EMAIL ERROR:", err.message);
      // Even if email fails, don't leak info
    }

    res.json({ message: "If that email is registered, a reset link has been sent." });
  } catch (err) {
    console.error("FORGOT PASSWORD ERROR:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
};

// Reset password - verify token and set new password
// Reset password - verify token from QUERY and set new password
const resetPassword = async (req, res) => {
  try {
    // Accept email & token from query OR body
    const email = req.query.email || req.body.email;
    const token = req.query.token || req.body.token;
    const { newPassword } = req.body;

    if (!email || !token || !newPassword) {
      return res.status(400).json({
        error: "Email, reset token, and new password are required",
      });
    }

    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (!rows.length) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    const user = rows[0];

    if (!user.reset_token || !user.reset_expires) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    // Validate token & expiry
    if (
      user.reset_token !== token ||
      new Date() > new Date(user.reset_expires)
    ) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    // Optional password strength check
    if (newPassword.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters long",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      `UPDATE users
       SET password_hash = ?, reset_token = NULL, reset_expires = NULL
       WHERE user_id = ?`,
      [hashedPassword, user.user_id]
    );

    res.json({
      message: "Password reset successful. You can now log in.",
    });
  } catch (err) {
    console.error("RESET PASSWORD ERROR:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);

    if (!rows.length)
      return res.status(404).json({ error: "User not found" });

    const dbUser = rows[0];

    // Debug logging
    console.log("OTP Verification attempt:");
    console.log("  Email:", email);
    console.log("  OTP received (type):", typeof otp, otp);
    console.log("  OTP in DB (type):", typeof dbUser.otp_code, dbUser.otp_code);
    console.log("  OTP expires at:", dbUser.otp_expires);
    console.log("  Current time:", new Date());

    // Convert both to strings for comparison (handles INT from DB and string from request)
    const receivedOtp = String(otp).trim();
    const dbOtp = String(dbUser.otp_code).trim();

    // Check if OTP matches
    if (receivedOtp !== dbOtp) {
      console.log("  ❌ OTP mismatch:", { received: receivedOtp, stored: dbOtp });
      return res.status(400).json({ error: "Invalid OTP code" });
    }

    // Check if OTP is expired
    const now = new Date();
    const expiryDate = new Date(dbUser.otp_expires);
    
    if (now > expiryDate) {
      console.log("  ❌ OTP expired");
      return res.status(400).json({ error: "OTP has expired. Please request a new one." });
    }

    // Check if user is already verified
    if (dbUser.is_verified) {
      return res.status(400).json({ error: "Email is already verified" });
    }

    // Verify the user
    await pool.query(
      "UPDATE users SET is_verified=true, otp_code=NULL, otp_expires=NULL WHERE email=?",
      [email]
    );

    console.log("  ✅ OTP verified successfully");
    res.json({ message: "Email verified successfully" });
  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const [rows] = await pool.query("SELECT * FROM users WHERE email=?", [
      email,
    ]);

    if (!rows.length)
      return res.status(404).json({ error: "User not found" });

    const user = rows[0];

    // Check if user is verified
    if (!user.is_verified) {
      return res.status(401).json({ error: "Please verify your email before logging in" });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid)
      return res.status(401).json({ error: "Invalid password" });

    const token = jwt.sign(
      { id: user.user_id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
};

const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);

    if (!rows.length) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = rows[0];

    // Check if user is already verified
    if (user.is_verified) {
      return res.status(400).json({ error: "Email is already verified" });
    }

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000);
    const expiry = new Date(Date.now() + 10 * 60000); // 10 minutes from now

    // Update OTP in database
    await pool.query(
      "UPDATE users SET otp_code=?, otp_expires=? WHERE email=?",
      [otp, expiry, email]
    );

    // Try to send email, but don't fail if email fails
    try {
      await sendEmail(
        email,
        "DWMS Email Verification - New OTP",
        `Your new OTP code is ${otp}. It expires in 10 minutes.`
      );
      console.log(`✅ Resend OTP email sent to ${email}`);
    } catch (emailError) {
      console.error("⚠️ Email sending failed (OTP still updated):", emailError.message);
      // Log OTP to console for development/testing
      console.log(`📧 New OTP for ${email}: ${otp} (Email service unavailable)`);
    }

    res.json({ 
      message: "New OTP sent to email. Please verify.",
      // Include OTP in response for development (remove in production)
      ...(process.env.NODE_ENV !== 'production' && { otp: otp })
    });
  } catch (err) {
    console.error("RESEND OTP ERROR:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
};

const ping = (req, res) => {
  res.json({ message: "Swagger is working 🎉" });
};

module.exports = {
  register,
  verifyOtp,
  resendOtp,
  login,
  forgotPassword,
  resetPassword,
  ping,
};
