"use strict";

const Sequelize = require('sequelize');
const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');

//connections to database
const AdminSQL = require('../sql/src/models/long_term_care_models/admin');
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation');
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident');
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user');
const StaffSQL = require('../sql/src/models/long_term_care_models/staff');
const EPSQL = require('../sql/src/models/external_player');
const CentivizerPeopleSQL = require('../sql/src/models/centivizerpeople');
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user');

const friendHelper = require('../controllers/friend')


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
const redis_del = util.promisify(redis.del).bind(redis);
const videoStreamingHelper = require('../controllers/videostreaming')
function onlyAllowSystem(req, res, next) {
    try {
        console.log(req.userData)
        if (req.userData.user_type != global.system) {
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
async function determineIfUserIsOnline(userId,user_type){
    try{
        const session = await redis_hgetall(`session_${user_type}_${userId}`)
        if (!session) {
            throw Error("Doesn't exist")
        }
        const socketId = await redis_hget(`session_${user_type}_${userId}`,'socketId')
        if(socketId === 'null'){
            return false
        }else{
            return true
        }
    }catch(e){
        throw e
    }

}
async function fetchUser(userType,userId) {
    try {
        let user

        console.log(userType)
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

        } else {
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

// Change status    
router.put('/online-status/:user_type/:userId', checkAuth, onlyAllowSystem, async function (req, res) {
    try {
        const session = await redis_hgetall(`session_${req.params.user_type}_${req.params.userId}`)
        if (!session) {
            return res.status(404).json({
                success: false,
                error: `Unable to fetch UserID: ${req.params.userId}`
            })
        }
        await redis_hset(`session_${req.params.user_type}_${req.params.userId}`, ["last_seen", Date.now()])
        return res.status(200).json({
            success: true,
            message: "Successfully updated online-status"
        })
    } catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
})

// Change socket    
router.put('/update-socketId/:socketId/:user_type/:userId', checkAuth, onlyAllowSystem, async function (req, res) {
    try {
        const session = await redis_hgetall(`session_${req.params.user_type}_${req.params.userId}`)
        if (!session) {
            return res.status(404).json({
                success: false,
                error: `Unable to fetch UserID: ${req.params.userId}`
            })
        }
        await redis_hset([`session_${req.params.user_type}_${req.params.userId}`, "socketId", req.params.socketId])
        await redis_hset(`session_${req.params.user_type}_${req.params.userId}`, ["last_seen", Date.now()])
        return res.status(200).json({
            success: true,
            message: "Successfully updated socket ID"
        })
    } catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
})
router.put('/disconnect-socketId/:user_type/:userId', checkAuth, onlyAllowSystem, async function (req, res) {
    try {
        await videoStreamingHelper.clearSession(req.params.userId, req.params.user_type)
        return res.status(200).json({
            success: true,
            message: "Successfully disconnected socketId"
        })
    } catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
})
function convertCallRequestsToObject(callRequests) {
    let final = []
    for (let i = 0; i < callRequests.length; i = i + 2) {
        final.push({
            user_type: callRequests[i].split('_')[0],            
            userId: callRequests[i].split('_')[1],            
            dateRequested: callRequests[i + 1]
        })
    }
    return final
}
router.get('/profiles-online', checkAuth, onlyAllowSystem, async function(req,res){
    try {
        const residents = await ResidentSQL.findAll({attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } })
        const eps = await EPSQL.findAll({attributes: { exclude: ['createdAt', 'updatedAt', 'salt', 'saltedHash'] } })
        let rpromises = []
        let epromises = []
        residents.forEach((r)=>{
            rpromises.push(redis_hgetall(`session_${r.user_type}_${r.id}`))
        })
        eps.forEach((e)=>{
            epromises.push(redis_hgetall(`session_${e.user_type}_${e.id}`))
        })
        
        let rSocketIds = await Promise.all(rpromises)
        let eSocketIds = await Promise.all(epromises)
        let onlineContacts = []
        rSocketIds.forEach((r,i)=>{
            if(r.socketId != 'null'){
                let inCall = false
                if (r.inCall == 'true'){
                    inCall = true
                }
                onlineContacts.push({
                    profile: residents[i],
                    inCall: inCall
                })
            }
        })
        eSocketIds.forEach((r,i)=>{
            if(r.socketId != 'null'){
                let inCall = false
                if (r.inCall == 'true'){
                    inCall = true
                }
                onlineContacts.push({
                    profile: eps[i],
                    inCall: inCall
                })
            }
        })
        return res.status(200).json({
            success: true,
            onlineContacts: onlineContacts,
        })
    } catch (e) {
        console.log(e.message)
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
})
router.get('/contacts-online/:user_type/:userId', checkAuth, onlyAllowSystem, async function(req,res){
    try {
        const session = await redis_hgetall(`session_${req.params.user_type}_${req.params.userId}`)
        if (!session) {
            return res.status(404).json({
                success: false,
                error: `Unable to fetch UserID: ${req.params.userId}`
            })
        }
        let user = await fetchUser(req.params.user_type, req.params.userId)
        let friends = await friendHelper.getAllFriends(user)
        let onlineFriends = []
        let onlineController = null
        let onlineProfiles = []
        let promises = [] 
		friends.forEach(async (f)=>{
            promises.push(determineIfUserIsOnline(f.friend.id,f.friend.user_type))
        })
        let fp = await Promise.all(promises)
        fp.forEach((tf, i)=>{
            if(tf){
                onlineFriends.push(friends[i].friend)
            }
        })
		if (req.params.user_type == global.EPAU){
            const residentProfiles = await user.getResidents();
            const epProfiles = await user.getEPs();
            promises = []
			residentProfiles.forEach(async (p)=>{
                promises.push(determineIfUserIsOnline(p.id,global.resident))

			})
            let rp = await Promise.all(promises)
            rp.forEach((tf, i)=>{
                if(tf){
                    onlineFriends.push(residentProfiles[i])
                }
            })
            promises = []
            epProfiles.forEach(async (p)=>{
                promises.push(determineIfUserIsOnline(p.id,global.EP))
            })
            let ep = await Promise.all(promises)
            ep.forEach((tf,i)=>{
                if(tf){
                    onlineFriends.push(epProfiles[i])
                }
            })
		}else if (req.params.user_type == global.EP){
            let tf = await determineIfUserIsOnline(user.EPControllerId,global.EPAU)
            if(tf){
				const controller = await EPAUSQL.findByPk(user.EPControllerId)
				onlineController = controller
				// io.to(user.EPControllerId).emit('friend_login',decodedToken)

			}
		}else if (req.params.user_type == global.resident){
            let tf = await determineIfUserIsOnline(user.ResidentControllerId,global.EPAU)
            if(tf){
				const controller = await EPAUSQL.findByPk(user.ResidentControllerId)
				onlineContacts = controller
				// io.to(user.ResidentControllerId).emit('friend_login',decodedToken)

			}
		}
        return res.status(200).json({
            success: true,
            onlineFriends: onlineFriends,
            onlineController: onlineController,
            onlineProfiles: onlineProfiles,
        })
    } catch (e) {
        console.log(e.message)
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
})
router.get('/session/:user_type/:userId', checkAuth, onlyAllowSystem, async function (req, res) {
    try {
        const session = await redis_hgetall(`session_${req.params.user_type}_${req.params.userId}`)
        if (!session) {
            return res.status(404).json({
                success: false,
                error: `Unable to fetch UserID: ${req.params.userId}`
            })
        }
        let receivedCallReqs = await redis_zrange(`received_call_requests_${req.params.user_type}_${req.params.userId}`, 0, -1, "WITHSCORES")
        receivedCallReqs = convertCallRequestsToObject(receivedCallReqs)
        let sentCallReqs = await redis_zrange(`sent_call_requests_${req.params.user_type}_${req.params.userId}`, 0, -1, "WITHSCORES")
        sentCallReqs = convertCallRequestsToObject(sentCallReqs)
        return res.status(200).json({
            success: true,
            session: session,
            receivedCallRequests: receivedCallReqs,
            sentCallRequests: sentCallReqs
        })
    } catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }

})
router.get('/online-status/:user_type/:userId', checkAuth, async function (req, res) {
    try {
        const session = await redis_hgetall(`session_${req.params.user_type}_${req.params.userId}`)
        if (!session) {
            return res.status(404).json({
                success: false,
                error: `Unable to fetch UserID: ${req.params.userId}`
            })
        }
        let online =true
        if(session.socketId =='null'){
            online = false
        }
        return res.status(200).json({
            success: true,
            online: online,
        })
    } catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }

})

// Send a call request
router.post('/send-call-request/:requestor_type/:requestor_id/:receiver_type/:receiver_id', checkAuth, onlyAllowSystem, async function (req, res) {
    try {
        // Check if session exists for both people 
        const receiver_suffix = `${req.params.receiver_type}_${req.params.receiver_id}`
        const receiver_session_exists = await redis_exists("session_" + receiver_suffix)
        if (!receiver_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch receiver'
            })
        }
        const requestor_suffix = `${req.params.requestor_type}_${req.params.requestor_id}`
        const requestor_session_exists = await redis_exists("session_" + requestor_suffix)
        if (!requestor_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch requestor'
            })
        }
        // Check if they are friends
        // Check if the receiver and requestor have a call request between each other
        const receiverRCRs = await redis_zrange("received_call_requests_" + receiver_suffix, 0, -1)
        let canSend = true
        receiverRCRs.forEach((r) => {
            if (r == requestor_suffix) {
                canSend = false
            }
        })
        const requestorRCRs = await redis_zrange("received_call_requests_" + requestor_suffix, 0, -1)
        requestorRCRs.forEach((r) => {
            if (r == receiver_suffix) {
                canSend = false
            }
        })
        if (!canSend) {
            return res.status(400).json({
                success: false,
                error: "UserID: " + req.params.receiver_id + " and " + req.params.requestor_id + " already have a call request between each other"
            })
        }
        const receiverSCRs = await redis_zrange("sent_call_requests_" + receiver_suffix, 0, -1)
        receiverSCRs.forEach((r) => {
            if (r == requestor_suffix) {
                canSend = false
            }
        })
        const requestorSCRs = await redis_zrange("sent_call_requests_" + requestor_suffix, 0, -1)
        requestorSCRs.forEach((r) => {
            if (r == receiver_suffix) {
                canSend = false
            }
        })
        if (!canSend) {
            return res.status(400).json({
                success: false,
                error: "UserID: " + req.params.receiver_id + " and " + req.params.requestor_id + " already have a call request between each other"
            })
        }
        // Send request
        await redis_zadd("received_call_requests_" + receiver_suffix, Date.now(), requestor_suffix)
        await redis_zadd("sent_call_requests_" + requestor_suffix, Date.now(), receiver_suffix)
        await redis_hset(`session_${requestor_suffix}`, ["last_seen", Date.now()])

        return res.status(200).json({
            success: true,
            message: "Successfully sent call request to userID: " + req.params.receiver_id
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
})

// Revoke call request
router.delete('/revoke-call-request/:requestor_type/:requestor_id/:receiver_type/:receiver_id', checkAuth, onlyAllowSystem, async function (req, res) {
    try {
        // Check if session exists for both people 
        const receiver_suffix = `${req.params.receiver_type}_${req.params.receiver_id}`
        const receiver_session_exists = await redis_exists("session_" + receiver_suffix)
        if (!receiver_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch receiver'
            })
        }
        const requestor_suffix = `${req.params.requestor_type}_${req.params.requestor_id}`
        const requestor_session_exists = await redis_exists("session_" + requestor_suffix)
        if (!requestor_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch requestor'
            })
        }
        // Check if they are friends
        //check if the request exists and remove it
        let receiverResult = await redis_zrem("received_call_requests_" + receiver_suffix, requestor_suffix);
        if (!receiverResult) {
            return res.status(400).json({
                success: false,
                error:`UserId ${req.params.requestor_id} has not sent a call request to userId ${req.params.receiver_id}`
            })
        }
        let requestorResult = await redis_zrem("sent_call_requests_" + requestor_suffix, receiver_suffix);
        if (!requestorResult) {
            console.log("Critical error: accept call request")
            return res.status(400).json({
                success: false,
                error:`UserId ${req.params.receiver_id} has not received a call request from userId ${req.params.requestor_id}. Memory is corrupt. Please contact the team.`
            })
        }
        /*         let canRevoke = false
        const receiverRCRs = await redis_zrange("received_call_requests_" + receiver_suffix, 0, -1)
        receiverRCRs.forEach((r) => {
            if (r == requestor_suffix) {
                canRevoke = true
            }
        })
        if (!canRevoke) {
            return res.status(400).json({
                success: false,
                error: "UserID: " + req.params.receiver_id + " has not received a call request from " + req.params.requestor_id
            })
        }

        // Revoke request
        await redis_zrem("received_call_requests_" + receiver_suffix, requestor_suffix)
        await redis_zrem("received_call_requests_" + requestor_suffix, receiver_suffix)
        */
        await redis_hset(`session_${requestor_suffix}`, ["last_seen", Date.now()])

        return res.status(200).json({
            success: true,
            message: "Successfully revoked call request to userID: " + req.params.receiver_id
        })
    } catch (e) {
        console.log(e);
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
})

