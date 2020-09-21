"use strict";

const express = require('express');
const router = express.Router();
const logger = require('../../logger')
// Connect to database
const SessionDB = require('../../sql/src/models/session_models/Cognitive_Centivizer/cognitive_centivizer');
const CognitiveFridayDB = require('../../models/cognitivecentivizerfriday');
const CognitiveFRMIDB = require('../../models/cognitivecentivizerfmri');

const ResidentDB = require('../../models/user_models/resident');
const UserDB = require('../../models/user_models/user');
const GroupDB = require('../../models/group');
const session = require('../../controllers/session')
// helper function
const logging = require('../../controllers/logging')
const helper = require('../../functions/helper')
const getIpAddress = require("../../controllers/getIPaddress")

const tag_me_again = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme-again")
const tag_me_again_trials = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme-again-trials")
const tag_me_again_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme-again-interactions")
const tag_me_again_misses = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme-again-misses")

const tag_me_bigger = require("../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme-bigger")
const tag_me_bigger_trials = require("../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme-bigger-trials")
const tag_me_bigger_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme-bigger-interactions")
const tag_me_bigger_misses = require("../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme-bigger-misses")

const tag_me_switch = require("../../sql/src/models/cognitive_centivizer_research/games/switch/tagme-switch")
const tag_me_switch_trials = require("../../sql/src/models/cognitive_centivizer_research/games/switch/tagme-switch-trials")
const tag_me_switch_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/switch/tagme-switch-interactions")
const tag_me_switch_misses = require("../../sql/src/models/cognitive_centivizer_research/games/switch/tagme-switch-misses")

const tag_me_where = require("../../sql/src/models/cognitive_centivizer_research/games/where/tagme-where")
const tag_me_where_trials = require("../../sql/src/models/cognitive_centivizer_research/games/where/tagme-where-trials")
const tag_me_where_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/where/tagme-where-interactions")
const tag_me_where_misses = require("../../sql/src/models/cognitive_centivizer_research/games/where/tagme-where-misses")

const tag_me_quick = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme-quick")
const tag_me_quick_trials = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme-quick-trials")
const tag_me_quick_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme-quick-interactions")
const tag_me_quick_misses = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme-quick-misses")

const tag_me_same = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme-same")
const tag_me_same_trials = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme-same-trials")
const tag_me_same_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme-same-interactions")
const tag_me_same_misses = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme-same-misses")

const tag_me_only = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme-only")
const tag_me_only_trials = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme-only-trials")
const tag_me_only_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme-only-interactions")
const tag_me_only_misses = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme-only-misses")
// Routing
router.route('/')
    //get all sessions
    .get(function (req, res) {
        session.getAllSessions(req, res, SessionDB);
    })
    // post a session
    .post(async function (req, res) {
        // //console.log(req.body);
        // const ifExists = await LogDB.findOne({ datetime: req.body.datetime })
        // if (ifExists) {
        // } else {
        //     await LogDB.create({ datetime: req.body.datetime, activity: "Cognitive Centivizer", log: req.body })
        // }
        if (req.userData.user_type === 'Resident') {
            try {
                const resident = await ResidentDB.findById(req.userData.userID)
                if (!resident) {
                    return res.stauts(404).json({
                        success: false,
                        error: "Unable to fetch residentID" + req.userData.userID
                    })
                }
                const session = await SessionDB.create({
                    user_id: req.userData.userID,
                    affiliation_id: resident.affiliation_id,
                    group_ids: resident.group_ids,
                    age: req.body.age,
                    datetime: req.body.datetime || '',
                    gameID: req.body.gameID,
                    interactions: req.body.interactions,
                    gameVersion: "Cognitive Centivizer",
                    birth_date: resident.birth_date || '',
                    gender: resident.gender || '',
                    education: resident.education || '',
                    country: resident.country || '',
                    activity: 'Cognitive Centivizer',

                    finalScore: req.body.interactions[req.body.interactions.length - 1] || 0,
                    ip_address: getIpAddress.getIp(req) || "No where"
                })
                await ResidentDB.findByIdAndUpdate(resident._id, { $push: { "session_ids.cognitive_centivizer": session._id } })
                return res.status(201).json({
                    success: true,
                    message: "Sucessfully created and added session to resident account"
                })
            } catch (err) {
                //console.log(err);
                return res.status(err.status || 500).json({ err: err.message });
            }

            // let res_body = {};
            // SessionDB.create({
            //     user_id: req.userData.userID,
            //     affiliation_id:null,
            //     group_ids:[],
            //     datetime: req.body.datetime||'',
            //     gameID: req.body.gameID,
            //     interactions:req.body.interactions
            // })
            // .then(session => {
            //     res_body['message'] = 'Session created successfully';
            //     res_body['session_id'] = session._id;
            //     return (ResidentDB.findById(req.userData.userID) );
            // })
            // .then(resident => {
            //     if(!resident){
            //         const err = new Error('Unable to fetch residentID: ' + req.userData.userID);
            //         err.status = 404;
            //         throw err;
            //     }
            //     resident.session_ids.cognitive_centivizer.push(res_body['session_id']);
            //     return resident.save();
            // })
            // .then(resident => {
            //     if (!resident) {
            //         res_body['resident'] = 'Unable to update new session to resident ID: ' + req.userData.userID;
            //     } else {
            //         res_body['resident'] = 'New session added successfully';
            //     }
            //     return res.status(201).json(res_body);
            // })
            // .catch(err => {
            //     //console.log(err);
            //     return res.status(500).json({
            //         error: err
            //     });
            // });
        } else {
            return res.status(401).json({ error: 'Unauthorized' });
        }
    })

