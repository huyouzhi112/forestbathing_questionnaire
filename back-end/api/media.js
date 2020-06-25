"use strict";

const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const friendHelper = require('../controllers/friend')
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user')
const EPSQL = require('../sql/src/models/external_player')
const CentivizerPeopleSQL = require('../sql/src/models/centivizer_people')
const StreamingCodesSQL = require('../sql/src/models/streaming_enpau_code')
const FamilyGroupSQL = require('../sql/src/models/family_group')
// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const errors_list = require('../controllers/errors');
const extractFile = require("../middleware/file");
const media = require("../controllers/media")

let fs = require("fs"),
    http = require("http"),
    url = require("url"),
    path = require("path");
async function permissionsForAddingAndDeleting(req, res, callbackFunction) {
    try {
        let user_type = req.params.user_type
        let receiver_type = req.params.receiver_type
        let userID = req.params.userID
        let receiverID = req.params.receiverID
        console.log(req.userData.user_type, user_type, req.userData.userID, userID)
        // Check both users exist
        let user
        if (user_type == 'EP') {
            user = await EPSQL.findByPk(req.params.userID)
        } else if (user_type == 'EPAU') {
            user = await EPAUSQL.findByPk(req.params.userID)

        } else if (user_type == 'ENPAU') {
            user = await ENPAUSQL.findByPk(req.params.userID)

        } else if (user_type == 'resident') {
            user = await ResidentSQL.findByPk(req.params.userID)
        } else {
            throw Error("Invalid user type")
            // return res.status(400).json({
            // success: false,
            // error: "Invalid user type"
            // })
        }
        if (!user) {
            throw Error("Unable to fetch userID: " + userID)
        }
        let receiver
        if (receiver_type == 'EP') {
            receiver = await EPSQL.findByPk(req.params.receiverID)

        } else if (receiver_type == 'EPAU') {
            receiver = await EPAUSQL.findByPk(req.params.receiverID)

        } else if (receiver_type == 'ENPAU') {
            receiver = await ENPAUSQL.findByPk(req.params.receiverID)

        } else if (receiver_type == 'resident') {
            receiver = await ResidentSQL.findByPk(req.params.receiverID)

        } else if (receiver_type == 'family_group') {
            receiver = await FamilyGroupSQL.findByPk(req.params.receiverID)

        } else {
            throw Error("Invalid receiver type")
            // return res.status(400).json({
            //     success: false,
            //     error: "Invalid friend type"
            // })
        }
        if (!receiver) {
            throw Error("Unable to fetch receiverID: " + receiverID)
        }
        // If for resident or ep, check that you are in charge of that person
        // These requests are done by person in charge
        if (user_type == 'EP' && req.userData.user_type == 'EPAUs') {
            if (user.EPControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user, receiver)
        } else if (user_type == 'resident' && req.userData.user_type == 'EPAUs') {
            console.log(user.ResidentControllerId, req.userData.userID)
            if (user.ResidentControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user, receiver)
        } /* else {
            return errors_list.unauthorized(res)
        } */

        // These requests are done by yourself
        else if (req.userData.user_type == user_type + 's' && req.userData.userID == userID) {
            await callbackFunction(user, receiver)
        } else {
            // return errors_list.unauthorized(res)
            throw Error("Unauthorized")
        }
    } catch (error) {
        console.log(error)
        throw error
    }


}
async function permissionsForSending(req, res, callbackFunction) {
    try {
        let user_type = req.params.user_type
        let userID = req.params.userID
        // Check both users exist
        let user
        if (user_type == 'EP') {
            user = await EPSQL.findByPk(req.params.userID)
        } else if (user_type == 'EPAU') {
            user = await EPAUSQL.findByPk(req.params.userID)

        } else if (user_type == 'ENPAU') {
            user = await ENPAUSQL.findByPk(req.params.userID)

        } else if (user_type == 'resident') {
            user = await ResidentSQL.findByPk(req.params.userID)
        } else {
            throw Error("Invalid user type")
            // return res.status(400).json({
            // success: false,
            // error: "Invalid user type"
            // })
        }
        if (!user) {
            throw Error("Unable to fetch userID: " + userID)
        }

        // If for resident or ep, check that you are in charge of that person
        // These requests are done by person in charge
        if (user_type == 'EP' && req.userData.user_type == 'EPAUs') {
            if (user.EPControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user)
        } else if (user_type == 'resident' && req.userData.user_type == 'EPAUs') {
            console.log(user.ResidentControllerId, req.userData.userID)
            if (user.ResidentControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user)
        } /* else {
            return errors_list.unauthorized(res)
        } */

        // These requests are done by yourself
        else if (req.userData.user_type == user_type + 's' && req.userData.userID == userID) {
            await callbackFunction(user)
        } else {
            console.log(req.userData.user_type)
            // return errors_list.unauthorized(res)
            throw Error("Unauthorized")
        }
    } catch (error) {
        console.log(error)
        throw error
    }


}
router.route('/:user_type/:userID/:receiver_type/:receiverID/:media_type/:mediaId/')
    .post(checkAuth, async function (req, res) {
        try {
            if(req.params.media_type==='video'){

            }else if(reqparams.media_type ==='photo'){
                
            }else{
                return res.status(400).json({
                    success:false,
                    error:"Invalid media_type"
                })
            }
            await permissionsForAddingAndDeleting(req, res, async (user,receiver) => {
                let relation
                if(req.params.receiver_type==='family_group'){
                    if(req.params.media_type==='video'){
                        relation = await media.sendVideoToFamilyGroup(user,receiver,req.params.mediaId)

                    }else if(reqparams.media_type ==='photo'){
                        relation = await media.sendPhotoToFamilyGroup(user,receiver,req.params.mediaId)

                    }
                }else{
                    if(req.params.media_type==='video'){
                        relation = await media.sendVideoToFriend(user,receiver,req.params.mediaId)

                    }else if(reqparams.media_type ==='photo'){
                       relation = await media.sendPhotoToFriend(user,receiver,req.params.mediaId)

                    }
                }
                return res.status(200).json({
                    success:true,
                    message:`Successfully sent ${media_type} to ${req.params.receiver_type}ID: ${req.params.receiverID}`,
                    relation:relation
                }) 

            })
            return res.status(201).json({
                success: true,
                message: `Successfully uploaded photo onto account for ${req.params.userID}`,
                relation: relation
            })
        } catch (error) {
            return errors_list.general(res, error);
        }

    })
