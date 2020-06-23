"use strict";

const express = require('express');
const router = express.Router();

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
const AdminSQL = require('../../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../../sql/src/models/long_term_care_models/staff')
const CogSQL = require('../../sql/src/models/session_models/Cognitive_Centivizer/cognitive_centivizer')
const InteractionsSQL = require('../../sql/src/models/session_models/Cognitive_Centivizer/interaction')
const TriggersSQL = require('../../sql/src/models/session_models/Cognitive_Centivizer/cognitive_centivizer_trigger')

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
    if (req.userData.user_type === 'User') {
        try {
            const user = await UserDB.findById(req.userData.userID)
            if (!user) {
                return res.stauts(404).json({
                    success: false,
                    error: "Unable to fetch userID" + req.userData.userID
                })
            }
            const session = await SessionDB.create({
                user_id: req.userData.userID,
                age: req.body.age,
                datetime: req.body.datetime || '',
                gameID: req.body.gameID,
                interactions: req.body.interactions,
                gameVersion: "Cognitive Centivizer",
                birth_date: user.birth_date || '',
                gender: user.gender || '',
                education: user.education || '',
                country: user.country || '',
                activity: 'Cognitive Centivizer',
                finalScore: req.body.interactions[req.body.interactions.length - 1] || 0,
                ip_address: getIpAddress.getIp(req) || "No where"
            })
            await UserDB.findByIdAndUpdate(user._id, { $push: { "session_ids.cognitive_centivizer": session._id } })
            return res.status(201).json({
                success: true,
                message: "Sucessfully created and added session to resident account"
            })
        } catch (err) {
            console.log(err);
            return res.status(err.status || 500).json({ err: err.message });
        }

    } else if (req.userData.user_type === 'Unauthorized') {
        try {
            let session
        /*     if (req.body.triggers) {
                let participant_name
                if (req.body.participant) {
                    participant_name = req.body.participant
                    participant_name = participant_name.split(' ').join('_').toLowerCase()
                }
                const cognitiveCentivizerSession=await CogSQL.create({
                    guest_id: participant_name || "No_name",
                    age: req.body.age || -1,
                    studyName: "With Triggers",
                    sessionNumber: req.body.session || -1,
                    participantName: participant_name || "No_name",
                    gameID: req.body.gameID || "Not specified",
                    datetime: req.body.datetime || null,
                    start_time: parseInt(req.body.firstMole)|| null,
                    end_time: req.body.gameEnd || null,
                    firstTrigger: parseInt(req.body.initialTrigger) || null,
                    firstTriggerOfRun: req.body.firstTriggerOfRun || null,
                    firstMole: parseInt(req.body.firstMole) || null,
                    // interactions: req.body.interactions || [],
                    // triggers: req.body.triggers || [],
                    finalScore: req.body.interactions[req.body.interactions.length - 1].currentScore || 0,
                    gameVersion: "FMRI",
                    runNumber: req.body.runNumber,
                    ip_address: getIpAddress.getIp(req) || "No where"
                })

                const triggers = await TriggersSQL.bulkCreate(req.body.triggers)
                await cognitiveCentivizerSession.setCognitiveCentivizerTriggers(triggers)
                const interactionsSQL = await InteractionsSQL.bulkCreate(req.body.interactions)
                await cognitiveCentivizerSession.setInteractions(interactionsSQL)

                

                return res.status(201).json({ success: true, message: "Successfully created sessionid:" + session._id, token: req.body.gameToken })

            } else  */
            
            if (req.body.studyName) {
                let participant_name
                if (req.body.participant) {
                    participant_name = req.body.participant
                    participant_name = participant_name.split(' ').join('_').toLowerCase()
                }
                console.log(new Date(req.body.firstMole))
                const cognitiveCentivizerSession=await CogSQL.create({
                    guest_id: req.body.guest_id,//participent_name, || "No_name",
                    age: req.body.age || -1,
                    studyName: req.body.studyName || "Default",
                    sessionNumber: req.body.session || "-1",
                    participantName: participant_name || "No_name",
                    gameID: req.body.gameID || "Not specified",
                    datetime: req.body.datetime || null,
                    start_time: parseInt(req.body.firstMole) || null,
                    end_time: req.body.gameEnd || null,
                    firstMole:  parseInt(req.body.firstMole)  || null,
                    // interactions: req.body.interactions || [],
                    finalScore: req.body.interactions[req.body.interactions.length - 1].currentScore || 0,
                    gameVersion: "Bruce 3 Games",
                    runNumber: req.body.runNumber,
                    ip_address: getIpAddress.getIp(req) || "No where"
                })
                const interactionsSQL = await InteractionsSQL.bulkCreate(req.body.interactions)
                await cognitiveCentivizerSession.setInteractions(interactionsSQL)

                // Find research study 
                const affiliation = await AffiliationSQL.findOne({where:{affiliation_name:req.body.studyName}})
                if(!affiliation){
                    return res.status(404).json({ success: true, message: "Successfully created sessionid:" + cognitiveCentivizerSession.id, token: req.body.gameToken, error:"Unable to match to existing research project" })
                }
                const admin = await affiliation.getAdmin()
                if(!admin){
                    return res.status(404).json({ success: false, error:"Unable to fetch researcher of study" })
                }
                const residents = await affiliation.getResidents()
                if(!residents){
                    // TODO: check if its empty does it still throw this error
                    return res.status(404).json({
                        success: false,
                        error: "Unable to fetch participants from study"
                    });
                }
                let exists = false
                let foundResident 
                residents.forEach((r)=>{
                    if(r.username == req.body.guest_id){
                        exists = true
                        foundResident = r
                    }
                })
                if(exists){
                    await foundResident.addCognitiveCentivizers(cognitiveCentivizerSession)
                    return res.status(201).json({ success: true, message: "Successfully created sessionid:" + cognitiveCentivizerSession.id, token: req.body.gameToken })
                    
                }else{
                    // If password is given the resident can access the account otherwise cannot
                    let canAccessData = false
                    let newUser
                    if(req.body.password){
                        canAccessData = true
                        newUser = helper.encryptUserPassword(req.body.password);

                    }else{
                        newUser = helper.encryptUserPassword("defaultPass1@");

                    }
                    const resident = await ResidentSQL.create({
                        username: req.body.guest_id,
                        salt: newUser.salt || '',
                        saltedHash: newUser.saltedHash || '',
                        first_name: req.body.guest_id,
                        middle_name: req.body.middle_name || '',
                        last_name: req.body.guest_id,
                        birth_date: Date.now(),
                        canAccessData:canAccessData
                    });
                    await affiliation.addResidents(resident)
                    await resident.addCognitiveCentivizers(cognitiveCentivizerSession)
                }
                return res.status(201).json({ success: true, message: "Successfully created sessionid:" + cognitiveCentivizerSession.id, token: req.body.gameToken })

            }
           /*  else {
                const cognitiveCentivizerSession=await CogSQL.create({
                    guest_id: req.body.guest_id,
                    age: req.body.age || -1,
                    datetime: req.body.datetime || '',
                    gameID: req.body.gameID,
                    gameVersion: req.body.gameVersion,
                    // birth_date: req.body.birth_date || '',
                    // gender: req.body.gender || '',
                    // education: req.body.education || '',
                    // country: req.body.country || '',
                    activity: 'Cognitive Centivizer',
                    currentDeviceID: req.body.currentID,
                    ip_address: getIpAddress.getIp(req) || "No where"
                })
                const interactionsSQL = await InteractionsSQL.bulkCreate(req.body.interactions)
                await cognitiveCentivizerSession.setInteractions(interactionsSQL)
               
                session = await SessionDB.create({
                    guest_id: req.body.guest_id,
                    age: req.body.age || '',
                    datetime: req.body.datetime || '',
                    gameID: req.body.gameID,
                    interactions: req.body.interactions,
                    gameVersion: req.body.gameVersion,
                    // birth_date: req.body.birth_date || '',
                    // gender: req.body.gender || '',
                    // education: req.body.education || '',
                    // country: req.body.country || '',
                    activity: 'Cognitive Centivizer',
                    currentDeviceID: req.body.currentID,
                    ip_address: getIpAddress.getIp(req) || "No where"

                })
            } */
            return res.status(400).json({success:false,error:"Reached end"})
            /*             return res.status(201).json({
                message: 'Session created successfully',
                session_id: session._id
            }); */
        } catch (error) {
            console.log(req.body.guest_id)
            logging.logError(error, "Cognitive")
            console.log(error)
            return res.status(500).json({
                success:false,
                error: error
            });
        }

    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
})
router.get('/researcher/',async function (req,res){
    const sessions = await SessionDB.find({gameVersion:"Japan"})
    return res.status(200).json({success:true,sessions:sessions})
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
