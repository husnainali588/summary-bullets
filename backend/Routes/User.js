const express = require("express");
const {
  signin,
  signout,
  signup,
  changeEmail,
  changePassword,
  protectedRoute,
} = require("../Controllers/userController");
const verifyToken = require("../utils/verifyUser");
const router = express.Router();
router.route("/signin").post(signin);
//router.route("/signup").post(signup);
router.route("/signout").post(signout);
router.route("/changeEmail").put(verifyToken.verifyToken, changeEmail);
router.route("/changePassword").put(verifyToken.verifyToken, changePassword);
router.route("/protectedRoute").post(verifyToken.verifyToken, protectedRoute);

module.exports = router;