router.route('/:user_type/:userID/send-photo')
    .post(checkAuth, extractFile, async function (req, res) {
        try {
            await permissionsForSending(req, res, async (user) => {
                await media.uploadPhoto(user, req.body, req.file.filename)
            })
            return res.status(201).json({
                success: true,
                message: `Successfully uploaded photo onto account for ${req.params.userID}`
            })
        } catch (error) {
            return errors_list.general(res, error);
        }

    })
    .delete(checkAuth, async function (req, res) {
        try {
            await permissionsForAddingAndDeleting(req, res, async (user, friend) => {
                // await user.removeFriend(friend)
                await friendHelper.removeFriend(user, friend)
            })
            return res.status(201).json({
                success: true,
                message: `Successfully remove friendship between ${req.params.userID} and ${req.params.friendID}`
            })
        } catch (error) {
            return errors_list.general(res, error);
        }

    })
router.route('/:user_type/:userID/send-video')
    .post(checkAuth, extractFile, async function (req, res) {
        try {
            await permissionsForSending(req, res, async (user) => {
                await media.uploadVideo(user, req.body, req.file.filename)
            })
            return res.status(201).json({
                success: true,
                message: `Successfully uploaded video onto account for ${req.params.userID}`
            })
        } catch (error) {
            return errors_list.general(res, error);
        }

    })
    .delete(checkAuth, async function (req, res) {
        try {
            await permissionsForAddingAndDeleting(req, res, async (user, friend) => {
                // await user.removeFriend(friend)
                await friendHelper.removeFriend(user, friend)
            })
            return res.status(201).json({
                success: true,
                message: `Successfully remove friendship between ${req.params.userID} and ${req.params.friendID}`
            })
        } catch (error) {
            return errors_list.general(res, error);
        }

    })

