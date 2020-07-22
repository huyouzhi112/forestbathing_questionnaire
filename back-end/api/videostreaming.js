"use strict";

const Sequelize = require('sequelize');
const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');

//connections to database
const AffiliationDB = require('../models/affiliation');
const StaffDB = require('../models/user_models/staff');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin');
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation');
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident');
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user');
const StaffSQL = require('../sql/src/models/long_term_care_models/staff');
const EPSQL = require('../sql/src/models/external_player');
const CentivizerPeopleSQL = require('../sql/src/models/centivizer_people');
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user');


const AffiliationUnitSQL = require('../sql/src/models/long_term_care_models/affiliation_unit');
const AffiliationUnitHistorySQL = require('../sql/src/models/long_term_care_models/affiliation_unit_history');
const ExternalUnitSQL = require('../sql/src/models/external_unit');
const ExternalUnitHistorySQL = require('../sql/src/models/external_unit_history');

const helper = require('../functions/helper');
const { Joi, celebrate } = require('celebrate');
const errors_list = require('../controllers/errors');
const SignupEditValidation = require('../request-schemas/accounts/signup_edit');
const global = require('../controllers/globals');

const redis = require('../redis/connection')
const util = require('util');
const redis_hmget = util.promisify(redis.hmget).bind(redis);
const redis_hget = util.promisify(redis.hget).bind(redis);
const redis_zadd = util.promisify(redis.zadd).bind(redis);
const redis_zrem = util.promisify(redis.zrem).bind(redis);
const redis_hset = util.promisify(redis.hset).bind(redis);
const redis_hgetall = util.promisify(redis.hgetall).bind(redis);
const redis_exists = util.promisify(redis.exists).bind(redis);
const redis_zrange = util.promisify(redis.zrange).bind(redis);
const videoStreamKeys = ['userId','user_type','isOnline','inCall','personCallingId','personCallingType','start_time','socketId']

function doNotAllowUnauthorized(req, res, next) {
    try {
        if (req.userData.user_type == "Unauthorized") {
            return res.status(401).json({ success: false, error: "Unauthorized" })
        }
        next()
    } catch (e) {
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }

}

// Change your status    
router.put('/online-status', checkAuth, doNotAllowUnauthorized, async function (req, res) {
    try{
        const session = await redis_hgetall(`session_${req.userData.user_type}_${req.userData.userID}`)
        if(!session){
            throw Error("You must login/initiate a session")
        }
        await redis_hset([`session_${req.userData.user_type}_${req.userData.userID}`,"last_seen",Date.now()])
        return res.status(200).json({
            success: true,
            message: "Successfully updated online-status"
        })
    }catch(e){
        console.log(e)
        return res.status(500).json({
            success: false,
            error: e.message
        }) 
    }
})

function convertCallRequestsToObject(callRequests){
    let final = []
    for(let i = 0;i<callRequests.length;i=i+2){
        final.push({
            usertype_id:callRequests[i],
            dateRequested:callRequests[i+1]
        })
    }
    return final
}
router.get('/session/:user_type/:userId',checkAuth,doNotAllowUnauthorized,async function(req,res){
    try{
        if(req.userData.user_type!=global.system){
            return res.status(401).json({success:false, error:"Unauthorized"})
        }
        const session = await redis_hgetall(`session_${req.params.user_type}_${req.params.userId}`)
        if(!session){
            throw Error(`UserID: ${req.params.userId} has not logged in/initiated a session`)
        }
        let callReqs = await redis_zrange(`call_requests_${req.params.user_type}_${req.params.userId}`, 0, -1,"WITHSCORES")
        callReqs = convertCallRequestsToObject(callReqs)
        return res.status(200).json({
            success: true,
            session: session,
            callRequests: callReqs
        })
    }catch(e){
        console.log(e)
        return res.status(500).json({
            success: false,
            error: e.message
        }) 
    }

})

// Get your friends with their online
router.get('/multiple-online-status', checkAuth, doNotAllowUnauthorized, async function (req, res) {
    try{
        //get if each of them are online
        req.body.users.forEach( (friend)=>{ 
            results.push(redis_hget(`session_${friend.user_type}_${friend.id}`, 'last_seen'));
        });

        //return format: [{id, last_seen}]
        Promise.all(results).then( (values)=>{
            let stats = [];
            for(let i = 0; i < values.length; i++){
                stats.push({
                    userId: req.body.users[i].id,
                    last_seen: values[i],
                });
            }
            return res.status(200).json({
                success: true,
                online_users: stats,
            });
        });
    }catch(e){
        return res.status(500).json({
            success: false,
            error: e.message
        }) 
    }
})