router.put('/accept-call-request/:requestor_type/:requestor_id/:receiver_type/:receiver_id', checkAuth, onlyAllowSystem, async function (req, res) {
    try {
        //check that both users have sessions
        const requestor_suffix = `${req.params.requestor_type}_${req.params.requestor_id}`
        const requestor_session_exists = await redis_hgetall("session_" + requestor_suffix)
        console.log(requestor_session_exists)
        if (!requestor_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch requestor'
            })
        }
        if (requestor_session_exists.inCall == 'true') {
            throw Error("Requestor is already within a call")
        }
        const receiver_suffix = `${req.params.receiver_type}_${req.params.receiver_id}`
        const receiver_session_exists = await redis_hgetall("session_" + receiver_suffix)
        if (!receiver_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch receiver'
            })
        }
        if (receiver_session_exists.inCall == 'true') {
            throw Error("Receiver is already within a call")
        }
        //check if the request exists and remove it
        let receiverResult = await redis_zrem("received_call_requests_" + receiver_suffix, requestor_suffix);
        if (!receiverResult) {
            return res.status(400).json({
                success: false,
                error:`UserId ${req.params.requestor_id} has not sent a call request to userId ${req.params.receiver_id}`
            })
        }
        let requestorResult = await redis_zrem("sent_call_requests_" + requestor_suffix, receiver_suffix);
        if (!requestorResult) {
            console.log("Critical error: accept call request")
            return res.status(400).json({
                success: false,
                error:`UserId ${req.params.receiver_id} has not received a call request from userId ${req.params.requestor_id}. Memory is corrupt. Please contact the team.`
            })
        }
        //set fields to reflect call status //skip socketID for now
        let requests = [];

        //requestor side
        requests.push(redis_hset([`session_${requestor_suffix}`, "last_seen", Date.now()]));
        requests.push(redis_hset([`session_${requestor_suffix}`, "inCall", "true"]));
        requests.push(redis_hset([`session_${requestor_suffix}`, "personCallingId", req.params.receiver_id]));
        requests.push(redis_hset([`session_${requestor_suffix}`, "personCallingType", req.params.receiver_type]));

        //receiver side
        requests.push(redis_hset([`session_${receiver_suffix}`, "last_seen", Date.now()]));
        requests.push(redis_hset([`session_${receiver_suffix}`, "inCall", "true"]));
        requests.push(redis_hset([`session_${receiver_suffix}`, "personCallingId", req.params.requestor_id]));
        requests.push(redis_hset([`session_${receiver_suffix}`, "personCallingType", req.params.requestor_type]));

        Promise.all(requests).then((values) => {
            return res.status(200).json({
                success: true,
                message: 'Successfully accepted call request from ' + req.params.requestor_id,
            });
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
});