router.get('/photos/:photoID', checkAuth, async function (req, res) {
    try {
        const image = await media.getPhoto(req.params.photoID, req.userData.userID, req.userData.user_type)
        res.set({ 'Content-Type': 'image/jpg' }); // change mimetypes
        return res.status(201).send(image) //sendFile???
    } catch (error) {
        console.log(error)
        return errors_list.general(res, error);
    }
})
router.get('/videos/:videoID', checkAuth, function (req, res) {
    var file = path.resolve(__dirname, "win_20200624_10_11_20_pro-1593009834131.mp4");
    console.log(file)
    fs.stat(file, function (err, stats) {
        if (err) {
            if (err.code === 'ENOENT') {
                // 404 Error if file not found
                return res.sendStatus(404);
            }
            res.end(err);
        }
        var range = req.headers.range;
        if (!range) {
            // 416 Wrong range
            return res.sendStatus(416);
        }
        var positions = range.replace(/bytes=/, "").split("-");
        var start = parseInt(positions[0], 10);
        var total = stats.size;
        var end = positions[1] ? parseInt(positions[1], 10) : total - 1;
        var chunksize = (end - start) + 1;

        res.writeHead(206, {
            "Content-Range": "bytes " + start + "-" + end + "/" + total,
            "Accept-Ranges": "bytes",
            "Content-Length": chunksize,
            "Content-Type": "video/mp4"
        });

        var stream = fs.createReadStream(file, { start: start, end: end })
            .on("open", function () {
                stream.pipe(res);
            }).on("error", function (err) {
                res.end(err);
            });
    })
})
    // user_type is the receiver
    // friend_type is the sender
    router.put('/:user_type/:userID/:friend_type/:friendID/accept', checkAuth, async function (req, res) {
        try {
            await permissionsForAddingAndDeleting(req, res, async (user, friend) => {
                // await user.respondToAFriendRequest(friend, true)
                await friendHelper.respondToAFriendRequest(user, friend, true)
            })
            return res.status(201).json({
                success: true,
                message: `Successfully accepted friend request from ${req.params.friendID} to ${req.params.userID}`
            })
        } catch (error) {
            console.log(error)
            return errors_list.general(res, error);
        }
    })
    router.put('/:user_type/:userID/:friend_type/:friendID/reject', checkAuth, async function (req, res) {
        try {
            await permissionsForAddingAndDeleting(req, res, async (user, friend) => {
                // await user.respondToAFriendRequest(friend, false)
                await friendHelper.respondToAFriendRequest(user, friend, false)

            })
            return res.status(201).json({
                success: true,
                message: `Successfully rejected friend request from ${req.params.friendID} to ${req.params.userID}`
            })
        } catch (error) {
            console.log(error)

            return errors_list.general(res, error);
        }
    })
    router.put('/:user_type/:userID/:friend_type/:friendID/revoke', checkAuth, async function (req, res) {
        try {
            await permissionsForAddingAndDeleting(req, res, async (user, friend) => {
                // await user.revokeRequestSentTo(friend)
                await friendHelper.revokeRequestSentTo(friend, user)
            })
            return res.status(200).json({
                success: true,
                message: `Successfully revoked friend request from ${req.params.userID} to ${req.params.friendID}`
            })
        } catch (error) {
            console.log(error)

            return errors_list.general(res, error);
        }
    })
    module.exports = router;