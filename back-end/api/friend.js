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
const NotificationSQL = require('../sql/src/models/notification');
// Import helper function
const helper = require('../functions/helper');
const login = require('../controllers/login')
const edit_account = require('../controllers/edit_account')
const { Joi, celebrate } = require('celebrate');
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const SignupEditValidation = require('../request-schemas/accounts/signup_edit')
const errors_list = require('../controllers/errors');

async function permissionsForAddingAndDeleting(req, res, callbackFunction) {
    try {
        let user_type = req.params.user_type
        let friend_type = req.params.friend_type
        let userID = req.params.userID
        let friendID = req.params.friendID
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
        if(!user){
            throw Error("Unable to fetch userID: " + userID)
        }
        let friend
        if (friend_type == 'EP') {
            friend = await EPSQL.findByPk(req.params.friendID)

        } else if (friend_type == 'EPAU') {
            friend = await EPAUSQL.findByPk(req.params.friendID)

        } else if (friend_type == 'ENPAU') {
            friend = await ENPAUSQL.findByPk(req.params.friendID)

        } else if (friend_type == 'resident') {
            friend = await ResidentSQL.findByPk(req.params.friendID)

        } else {
            throw Error("Invalid friend type")
            // return res.status(400).json({
            //     success: false,
            //     error: "Invalid friend type"
            // })
        }
        if(!friend){
            throw Error("Unable to fetch friendID: " + friendID)
        }
        // If for resident or ep, check that you are in charge of that person
        // These requests are done by person in charge
        if (user_type == 'EP' && req.userData.user_type == 'EPAUs') {
            if (user.EPControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user, friend)
        } else if (user_type == 'resident' && req.userData.user_type == 'EPAUs') {
            console.log(user.ResidentControllerId, req.userData.userID)
            if (user.ResidentControllerId != req.userData.userID) {
                // return errors_list.unauthorized(res)
                throw Error("Unauthorized")
            }
            await callbackFunction(user, friend)
        } /* else {
            return errors_list.unauthorized(res)
        } */

        // These requests are done by yourself
        else if (req.userData.user_type == user_type+ 's' && req.userData.userID == userID ) {
            await callbackFunction(user, friend)
        } else {
            // return errors_list.unauthorized(res)
            throw Error("Unauthorized")
        }
    }catch(error){
        console.log(error)
        throw error
    }


}
router.route('/:user_type/:userID/:friend_type/:friendID')
    .post(checkAuth, async function (req, res) {
        try {
            await permissionsForAddingAndDeleting(req, res, async (user, friend) => {
                await friendHelper.sendFriendRequestTo(user,friend)
                // await user.sendFriendRequestTo(friend)
            })
            return res.status(201).json({
                success: true,
                message: `Successfully sent friend request from ${req.params.userID} to ${req.params.friendID}`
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

// user_type is the receiver
// friend_type is the sender
router.put('/:user_type/:userID/:friend_type/:friendID/accept', checkAuth, async function (req, res) {
    try {
        await permissionsForAddingAndDeleting(req, res, async (user, friend) => {
            // await user.respondToAFriendRequest(friend, true)
            await friendHelper.respondToAFriendRequest(user,friend,true)
        })

        //send a notification to the requestee
        await NotificationSQL.create({
            userType: req.params.friend_type,
            userId: req.params.friendID,

            hasLinkedRequest: true,    
            requestType: 'friend',          
            
            senderType: req.params.user_type,           //friend request notifs: who the request is from
            senderId: req.params.userID,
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
            await friendHelper.respondToAFriendRequest(user,friend,false)
        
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