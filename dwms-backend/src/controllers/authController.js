const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const sendEmail = require("../utils/sendEmail");

// Allowed roles for registration (Admin is seeded separately)
const ALLOWED_ROLES = ["Citizen", "Sub-City Admin", "City-Admin", "Association leader"];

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
          "Invalid role. Allowed roles are Citizen, Sub-City Admin, City-Admin, Association leader.",
        received: normalizedRole,
        allowed: ALLOWED_ROLES
      });
    }

    const hashed = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000);
    const expiry = new Date(Date.now() + 10 * 60000);

    await pool.query(
      `INSERT INTO users
       (name, email, password, role, otp_code, otp_expires)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, email, hashed, normalizedRole, otp, expiry]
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

    if (!user.is_verified)
      return res.status(403).json({ error: "Email not verified" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(401).json({ error: "Invalid password" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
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
  ping,
};