router.put('/reject-call-request/:requestor_type/:requestor_id/:receiver_type/:receiver_id', checkAuth, onlyAllowSystem, async function (req, res) {
    try {
        //check that both users have sessions
        const requestor_suffix = `${req.params.requestor_type}_${req.params.requestor_id}`
        const requestor_session_exists = await redis_exists("session_" + requestor_suffix)
        if (!requestor_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch requestor'
            })
        }
        const receiver_suffix = `${req.params.receiver_type}_${req.params.receiver_id}`
        const receiver_session_exists = await redis_exists("session_" + receiver_suffix)
        if (!receiver_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch receiver'
            })
        }

        //check if the request exists and remove it
        let receiverResult = await redis_zrem("received_call_requests_" + receiver_suffix, requestor_suffix);
        if (!receiverResult) {
            return res.status(400).json({
                success: false,
                error:`UserId ${req.params.requestor_id} has not sent a call request to userId ${req.params.receiver_id}`
            })
        }
        let requestorResult = await redis_zrem("sent_call_requests_" + requestor_suffix, receiver_suffix);
        if (!requestorResult) {
            console.log("Critical error: accept call request")
            return res.status(400).json({
                success: false,
                error:`UserId ${req.params.receiver_id} has not received a call request from userId ${req.params.requestor_id}. Memory is corrupt. Please contact the team.`
            })
        }
        await redis_hset(`session_${receiver_suffix}`, ["last_seen", Date.now()])

        return res.status(200).json({
            success: true,
            message: 'Successfully rejected call request from ' + req.params.requestor_id,
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
});

