"use strict";

const express = require("express");
const router = express.Router();
const logger = require("../../logger");
// Connect to database
// helper function
const helper = require("../../functions/helper");
const getIpAddress = require("../../controllers/getIPaddress");
const progressiveWebAppMsgs = require("../../sql/src/models/progressiveWebAppMsgs");
const progressiveWebAppFiles =  require("../../sql/src/models/progressiveWebAppFiles");
const Sequelize = require("sequelize");
const {Op} = require("sequelize");

// AWS set up
const AWS = require('aws-sdk')
AWS.config.update({ 
  region: process.env.REGION,
  accessKeyId: process.env.ACCESSKEYID,
  secretAccessKey: process.env.SECRETACCESSKEY})

const URL_EXPIRATION_SECONDS = 900

require('dotenv').config({path:__dirname+'/./../../.env'})
console.log("env:", process.env)


/**
 * Get request for the frontend to fetch all the messages recived by userId
 */
router.get('/data', async (req, res) => {
  // console.log(req.params.userId);
  const unitId = req.query.unitId;
  const userId = req.query.userId;
  let textData = [];
  let mediaData = [];
  console.log("test", req.query, userId, unitId);
  if (unitId && userId) {
    console.log("which one");
    textData = await progressiveWebAppMsgs.findAll({
      where: {
        // Either the recipientUnitId matches or the recipientUserId matches
        [Op.or]: {
          recipientUnitId: unitId,
          recipientUserId: userId
        }
      },
      // We will do the sorting on frontend
      // order: [
      //   ['isNew', 'DESC'],
      //   ['date', 'DESC']
      // ], 
      attributes: {
        include: [[Sequelize.literal(`"Text"`), "type"]]
      }
    });

    mediaData = await progressiveWebAppFiles.findAll({
      where: {
        // Either the recipientUnitId matches or the recipientUserId matches
        [Op.or]: {
          recipientUnitId: unitId,
          recipientUserId: userId
        }
      },
    });
  } else if (unitId) {
    console.log("which two");
    textData = await progressiveWebAppMsgs.findAll({
      where: {
        recipientUnitId: unitId
      },
      // We will do the sorting on frontend
      // order: [
      //   ['isNew', 'DESC'],
      //   ['date', 'DESC']
      // ], 
      attributes: {
        include: [[Sequelize.literal(`"Text"`), "type"]]
      }
    });

    mediaData = await progressiveWebAppFiles.findAll({
      where: {
        recipientUnitId: unitId
      },
    });
  } else if (userId) {
    console.log("which three");
    textData = await progressiveWebAppMsgs.findAll({
      where: {
        recipientUserId: userId
      },
      // We will do the sorting on frontend
      // order: [
      //   ['isNew', 'DESC'],
      //   ['date', 'DESC']
      // ], 
      attributes: {
        include: [[Sequelize.literal(`"Text"`), "type"]]
      }
    });

    mediaData = await progressiveWebAppFiles.findAll({
      where: {
        recipientUserId: userId
      },
    });
  }

  return res.status(200).json({success: true, data: [...textData, ...mediaData]});
});

/**
 * Update the isNew field for 
 */
router.post('/visited', async (req, res) => {
  const type = req.body.type;
  const id = req.body.id;
  console.log(id);
  const db = type === 'Text' ? progressiveWebAppMsgs : progressiveWebAppFiles;

  try {
    const result = await db.update({
      isNew: false
    }, {
      where: {
        id: id 
      }
    });
    if (result[0] === 1) {
      return res.status(200).json({success: true, message: "Updated successfully"});
    } else {
      return res.status(400).json({success: false, message: `Cannot find the file with id ${id}`})
    }
  } catch (err) {
    return res.status(500).json({success: false, message: err})
  }
});


router.post("/message", async function (req, res) {
  logger.debug("POST /message");
  logger.debug(req);
  try {
    let data = req.body;
    console.log("send message data", data)
    let DB = progressiveWebAppMsgs;
    let preData = {
      userEmail: data.userEmail,
      userFirstName: data.userFirstName,
      userLastName: data.userLastName,
      userType: data.userType,
      recipientUserId: data.recipientUserId,
      recipientUnitId: data.recipientUnitId,
      message: data.message,
      date: data.date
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

// get a signed url for uploading/downloading files
router.post("/signedUrl", async function(req, res) {
  try {
    let data = req.body;
    console.log(data)

    const s3 = new AWS.S3()

    // TODO: check if the middleware test the user's token

    let signed_url = null;
    // generate signed URL for upload and download object from s3 bucket
    const bucket_name = process.env.BUCKETNAME
    if (data.urlType == "GET") {
      signed_url = await s3.getSignedUrlPromise('getObject', {
        Bucket: bucket_name,
        Key: data.key,
        Expires: URL_EXPIRATION_SECONDS
      })

      console.log("pre-signed url type GET generated:", signed_url)
    }

    if (data.urlType == "PUT") {
      signed_url = await s3.getSignedUrlPromise('putObject', {
        Bucket: bucket_name,
        Key: data.key,
        Expires: URL_EXPIRATION_SECONDS
      })

      console.log("pre-signed url type PUT generated:", signed_url)
    }
    
    // send back to client side
    if (signed_url) {
      res.status(200).json({
        success: true,
        message: "Successfully send the signed url",
        data: signed_url,
      });
    }
  } catch (e) {
    // send error message to client side
    res.status(500).json({
      success: false,
      message: e.message,
    });
  }
})

// After the files upload successful to s3, update the file information in DB
router.post("/fileUploadDbUpdate", async function(req, res) {
    try {
        let data = req.body;
        let DB = progressiveWebAppFiles;
        
        await DB.create(data).then(file =>{
            console.log(file)
            if (file) {
                res.status(200).json({
                    success: true,
                    message: "Successfully upload data to database",
                    data: file,
                })
            } else {
                res.status(400).json({
                  success: false,
                  message: "Fail to insert record to database"
                });
            }
        }).catch(e => {
          res.status(400).json({
            success: false,
            message: e.message,
          });
        })
      } catch (e) {
        return res.status(500).json({
          success: false,
          message: e.message,
        });
      }
})

const sequelize = require("../../sql/database/connection");

module.exports = router;
