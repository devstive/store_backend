
const { User, PasswordResetOTP } = require("../Model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { sendEmail } = require("../Config/email");
const { OAuth2Client } = require("google-auth-library");

// GOOGLE CLIENT
const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);

// JWT SECRET
const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing in .env file");
  }

  return secret;
};

// OTP HASH
const hashOTP = (otp) => {
  return crypto
    .createHmac("sha256", getJwtSecret())
    .update(otp)
    .digest("hex");
};

// REGISTER
const register = async (req, res, next) => {
  try {
    const { fullName, email, password, phone } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email and password are required",
      });
    }

    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid input data",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !fullName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and email cannot be empty",
      });
    }

    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || null,
      role: "customer",
      status: "active",
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully",
      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid login data",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.status !== "active" || user.isActive !== true) {
      return res.status(403).json({
        success: false,
        message: "Your account is blocked or inactive",
      });
    }

    if (
      user.role === "supplier" &&
      user.supplierStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message: "Your supplier account is not approved yet",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      getJwtSecret(),
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GOOGLE LOGIN
const googleLogin = async (req, res, next) => {
  try {
    const { credential } = req.body;

    if (!credential || typeof credential !== "string") {
      return res.status(400).json({
        success: false,
        message: "Google credential is required",
      });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({
        success: false,
        message: "Google login is not configured",
      });
    }

    // Verify Google ID token
    let payload;

    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      payload = ticket.getPayload();
    } catch (googleError) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired Google credential",
      });
    }

    if (
      !payload ||
      !payload.sub ||
      !payload.email ||
      payload.email_verified !== true
    ) {
      return res.status(401).json({
        success: false,
        message: "Google account email is not verified",
      });
    }

    const googleId = payload.sub;
    const normalizedEmail = payload.email.trim().toLowerCase();

    // First search by Google ID
    let user = await User.findOne({
      where: { googleId },
    });

    if (user && user.email.toLowerCase() !== normalizedEmail) {
      return res.status(401).json({
        success: false,
        message: "Google account email does not match",
      });
    }

    // Search existing account by email
    if (!user) {
      user = await User.findOne({
        where: { email: normalizedEmail },
      });

      if (user) {
        // Do not overwrite another Google account link
        if (user.googleId && user.googleId !== googleId) {
          return res.status(409).json({
            success: false,
            message: "This account is linked to another Google account",
          });
        }

        // Link verified Google account
        if (!user.googleId) {
          await user.update({
            googleId,
          });
        }
      } else {
        // Create new customer account
        const randomPassword = crypto.randomBytes(32).toString("hex");

        const hashedPassword = await bcrypt.hash(
          randomPassword,
          12
        );

        user = await User.create({
          fullName: (
            payload.name || normalizedEmail.split("@")[0]
          ).slice(0, 100),
          email: normalizedEmail,
          googleId,
          password: hashedPassword,
          role: "customer",
          status: "active",
          isActive: true,
        });
      }
    }

    // Account status check
    if (user.status !== "active" || user.isActive !== true) {
      return res.status(403).json({
        success: false,
        message: "Your account is blocked or inactive",
      });
    }

    // Supplier approval check
    if (
      user.role === "supplier" &&
      user.supplierStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message: "Your supplier account is not approved yet",
      });
    }

    // Generate application JWT
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      getJwtSecret(),
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      token,
      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Valid email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If the email is registered, an OTP will be sent.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = hashOTP(otp);

    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await PasswordResetOTP.destroy({
      where: {
        userId: user.id,
      },
    });

    const otpRecord = await PasswordResetOTP.create({
      userId: user.id,
      otpHash,
      expiresAt,
      attempts: 0,
      usedAt: null,
    });

    try {
      await sendEmail({
        to: normalizedEmail,
        subject: "KISZARA - Password Reset OTP",
        html: `
          <div style="font-family: Arial; padding: 20px;">
            <h2>KISZARA Password Reset</h2>
            <p>Your password reset OTP is:</p>
            <h1 style="letter-spacing: 8px;">${otp}</h1>
            <p>This OTP will expire in 5 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
          </div>
        `,
      });
    } catch (emailError) {
      await otpRecord.destroy();
      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully to your email.",
    });
  } catch (error) {
    next(error);
  }
};

// VERIFY OTP
const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (
      !email ||
      !otp ||
      typeof email !== "string" ||
      typeof otp !== "string" ||
      !/^\d{6}$/.test(otp)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and 6-digit OTP are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    const otpRecord = await PasswordResetOTP.findOne({
      where: {
        userId: user.id,
        usedAt: null,
      },
      order: [["createdAt", "DESC"]],
    });

    if (!otpRecord || new Date() > new Date(otpRecord.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired or is invalid",
      });
    }

    if (otpRecord.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Maximum OTP attempts exceeded. Request a new OTP.",
      });
    }

    await otpRecord.increment("attempts");

    const submittedHash = hashOTP(otp);

    const expectedBuffer = Buffer.from(otpRecord.otpHash, "hex");
    const submittedBuffer = Buffer.from(submittedHash, "hex");

    const isValid =
      expectedBuffer.length === submittedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, submittedBuffer);

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP",
      });
    }

    const resetToken = jwt.sign(
      {
        userId: user.id,
        otpId: otpRecord.id,
        purpose: "password-reset",
      },
      getJwtSecret(),
      {
        expiresIn: "5m",
      }
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      resetToken,
    });
  } catch (error) {
    next(error);
  }
};

// RESET PASSWORD
const resetPassword = async (req, res, next) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required",
      });
    }

    if (
      typeof resetToken !== "string" ||
      typeof newPassword !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid input data",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(resetToken, getJwtSecret());
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired reset token",
      });
    }

    if (
      decoded.purpose !== "password-reset" ||
      !decoded.userId ||
      !decoded.otpId
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid reset token",
      });
    }

    const otpRecord = await PasswordResetOTP.findOne({
      where: {
        id: decoded.otpId,
        userId: decoded.userId,
        usedAt: null,
      },
    });

    if (!otpRecord || new Date() > new Date(otpRecord.expiresAt)) {
      return res.status(400).json({
        success: false,
        message: "OTP verification expired. Please start again.",
      });
    }

    const user = await User.findByPk(decoded.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await otpRecord.update({
      usedAt: new Date(),
    });

    await user.update({
      password: hashedPassword,
    });

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login with your new password.",
    });
  } catch (error) {
    next(error);
  }
};

// EXPORTS
module.exports = {
  register,
  login,
  googleLogin,
  forgotPassword,
  verifyOTP,
  resetPassword,
};
