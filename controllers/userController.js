import bcrypt from "bcryptjs";
import User from "../models/User.js";

/*
|--------------------------------------------------------------------------
| Create Agent/User
|--------------------------------------------------------------------------
*/

export const createUser = async (req, res, next) => {
  try {
    let { name, email, password, role } = req.body;

    // Required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    name = name.trim();
    email = email.trim().toLowerCase();

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    if (!["agent", "user"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Only Agent and User roles can be created.",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      organizationId: req.user.organizationId,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: `${role} created successfully.`,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| Get Organization Users
|--------------------------------------------------------------------------
*/

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find({
      organizationId: req.user.organizationId,
    })
      .select("-password")
      .populate("createdBy", "name email");

    const roleOrder = {
      admin: 0,
      agent: 1,
      user: 2,
    };

    users.sort((a, b) => {
      if (roleOrder[a.role] !== roleOrder[b.role]) {
        return roleOrder[a.role] - roleOrder[b.role];
      }

      return a.name.localeCompare(b.name);
    });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| Update User
|--------------------------------------------------------------------------
*/

export const updateUser = async (req, res, next) => {
  try {
    let { name, email } = req.body;

    const user = await User.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Organization admin cannot be updated.",
      });
    }

    if (!user.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot update an inactive user.",
      });
    }

    if (name !== undefined) {
      name = name.trim();

      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Name is required.",
        });
      }
    }

    if (email !== undefined) {
      email = email.trim().toLowerCase();

      if (!email) {
        return res.status(400).json({
          success: false,
          message: "Email is required.",
        });
      }

      if (email !== user.email) {
        const existingEmail = await User.findOne({
          email,
        });

        if (existingEmail) {
          return res.status(400).json({
            success: false,
            message: "Email already exists.",
          });
        }
      }
    }

    user.name = name ?? user.name;
    user.email = email ?? user.email;

    await user.save();

    res.status(200).json({
      success: true,
      message: "User updated successfully.",
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
        isActive: user.isActive,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| Deactivate User
|--------------------------------------------------------------------------
*/

export const deactivateUser = async (req, res, next) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Organization admin cannot be deactivated.",
      });
    }

    if (user._id.equals(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    if (!user.isActive) {
      return res.status(400).json({
        success: false,
        message: "User is already inactive.",
      });
    }

    user.isActive = false;

    await user.save();

    res.status(200).json({
      success: true,
      message: "User deactivated successfully.",
      data: {
        id: user._id,
        isActive: user.isActive,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| Activate User
|--------------------------------------------------------------------------
*/

export const activateUser = async (req, res, next) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      organizationId: req.user.organizationId,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Organization admin is always active.",
      });
    }

    if (user.isActive) {
      return res.status(400).json({
        success: false,
        message: "User is already active.",
      });
    }

    user.isActive = true;

    await user.save();

    res.status(200).json({
      success: true,
      message: "User activated successfully.",
      data: {
        id: user._id,
        isActive: user.isActive,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};