// This route will be for only research studies
router.post('/braintagger', async function (req, res) {
    logger.debug("POST /braintagger")
    logger.debug(req)
    try {
        let data = req.body
        let DB, trialDB, interactionDB, missDB;
        let preData = {
            studyId: data.studyId,
            sessionNumber: data.sessionNum,
            blockNumber: data.blockNum,
            orderNumber: data.orderNum,
            name: data.name,
            numHoles: data.numHoles,
            numRows: data.numRows,
            moleDuration: data.moleDuration,
            moleInterval: data.moleInterval,
            cryDuration: data.cryDuration,
            holeLayout: JSON.stringify(data.holeLayout),
            // trials:data.,
            // interactions:data.,
            // missed:data.,
            startTime: data.startTime,
            endTime: data.endTime,
            finalScore: data.finalScore,
        }
        if (preData.name == "TagMeQuick") {
            preData.totalTrials = data.totalTrials

            DB = tag_me_quick
            trialDB =tag_me_quick_trials
            interactionDB = tag_me_quick_interactions
            missDB = tag_me_quick_misses
        } else if (preData.name == "TagMeSame") {
            preData.totalTrials = data.totalTrials
            
            DB = tag_me_same
            trialDB =tag_me_same_trials
            interactionDB = tag_me_same_interactions
            missDB = tag_me_same_misses
        } else if (preData.name == "TagMeOnly") {
            preData.totalTrials = data.totalTrials
            preData.hatChance = data.hatChance
            
            DB = tag_me_only
            trialDB =tag_me_only_trials
            interactionDB = tag_me_only_interactions
            missDB = tag_me_only_misses
        } else if (preData.name == "TagMeAgain") {
            preData.totalTrials = data.totalTrials
            preData.nBack = data.nBack
            preData.maxMoleNum = data.maxMoleNum
            preData.congruentChance = data.congruentChance
            
            DB = tag_me_again
            trialDB =tag_me_again_trials
            interactionDB = tag_me_again_interactions
            missDB = tag_me_again_misses
        } else if (preData.name == "TagMeSwitch") {
            preData.totalTrials = data.totalTrials
            preData.consecutiveCount = data.consecutiveCount
            
            DB = tag_me_switch
            trialDB =tag_me_switch_trials
            interactionDB = tag_me_switch_interactions
            missDB = tag_me_switch_misses
        } else if (preData.name == "TagMeWhere") {
            preData.totalTrials = data.totalTrials
            preData.highProbChance = data.highProbChance
            
            DB = tag_me_where
            trialDB =tag_me_where_trials
            interactionDB = tag_me_where_interactions
            missDB = tag_me_where_misses
        } else if (preData.name == "TagMeBigger") {
            preData.totalTrials = data.totalTrials
            preData.congruentChance = data.congruentChance
            preData.maxMoleNum = data.maxMoleNum
            
            DB = tag_me_bigger
            trialDB =tag_me_bigger_trials
            interactionDB = tag_me_bigger_interactions
            missDB = tag_me_bigger_misses
        } else {
            throw Error("Invalid name of cognitive centivizer")
        }
        const aggregateData = await DB.create(preData)
        let preTrials = []
        let countId = 0
        data.trials.forEach((t) => {
            let indTrial = {
                cognitiveCentivizerId: aggregateData.id,
                trialNum: t.trialNum,
                id: countId,
                startTime: t.startTime,
                holeIds: JSON.stringify(t.holeIds),
                moleTypes: JSON.stringify(t.moleTypes)
            }
            logger.debug('ID @@@@@@@@@@@', indTrial)
            countId++
            if (preData.name == "TagMeQuick") {

            } else if (preData.name == "TagMeSame") {
                indTrial.waitTime = t.waitTime
                indTrial.targetColour = t.targetColour

            } else if (preData.name == "TagMeOnly") {

            } else if (preData.name == "TagMeAgain") {

            } else if (preData.name == "TagMeSwitch") {
                indTrial.rule = t.rule

            } else if (preData.name == "TagMeWhere") {
                indTrial.highProbHole = t.highProbHole

            } else if (preData.name == "TagMeBigger") {
                indTrial.greaterNumber = t.greaterNumber


            } else {
                throw Error("Invalid name of cognitive centivizer")
            }
            preTrials.push(indTrial)
        })
        const trials = await trialDB.bulkCreate(preTrials)
        
        
        let preInteractions = []
        countId = 0
        let lastTrialNum =((data.interactions.length) ? data.interactions[0].trialNum : 0);

        data.interactions.forEach((t) => {
            if(lastTrialNum!=t.trialNum){
                countId++
            }else{
                countId = 0
            }
            let ind = {
                cognitiveCentivizerId: aggregateData.id,
                trialNum: t.trialNum,
                id:countId,
                time:t.time,
                holeId:t.holeId,
                reactionTime:t.reactionTime,
                moleType:t.moleType,
                interactionType:t.interactionType,
                scoreChange:t.scoreChange
            }
            preInteractions.push(ind)
        })
        console.log("Making interactions")
        const interactions = await interactionDB.bulkCreate(preInteractions)

        let preMisses = []
        countId = 0
        data.missed.forEach((t) => {
            if(lastTrialNum!=t.trialNum){
                countId++
            }else{
                countId = 0
            }
            let ind = {
                cognitiveCentivizerId: aggregateData.id,
                trialNum: t.trialNum,
                time:t.time,
                interactionType:t.interactionType,
                scoreChange:t.scoreChange
            }
            preMisses.push(ind)
        })
        console.log("making misses")
        const misses = await missDB.bulkCreate(preMisses)

        return res.status(200).json({
            success:true,
            message:"Successfully uploaded data",
            aggregateData:aggregateData,
            trials:trials,
            interactions:interactions,
            misses:misses
        })
    } catch (e) {
        // logger.error(e)
        console.log('@@@@@@@@@@@@', e)
        return res.status(500).json({
            success:false,
            error:e.message
        })
    }
})
router.get('/researcher/', async function (req, res) {
    const sessions = await SessionDB.find({ gameVersion: "Japan" })
    return res.status(200).json({ success: true, sessions: sessions })
})

function capFirst(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
}


// Get all sessions from a user
router.get('/user/:userID', function (req, res) {
    return session.getOneUserAllSessions(req, res, CogSQL);
})

// get all sessions from a resident
router.get('/resident/:residentID', function (req, res) {
    return session.getOneResidentAllSessions(req, res, CogSQL);
})

// get all sessions from a group
router.get('/group/:groupID', function (req, res) {
    return session.getOneGroupAllSessions(req, res, CogSQL);
})

// get all sessions from a affliation
router.get('/affiliation/:affiliationID', function (req, res) {
    return session.getOneAffiliationAllSessions(req, res, CogSQL);
})

// get a specific session
router.get('/:sessionID', function (req, res) {
    return session.getOneSession(req, res, CogSQL);
})

module.exports = router;
