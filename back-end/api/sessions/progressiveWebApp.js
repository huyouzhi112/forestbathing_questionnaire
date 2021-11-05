"use strict";

const express = require("express");
const router = express.Router();
const logger = require("../../logger");
// Connect to database
// helper function
const helper = require("../../functions/helper");
const getIpAddress = require("../../controllers/getIPaddress");
const progressiveWebAppMsgs = require("../../sql/src/models/progressiveWebAppMsgs");

router.post("/", async function (req, res) {
  logger.debug("POST /");
  logger.debug(req);
  try {
    let data = req.body;
    let DB = progressiveWebAppMsgs;
    let preData = {
      userEmail: data.userEmail,
      username: data.username,
      userFirstName: data.userFirstName,
      userLastName: data.userLastName,
      user_type: data.user_type,
      recipientUsername: data.recipientUsername,
      message: data.message,
      date: data.date,
    };
    const aggregateData = await DB.create(preData);
    
    return res.status(200).json({
      success: true,
      message: "Successfully uploaded data",
      data: aggregateData,
    });
  } catch (e) {
    logger.debug("@@@@@@@@@@@@", e);
    console.log(e);
    return res.status(500).json({
      success: false,
      message: e.message,
    });
  }
});
const sequelize = require("../../sql/database/connection");

module.exports = router;
