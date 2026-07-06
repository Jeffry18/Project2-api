import bcrypt from "bcryptjs";
import Organization from "../models/Organization.js";
import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";

export const registerOrganization = async (req, res, next) => {
  try {

    const {
      organizationName,
      adminName,
      adminEmail,
      password
    } = req.body;

    // Check organization already exists
    const existingOrg = await Organization.findOne({
      name: organizationName
    });

    if (existingOrg) {
      return res.status(400).json({
        success: false,
        message: "Organization already exists"
      });
    }

    // Check admin email already exists
    const existingUser = await User.findOne({
      email: adminEmail
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    // Create organization
    const org = await Organization.create({
      name: organizationName
    });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin
    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
      organizationId: org._id
    });

    // Generate token
    const token = generateToken(admin);

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          organizationId: admin.organizationId
        }
      }
    });

  } catch (error) {
    next(error);
  }
};