// Send a call request
router.post('/call-request/:receiver_type/:receiver_id', checkAuth, doNotAllowUnauthorized, async function (req, res) {
    try{
        // Check if session exists for both people 
        const receiver_suffix = `${req.params.receiver_type}_${req.params.receiver_id}`
        const receiver_session_exists = await redis_exists("session_" +receiver_suffix)
        if(!receiver_session_exists){
            throw Error("Receiver has not started session")
        }
        const sender_suffix = `${req.userData.user_type}_${req.userData.userID}`
        const sender_session_exists = await redis_exists("session_" + sender_suffix)
        if(!sender_session_exists){
            throw Error("Sender has not started session")
        }
        // Check if they are friends
        
        // Send request
        await redis_zadd("call_requests_" + receiver_suffix,Date.now(), sender_suffix)
        // Update last seen
        await redis_hset([`session_${req.userData.user_type}_${req.userData.userID}`,"last_seen",Date.now()])
        return res.status(200).json({
            success:true,
            message:"Successfully sent call request to userID: " + req.params.receiver_id
        })
    }catch(e){
        console.log(e);
        return res.status(500).json({
            success: false,
            error: e.message
        }) 
    }
})
// Get your call requests 
router.get('/call-request', checkAuth, doNotAllowUnauthorized, async function (req, res) {
    try{
        const sender_suffix = `${req.userData.user_type}_${req.userData.userID}`
        const sender_session_exists = await redis_exists("session_" + sender_suffix)
        if(!sender_session_exists){
            throw Error("Sender has not started session")
        }
        let callRequests = await redis_zrange("call_requests_" + sender_suffix, 0, -1,"WITHSCORES")
        callRequests = convertCallRequestsToObject(callRequests)
        if(!callRequests){
            throw Error("No Call Requests")
        }
        return res.status(200).json({
            success:true,
            callRequests:callRequests
        })
    }catch(e){
        return res.status(500).json({
            success: false,
            error: e.message
        }) 
    }
})
router.put('/accept-call-request/:senderType/:senderID', checkAuth, doNotAllowUnauthorized, async function (req, res){
    try{
        //check that both users have sessions
        const user_suffix = `${req.userData.user_type}_${req.userData.userID}`
        const user_session_exists = await redis_exists("session_" + user_suffix)
        if(!user_session_exists){
            throw Error("User has not started session")
        }
        const sender_suffix = `${req.params.senderType}_${req.params.senderID}`
        const sender_session_exists = await redis_exists("session_" + sender_suffix)
        if(!sender_session_exists){
            throw Error("Sender has not started session")
        }

        //check if the request exists and remove it
        let result = await redis_zrem("call_requests_" + user_suffix, sender_suffix);
        if(result === 0){
            throw Error("Request not found")
        }

        //set fields to reflect call status //skip socketID for now
        let requests = [];

        //user side
        requests.push(redis_hset([`session_${user_suffix}`,"last_seen", Date.now()])); 
        requests.push(redis_hset([`session_${user_suffix}`,"inCall", "true"]));
        requests.push(redis_hset([`session_${user_suffix}`,"personCallingId", req.params.senderID]));
        requests.push(redis_hset([`session_${user_suffix}`,"personCallingType", req.params.senderType]));

        //sender side
        requests.push(redis_hset([`session_${sender_suffix}`,"last_seen", Date.now()])); 
        requests.push(redis_hset([`session_${sender_suffix}`,"inCall", "true"]));
        requests.push(redis_hset([`session_${sender_suffix}`,"personCallingId", req.userData.userID]));
        requests.push(redis_hset([`session_${sender_suffix}`,"personCallingType", req.userData.user_type]));

        Promise.all(requests).then( (values)=>{
            return res.status(200).json({
                success: true,
                message: 'Successfully accepted call request from ' + req.params.senderID,
            });
        });
        
    }catch(e){
        return res.status(500).json({
            success: false,
            error: e.message
        }) 
    }
});

async function fetchUser(userId, userType) {
    try {
        let user

        if (userType === global.EP) {
            user = await EPSQL.findByPk(userId);

        } else if (userType === global.EPAU) {
            user = await EPAUSQL.findByPk(userId);

        } else if (userType === global.ENPAU) {
            user = await ENPAUSQL.findByPk(userId);

        } else if (userType === global.resident) {
            user = await ResidentSQL.findByPk(userId);

        } else if (userType === global.admin) {
            user = await AdminSQL.findByPk(userId);

        } else if (userType === global.staff) {
            user = await StaffSQL.findByPk(userId);

        } else if (userType === global.system) {
            user = await SystemSQL.findByPk(userId);

        } else {
            console.log(userType)
            throw Error("Invalid user type")
        }
        if (!user) {
            throw Error("Unable to fetch userID: " + userId)
        }
        return user
    } catch (e) {
        throw e
    }

}
module.exports = router