router.put('/end-call/:requestor_type/:requestor_id/:receiver_type/:receiver_id', checkAuth, onlyAllowSystem, async function (req, res) {
    try {
        //check that both users have sessions
        const requestor_suffix = `${req.params.requestor_type}_${req.params.requestor_id}`
        const requestor_session_exists = await redis_hgetall("session_" + requestor_suffix)
        if (!requestor_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch requestor'
            })
        }
        const receiver_suffix = `${req.params.receiver_type}_${req.params.receiver_id}`
        const receiver_session_exists = await redis_hgetall("session_" + receiver_suffix)
        if (!receiver_session_exists) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch receiver'
            })
        }
        let canEndCall = true

        if (requestor_session_exists.inCall == 'true'
            && requestor_session_exists.personCallingId == req.params.receiver_id
            && requestor_session_exists.personCallingType == req.params.receiver_type) {

        } else {
            canEndCall = false
        }
        if (receiver_session_exists.inCall == 'true'
            && receiver_session_exists.personCallingId == req.params.requestor_id
            && receiver_session_exists.personCallingType == req.params.requestor_type) {

        } else {
            canEndCall = false
        }
        if (!canEndCall) {
            return res.status(400).json({
                success: false,
                error: "These two people are not in a call with each other"
            })
        }
        let requests = []
        //requestor side
        requests.push(redis_hset([`session_${requestor_suffix}`, "last_seen", Date.now()]));
        requests.push(redis_hset([`session_${requestor_suffix}`, "inCall", "false"]));
        requests.push(redis_hset([`session_${requestor_suffix}`, "personCallingId", 'null']));
        requests.push(redis_hset([`session_${requestor_suffix}`, "personCallingType", 'null']));

        //receiver side
        requests.push(redis_hset([`session_${receiver_suffix}`, "last_seen", Date.now()]));
        requests.push(redis_hset([`session_${receiver_suffix}`, "inCall", "false"]));
        requests.push(redis_hset([`session_${receiver_suffix}`, "personCallingId", 'null']));
        requests.push(redis_hset([`session_${receiver_suffix}`, "personCallingType", 'null']));

        return res.status(200).json({
            success: true,
            message: 'Successfully ended call between from ' + req.params.requestor_id + " and " + req.params.receiver_id,
        });

    } catch (e) {
        return res.status(500).json({
            success: false,
            error: e.message
        })
    }
});

/* // Get your call requests 
router.get('/call-request', checkAuth, onlyAllowSystem, async function (req, res) {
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
}) */
/* // Get your friends with their online
router.get('/multiple-online-status', checkAuth, onlyAllowSystem, async function (req, res) {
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
}) */
module.exports = router