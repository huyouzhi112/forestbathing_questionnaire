"use strict";

const express = require("express");
const router = express.Router();
const { login } = require("../../controllers/login");
const userDb = require("../../sql/src/models/cognitive_centivizer_research/hamUsers");
const { login: loginValidator } = require("../../request-schemas/accounts/authenticate");
const { celebrate } = require("celebrate");
const { healthyAgeMart_user_POST_schema } = require("../../request-schemas/accounts/signup_edit");
const { signUpHamUser } = require("../../controllers/braintagger/hamController");
const { logout } = require("../../controllers/logout");


router.post("/login", celebrate({body: loginValidator}), (req, res) => {
  login(req, res, userDb);
});

router.post("/signup", celebrate({ body: healthyAgeMart_user_POST_schema}), (req, res) => {
  try {
    return signUpHamUser(req.body, res);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Interior Server Error"
    });
  }
});

router.post("/logout", (req, res) => {
  logout(req, res, userDb);
})

module.exports = router;