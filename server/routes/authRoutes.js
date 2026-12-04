const express = require("express");
const router = express.Router();
const Voter = require("../models/Voter");
const Admin = require("../models/Admin");
const { 
  generateToken, 
  generateAccessToken, 
  generateRefreshToken, 
  generateTokens,
  verifyRefreshToken 
} = require("../middleware/authMiddleware");
const logAudit = require("../utils/auditLogger");
const { encrypt, decrypt } = require("../utils/cryptoUtils");

// Simple Euclidean distance calculation without face-api.js
const calculateDistance = (descriptor1, descriptor2) => {
  if (
    !descriptor1 ||
    !descriptor2 ||
    descriptor1.length !== descriptor2.length
  ) {
    return Infinity; // Cannot compare
  }

  // Calculate Euclidean distance manually
  let sum = 0;
  for (let i = 0; i < descriptor1.length; i++) {
    const diff = descriptor1[i] - descriptor2[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
};

const FACE_MATCH_THRESHOLD = 0.6; // Example threshold, adjust as needed (lower is stricter)

/**
 * Check if biometric data already exists in the system
 * Optimized: First filter by nationalID/email to reduce decryption operations
 */
const checkDuplicateBiometric = async (facialData) => {
  try {
    // First, check if there are any voters with biometric data
    const voters = await Voter.find({ biometricTemplate: { $exists: true, $ne: null } })
      .select('biometricTemplate nationalID email')
      .lean();

    for (const voter of voters) {
      if (!voter.biometricTemplate) continue;

      const decryptedTemplate = decrypt(voter.biometricTemplate);
      if (!decryptedTemplate) continue;

      const storedDescriptor = decryptedTemplate;
      const matchDistance = calculateDistance(storedDescriptor, facialData);

      if (matchDistance <= FACE_MATCH_THRESHOLD) {
        return { 
          isDuplicate: true, 
          matchedVoter: { nationalID: voter.nationalID, email: voter.email } 
        };
      }
    }
    return { isDuplicate: false };
  } catch (error) {
    console.error('Error checking duplicate biometric:', error);
    throw error;
  }
};

// @desc    Register a new admin
// @route   POST /api/auth/admin/register
// @access  Public (for initial setup)
router.post("/admin/register", async (req, res) => {
  const { username, password, role } = req.body;

  // Input validation
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }

  try {
    const adminExists = await Admin.findOne({ username });

    if (adminExists) {
      logAudit("ADMIN_REGISTRATION_FAILURE", {
        details: { username, reason: "Admin already exists" },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      return res.status(400).json({ message: "Admin already exists" });
    }

    const admin = await Admin.create({
      username,
      passwordHash: password,
      role,
    });

    if (admin) {
      const tokens = generateTokens(admin._id);
      logAudit("ADMIN_REGISTRATION_SUCCESS", {
        userId: admin._id,
        userModel: "Admin",
        details: { username: admin.username, role: admin.role },
        ipAddress: req.ip,
        status: "SUCCESS",
      });
      res.status(201).json({
        _id: admin._id,
        username: admin.username,
        role: admin.role,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    } else {
      logAudit("ADMIN_REGISTRATION_FAILURE", {
        details: { username, reason: "Invalid admin data" },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      res.status(400).json({ message: "Invalid admin data" });
    }
  } catch (error) {
    logAudit("ADMIN_REGISTRATION_FAILURE", {
      details: { username: req.body.username, reason: "Server error", error: error.message },
      ipAddress: req.ip,
      status: "FAILURE",
    });
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @desc    Authenticate admin & get token
// @route   POST /api/auth/admin/login
// @access  Public
router.post("/admin/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  try {
    const admin = await Admin.findOne({ username });

    if (admin && (await admin.comparePassword(password))) {
      const tokens = generateTokens(admin._id);
      logAudit("ADMIN_LOGIN_SUCCESS", {
        userId: admin._id,
        userModel: "Admin",
        details: { username: admin.username },
        ipAddress: req.ip,
        status: "SUCCESS",
      });
      res.json({
        _id: admin._id,
        username: admin.username,
        role: admin.role,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    } else {
      logAudit("ADMIN_LOGIN_FAILURE", {
        details: { username, reason: "Invalid username or password" },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      res.status(401).json({ message: "Invalid username or password" });
    }
  } catch (error) {
    logAudit("ADMIN_LOGIN_FAILURE", {
      details: { username: req.body.username, reason: "Server error", error: error.message },
      ipAddress: req.ip,
      status: "FAILURE",
    });
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @desc    Register a new voter with biometric data
// @route   POST /api/auth/register
// @access  Public
router.post("/register", async (req, res) => {
  console.log("=== VOTER REGISTRATION REQUEST RECEIVED ===");
  const { name, nationalID, contactInfo, email, password, facialData } = req.body;
  console.log("Request data:", {
    name,
    nationalID,
    contactInfo,
    email,
    hasFacialData: !!facialData,
    facialDataLength: facialData?.length,
  });

  // Input validation
  if (!name || !nationalID || !contactInfo || !email || !password || !facialData) {
    return res.status(400).json({ message: "All fields are required including facial data" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  try {
    console.log("Step 1: Checking if voter exists...");
    const voterExists = await Voter.findOne({
      $or: [{ email }, { nationalID }],
    });
    console.log("Voter exists check completed:", !!voterExists);

    if (voterExists) {
      logAudit("VOTER_REGISTRATION_FAILURE", {
        details: { reason: "Voter already exists", email, nationalID },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      return res.status(400).json({
        message: "Voter already exists with this email or Aadhaar Number",
      });
    }

    if (!facialData) {
      logAudit("VOTER_REGISTRATION_FAILURE", {
        details: { reason: "Facial data missing", email, nationalID },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      return res.status(400).json({ message: "Facial data is required for registration." });
    }

    // Check for duplicate biometric data (ENABLED)
    try {
      const duplicateCheck = await checkDuplicateBiometric(facialData);
      if (duplicateCheck.isDuplicate) {
        logAudit('VOTER_REGISTRATION_FAILURE', {
          details: { 
            reason: 'Biometric data already registered', 
            email, 
            nationalID,
            matchedVoter: duplicateCheck.matchedVoter
          },
          ipAddress: req.ip,
          status: 'FAILURE'
        });
        return res.status(400).json({ 
          message: 'This biometric data is already registered in the system.' 
        });
      }
    } catch (error) {
      console.error('Error checking duplicate biometric:', error);
      logAudit('VOTER_REGISTRATION_FAILURE', {
        details: { reason: 'Error checking duplicate biometric', error: error.message },
        ipAddress: req.ip,
        status: 'FAILURE'
      });
      return res.status(500).json({ message: 'Error verifying biometric data uniqueness.' });
    }

    // Validate and process facial data
    try {
      console.log("Step 2: Processing facial data...");
      // Ensure facialData is an array of numbers
      const facialArray = Array.from(facialData);
      console.log("Facial array length:", facialArray.length);

      if (!Array.isArray(facialArray) || facialArray.some(isNaN)) {
        throw new Error("Invalid facial data format");
      }

      // Serialize the array to JSON string
      console.log("Step 3: Serializing facial data...");
      const facialDataString = JSON.stringify(facialArray);

      // Encrypt the serialized data
      console.log("Step 4: Encrypting biometric template...");
      const encryptedBiometricTemplate = encrypt(facialDataString);
      console.log("Encryption completed");

      console.log("Step 5: Creating voter in database...");
      const voter = await Voter.create({
        name,
        nationalID,
        contactInfo,
        email,
        passwordHash: password,
        biometricTemplate: encryptedBiometricTemplate,
        isRegistered: true,
      });

      if (voter) {
        const tokens = generateTokens(voter._id);
        logAudit("VOTER_REGISTRATION_SUCCESS", {
          userId: voter._id,
          userModel: "Voter",
          details: { email: voter.email, nationalID: voter.nationalID },
          ipAddress: req.ip,
          status: "SUCCESS",
        });
        res.status(201).json({
          _id: voter._id,
          name: voter.name,
          email: voter.email,
          nationalID: voter.nationalID,
          isRegistered: voter.isRegistered,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        });
      } else {
        logAudit("VOTER_REGISTRATION_FAILURE", {
          details: { reason: "Invalid voter data", data: req.body },
          ipAddress: req.ip,
          status: "FAILURE",
        });
        res.status(400).json({ message: "Invalid voter data" });
      }
    } catch (error) {
      console.error("Error processing facial data:", error);
      console.error("Error stack:", error.stack);
      console.error("Error name:", error.name);
      console.error("Error message:", error.message);
      console.error("Error code:", error.code);

      // Handle Mongoose validation errors specifically
      if (error.name === "ValidationError") {
        const validationErrors = Object.values(error.errors).map((err) => err.message);
        logAudit("VOTER_REGISTRATION_FAILURE", {
          details: { reason: "Validation error", errors: validationErrors },
          ipAddress: req.ip,
          status: "FAILURE",
        });
        return res.status(400).json({ message: validationErrors.join(". ") });
      }

      logAudit("VOTER_REGISTRATION_FAILURE", {
        details: { reason: "Error processing facial data", error: error.message, data: req.body },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      res.status(500).json({ message: "Error processing facial data", error: error.message, stack: error.stack, name: error.name, code: error.code });
    }
  } catch (error) {
    logAudit("VOTER_REGISTRATION_FAILURE", {
      details: { reason: "Server error", error: error.message },
      ipAddress: req.ip,
      status: "FAILURE",
    });
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @desc    Validate voter credentials (Step 1 of 2FA)
// @route   POST /api/auth/validate-credentials
// @access  Public
router.post("/validate-credentials", async (req, res) => {
  const { loginIdentifier, password } = req.body;

  if (!loginIdentifier || !password) {
    return res.status(400).json({ message: "Login identifier and password are required." });
  }

  try {
    // Find voter by email or nationalID
    const voter = await Voter.findOne({
      $or: [{ email: loginIdentifier }, { nationalID: loginIdentifier }],
    });

    if (!voter) {
      logAudit("VOTER_CREDENTIAL_VALIDATION_FAILURE", {
        details: { loginIdentifier, reason: "User not found" },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      return res.status(401).json({ message: "Invalid credentials or user not found." });
    }

    // Verify password
    const isPasswordMatch = await voter.comparePassword(password);
    if (!isPasswordMatch) {
      logAudit("VOTER_CREDENTIAL_VALIDATION_FAILURE", {
        userId: voter._id,
        userModel: "Voter",
        details: { loginIdentifier, reason: "Password mismatch" },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      return res.status(401).json({ message: "Invalid credentials." });
    }

    // If we get here, credentials are valid
    logAudit("VOTER_CREDENTIAL_VALIDATION_SUCCESS", {
      userId: voter._id,
      userModel: "Voter",
      details: { loginIdentifier },
      ipAddress: req.ip,
      status: "SUCCESS",
    });

    // Return success without token (token will be generated in final login)
    res.status(200).json({
      message: "Credentials validated successfully",
      voterId: voter._id,
    });
  } catch (error) {
    logAudit("VOTER_CREDENTIAL_VALIDATION_FAILURE", {
      details: { loginIdentifier, reason: "Server error", error: error.message },
      ipAddress: req.ip,
      status: "FAILURE",
    });
    res.status(500).json({ message: "Server error during credential validation", error: error.message });
  }
});

// @desc    Complete login with biometrics & get token (Step 2 of 2FA)
// @route   POST /api/auth/login
// @access  Public
router.post("/login", async (req, res) => {
  const { loginIdentifier, password, facialData } = req.body;

  if (!loginIdentifier || !password || !facialData) {
    return res.status(400).json({
      message: "Login identifier, password, and facial data are required.",
    });
  }

  try {
    // Find voter by email or nationalID
    const voter = await Voter.findOne({
      $or: [{ email: loginIdentifier }, { nationalID: loginIdentifier }],
    });

    if (!voter) {
      logAudit("VOTER_LOGIN_FAILURE", {
        details: { loginIdentifier, reason: "User not found" },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      return res.status(401).json({ message: "Invalid credentials or user not found." });
    }

    // Verify password again (double-check)
    const isPasswordMatch = await voter.comparePassword(password);
    if (!isPasswordMatch) {
      logAudit("VOTER_LOGIN_FAILURE", {
        userId: voter._id,
        userModel: "Voter",
        details: { loginIdentifier, reason: "Password mismatch" },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      return res.status(401).json({ message: "Invalid credentials." });
    }

    if (!voter.biometricTemplate) {
      logAudit("VOTER_LOGIN_FAILURE", {
        userId: voter._id,
        userModel: "Voter",
        details: { loginIdentifier, reason: "No biometric template found" },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      return res.status(400).json({
        message: "No biometric template found for this voter. Please register with biometrics.",
      });
    }

    let storedDescriptor;
    let matchDistance;
    try {
      const decryptedTemplate = decrypt(voter.biometricTemplate);
      if (!decryptedTemplate) {
        throw new Error("Failed to decrypt biometric template");
      }

      storedDescriptor = decryptedTemplate;

      if (!Array.isArray(storedDescriptor)) {
        throw new Error("Decrypted template is not an array");
      }

      if (storedDescriptor.some(isNaN)) {
        throw new Error("Decrypted template contains invalid numbers");
      }

      const liveDescriptor = Array.from(facialData);
      if (!Array.isArray(liveDescriptor) || liveDescriptor.some(isNaN)) {
        throw new Error("Invalid live facial data format");
      }

      matchDistance = calculateDistance(storedDescriptor, liveDescriptor);

      if (matchDistance > FACE_MATCH_THRESHOLD) {
        logAudit("VOTER_LOGIN_FAILURE", {
          userId: voter._id,
          userModel: "Voter",
          details: { loginIdentifier, reason: "Biometric verification failed", matchDistance },
          ipAddress: req.ip,
          status: "FAILURE",
        });
        return res.status(401).json({
          message: "Biometric verification failed. Please try again.",
        });
      }

      // Generate both access and refresh tokens
      const tokens = generateTokens(voter._id);

      logAudit("VOTER_LOGIN_SUCCESS", {
        userId: voter._id,
        userModel: "Voter",
        details: { loginIdentifier },
        ipAddress: req.ip,
        status: "SUCCESS",
      });

      res.status(200).json({
        _id: voter._id,
        name: voter.name,
        email: voter.email,
        nationalID: voter.nationalID,
        isRegistered: voter.isRegistered,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      });
    } catch (error) {
      console.error("Error during biometric verification:", error);
      logAudit("VOTER_LOGIN_FAILURE", {
        userId: voter._id,
        userModel: "Voter",
        details: { loginIdentifier, reason: "Biometric verification error", error: error.message },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      res.status(500).json({ message: "Error during biometric verification", error: error.message });
    }
  } catch (error) {
    logAudit("VOTER_LOGIN_FAILURE", {
      details: { loginIdentifier, reason: "Server error", error: error.message },
      ipAddress: req.ip,
      status: "FAILURE",
    });
    res.status(500).json({ message: "Server error during login", error: error.message });
  }
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public (with refresh token)
router.post("/refresh", async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ message: "Refresh token is required" });
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      logAudit("TOKEN_REFRESH_FAILURE", {
        details: { reason: "Invalid or expired refresh token" },
        ipAddress: req.ip,
        status: "FAILURE",
      });
      return res.status(401).json({ message: "Invalid or expired refresh token" });
    }

    // Verify user still exists
    const voter = await Voter.findById(decoded.id).select('_id');
    if (!voter) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    // Generate new token pair
    const tokens = generateTokens(voter._id);

    logAudit("TOKEN_REFRESH_SUCCESS", {
      userId: voter._id,
      userModel: "Voter",
      details: { action: "Token refreshed" },
      ipAddress: req.ip,
      status: "SUCCESS",
    });

    res.json({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    logAudit("TOKEN_REFRESH_FAILURE", {
      details: { reason: "Server error", error: error.message },
      ipAddress: req.ip,
      status: "FAILURE",
    });
    res.status(500).json({ message: "Server error during token refresh", error: error.message });
  }
});

// @desc    Logout (client-side token removal, but we log it)
// @route   POST /api/auth/logout
// @access  Private
router.post("/logout", async (req, res) => {
  // In a more advanced setup, you'd maintain a blocklist of refresh tokens
  // For now, we just log the logout event
  logAudit("USER_LOGOUT", {
    details: { action: "User logged out" },
    ipAddress: req.ip,
    status: "SUCCESS",
  });
  res.json({ message: "Logged out successfully" });
});

module.exports = router;