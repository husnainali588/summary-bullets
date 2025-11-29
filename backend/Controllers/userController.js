const User = require("../Models/User.js");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const catchAsyncErrors = require("../Middleware/catchAsyncErrors");
const { errorHandler } = require("../utils/error.js");

exports.signin = catchAsyncErrors(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password || email === "" || password === "") {
    next(errorHandler(400, "All fields are required"));
  }

  try {
    const validUser = await User.findOne({ email });
    if (!validUser) {
      return next(errorHandler(404, "User not found"));
    }
    const validPassword = bcryptjs.compareSync(password, validUser.password);
    if (!validPassword) {
      return next(errorHandler(400, "Invalid password"));
    }

    const token = jwt.sign({ id: validUser._id }, process.env.JWT_SECRET);
    const { password: pass, ...rest } = validUser._doc;

    res.status(200);
    res
      .cookie("access_token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
      })
      .json(rest);
  } catch (error) {
    next(error);
  }
});

exports.signout = catchAsyncErrors(async (req, res, next) => {
  try {
    res
      .clearCookie("access_token")
      .status(200)
      .json("User has been signed out");
  } catch (error) {
    next(error);
  }
});

exports.protectedRoute = catchAsyncErrors(async (req, res, next) => {
  try {
    res.status(200).json({ message: "This is a protected route" });
  } catch (error) {
    next(error);
  }
});

exports.signup = catchAsyncErrors(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password || email === "" || password === "") {
    next(errorHandler(400, "All fields are required"));
  }

  const hashedPassword = bcryptjs.hashSync(password, 10);

  const newUser = new User({
    email,
    password: hashedPassword,
  });

  try {
    await newUser.save();
    res.json("Signup successful");
  } catch (error) {
    next(error);
  }
});
exports.changePassword = catchAsyncErrors(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  if (!currentPassword || !newPassword) {
    return next(
      errorHandler(400, "Current password and new password are required")
    );
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    // Verify current password
    const isPasswordCorrect = bcryptjs.compareSync(
      currentPassword,
      user.password
    );
    if (!isPasswordCorrect) {
      return next(errorHandler(400, "Current password is incorrect"));
    }

    // Hash new password
    const hashedNewPassword = bcryptjs.hashSync(newPassword, 10);
    user.password = hashedNewPassword;

    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (error) {
    next(error);
  }
});

exports.changeEmail = catchAsyncErrors(async (req, res, next) => {
  const { newEmail } = req.body;
  const userId = req.user.id; // Assuming you have middleware that sets req.user

  if (!newEmail) {
    return next(errorHandler(400, "New email is required"));
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    const existingUser = await User.findOne({ email: newEmail });
    if (existingUser && existingUser._id.toString() !== userId) {
      return next(errorHandler(400, "Email is already in use"));
    }

    user.email = newEmail;
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    const { password, ...rest } = user._doc;

    res
      .status(200)
      .cookie("access_token", token, {
        httpOnly: false,
      })
      .json({
        message: "Email updated successfully",
        user: rest,
      });
  } catch (error) {
    next(error);
  }
});
