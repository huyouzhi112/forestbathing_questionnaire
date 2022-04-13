"use strict";
/**
 * This file contains routes for interacting with the HealthyAgeMart user type
 * There are now 5+ routing files that copy most of the same stuff, should be refactored into login controller
 * 
 * Updated from Yu: I think this is different then EPAU because it requires the email when signing up and it will also interact with HealthyAgeMart to 
 * keep track purchased info i.e. the date when user can access the BrainTagger Dashboard.
 */
// 
const express = require('express');
const router = express.Router();
const { login } = require("../../../controllers/login");
const userDb = require("../../../sql/src/models/cognitive_centivizer_research/hamUsers");
const { login: loginValidator, change_password } = require("../../../request-schemas/accounts/authenticate");
const { celebrate } = require("celebrate");
const { healthyAgeMart_user_POST_schema } = require("../../../request-schemas/accounts/signup_edit");
const { signUpHamUser, updateHamUser, updatePremiumPeriod, updatePremiumPeriodForRefund,  } = require("../../../controllers/braintagger/hamController");
const { logout } = require("../../../controllers/logout");
const checkAuth = require("../../../middleware/check-auth");
const shopifyVertify = require("../../../middleware/shopifyVertify");
const global = require("../../../controllers/globals");


// Routing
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

router.put('/edit/change_password/:userId', checkAuth, celebrate({ body: change_password}), (req, res) => {
  if (req.userData.userID === req.params.userId && req.userData.user_type == global.hamUser) {
    edit_account.change_password(req.params.userId, req.body.current_password, req.body.new_password, res, userDb);
  } else{
    return res.status(401).json({
      success:false,
      message:"Unauthorized"
    });
  }
});

router.put('/:userId', checkAuth, (req, res) => {

  const { userId } = req.params;

  if (req.userData.userID === userId && req.userData.user_type === global.hamUser) {
    updateHamUser(userId, req.body, res);
  } else {
    return res.status(401).json({
      success: false,
      message: "Unauthorized"
    })
  }
});


router.post('/webhook/payment', shopifyVertify, async (req, res) => {
  // Grab the info we need
  const { email } = req.body.customer;
  const lineItems = req.body.line_items; // we can grab the product id and variant id
  updatePremiumPeriod(email, lineItems, res);
});

router.post('/webhook/refund', shopifyVertify, async (req, res) => {
  // Grab the email and items
  const { email } = req.body.customer;
  // Grab the item in the refund list so we can update the time according to it
  const refunds = req.body.refunds;
  updatePremiumPeriodForRefund(email, refunds, res);
});


module.exports = router;