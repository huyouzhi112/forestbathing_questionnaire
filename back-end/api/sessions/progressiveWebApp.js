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

// AWS set up
const AWS = require('aws-sdk')
AWS.config.update({ 
  region: process.env.REGION,
  accessKeyId: process.env.ACCESSKEYID,
  secretAccessKey: process.env.SECRETACCESSKEY})

const URL_EXPIRATION_SECONDS = 900

require('dotenv').config({path:__dirname+'/./../../.env'})
console.log("env:", process.env)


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

// get a signed url for uploading/downloading files
router.get("/signedUrl", async function(req, res) {
  try {
    let data = req.body;
    console.log(data)

    const s3 = new AWS.S3()

    // verify the user identity or maybe middleware in the future
    // unhandled


    // generate signed URL for upload and download object from s3 bucket
    const bucket_name = process.env.BUCKETNAME
    if (data.urlType = "GET") {
      const url = await s3.getSignedUrlPromise('getObject', {
        Bucket: bucket_name,
        Key: data.key,
        Expires: URL_EXPIRATION_SECONDS
      })

      console.log("pre-signed url generated:", url)
    }

    if (data.urlType = "PUT") {
      const url = await s3.getSignedUrlPromise('putObject', {
        Bucket: bucket_name,
        Key: data.key,
        Expires: URL_EXPIRATION_SECONDS
      })

      console.log("pre-signed url generated:", url)
    }
    
    // send back to client side
    if (url) {
      res.status(200).json({
        success: true,
        message: "Successfully send the signed url",
        data: signed_url,
      });
    }
  } catch (e) {
    console.log(e);
    // send error message to client side
    res.status(500).json({
      success: false,
      message: e.message,
    });
  }
})

// get file information from database
router.get("/fileDownloadInfo", async function(req, res) {
    try {
        let data = req.body;
        let DB = progressiveWebAppFiles;
        
        // TODO: update the find condition
        await DB.findOne( {where: {id: data.id} }).then(file =>{
            console.log(file)
            if (file) {
                res.status(200).json({
                    success: true,
                    message: "Successfully get file data",
                    data: file,
                })
            } else {
                response.status(400).send('Error in get a file record');
            }
        })
      } catch (e) {
        console.log(e);
        return res.status(500).json({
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
        let preData = {
          userEmail: data.userEmail,
          userFirstName: data.userFirstName,
          userLastName: data.userLastName,
          filename: data.filename,
          path: data.path,
          date: data.date,
        };
        
        await DB.create(preData).then(file =>{
            if (file) {
                res.status(200).json({
                    success: true,
                    message: "Successfully uploaded data",
                    data: file,
                })
            } else {
                response.status(400).send('Error in insert new file record');
            }
        })
      } catch (e) {
        console.log(e);
        return res.status(500).json({
          success: false,
          message: e.message,
        });
      }
})

const sequelize = require("../../sql/database/connection");

module.exports = router;
