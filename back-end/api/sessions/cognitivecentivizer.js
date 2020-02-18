const express = require('express');
const router = express.Router();

// Connect to database
const SessionDB = require('../../models/cognitivecentivizer');
const CognitiveFridayDB = require('../../models/cognitivecentivizerfriday');
const CognitiveFRMIDB = require('../../models/cognitivecentivizerfmri');

const ResidentDB = require('../../models/user_models/resident');
const UserDB = require('../../models/user_models/user');
const GroupDB = require('../../models/group');
const session = require('../../controllers/session')
// helper function
const logging = require('../../controllers/logging')

const getIpAddress = require("../../controllers/getIPaddress")

const CogSQL = require('../../sql/src/models/CognitiveCentivizer')
const InteractionsSQL = require('../../sql/src/models/interaction')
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
router.post('/braintagger', async function (req, res) {
    // console.log(req.body);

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
            //console.log(err);
            return res.status(err.status || 500).json({ err: err.message });
        }

    } else if (req.userData.user_type === 'Unauthorized') {
        try {
            // logging.logData(req,"Cognitive Centivizer")
            let session
            // For the friday lab for MIE 244
            /*             if (req.body.group) {
                            let theTask
                            if (req.body.gameID == 1) {
                                theTask = '1-Back'
                            } else if (req.body.gameID == 2) {
                                theTask = '2-Back'
                            } else {
                                theTask = 'No Back?'
                            }
                            let userid = req.body.user_id
                            userid = userid.split(' ').join('_').toLowerCase() + "-" + req.body.group.split(' ').join('_').toLowerCase()
                            session = await CognitiveFridayDB.create({
                                guest_id: userid,
                                // affiliation_id:null,
                                group: req.body.group || "Cool Group",
                                age: req.body.age || '',
                                datetime: req.body.datetime || '',
                                gameID: req.body.gameID,
                                interactions: req.body.interactions,
                                gameVersion: "Friday Lab",
                                // birth_date: req.body.birth_date || '',
                                // gender: req.body.gender || '',
                                // education: req.body.education || '',
                                // country: req.body.country || '',
                                // activity: 'Cognitive Centivizer',
                                task: theTask,
                                // finalScore: req.body.interactions[req.body.interactions.length - 1].currentScore || 0
                            })
                            return res.status(201).json("Visit this link to get your data: https://braintagger.com:80/back-end/friday-lab-files/friday.html?userid=" + userid)
            
                        }
                        // For FMRI*/

            if (req.body.triggers) {
                let participant_name
                if (req.body.participant) {
                    participant_name = req.body.participant
                    participant_name = participant_name.split(' ').join('_').toLowerCase()
                }
                //    else {
                // console.log(getIpAddress.getIp(req))
                session = await CognitiveFRMIDB.create({
                    guest_id: participant_name || "No_name",
                    age: req.body.age || -1,
                    studyName: "With Triggers",
                    sessionNumber: req.body.session || "-1",
                    participantName: participant_name || "No_name",
                    gameID: req.body.gameID || "Not specified",
                    datetime: req.body.datetime || '',
                    start_time: req.body.firstMole || -1,
                    end_time: req.body.gameEnd || -1,
                    firstTrigger: req.body.initialTrigger || -1,
                    firstTriggerOfRun: req.body.firstTriggerOfRun || -1,
                    firstMole: req.body.firstMole || -1,
                    interactions: req.body.interactions || [],
                    triggers: req.body.triggers || [],
                    finalScore: req.body.interactions[req.body.interactions.length - 1].currentScore || 0,
                    gameVersion: "FMRI",
                    runNumber: req.body.runNumber,
                    ip_address: getIpAddress.getIp(req) || "No where"
                })
                // }

                return res.status(201).json({ success: true, message: "Successfully created sessionid:" + session._id, token: req.body.gameToken })

            } else if (req.body.studyName) {
                let participant_name
                if (req.body.participant) {
                    participant_name = req.body.participant
                    participant_name = participant_name.split(' ').join('_').toLowerCase()
                }
 // sqlsess.update({})
                // console.log(getIpAddress.getIp(req))
                session = await CognitiveFRMIDB.create({
                    guest_id: participant_name || "No_name",
                    age: req.body.age || -1,
                    studyName: req.body.studyName || "Default",
                    sessionNumber: req.body.session || "-1",
                    participantName: participant_name || "No_name",
                    gameID: req.body.gameID || "Not specified",
                    datetime: req.body.datetime || '',
                    start_time: req.body.firstMole || -1,
                    end_time: req.body.gameEnd || -1,
                    // firstTrigger: req.body.initialTrigger || -1,
                    // firstTriggerOfRun: req.body.firstTriggerOfRun || -1,
                    firstMole: req.body.firstMole || -1,
                    interactions: req.body.interactions || [],
                    // triggers: req.body.triggers || [],
                    finalScore: req.body.interactions[req.body.interactions.length - 1].currentScore || 0,
                    gameVersion: "Bruce 3 Games",
                    runNumber: req.body.runNumber,
                    ip_address: getIpAddress.getIp(req) || "No where"
                })
                return res.status(201).json({ success: true, message: "Successfully created sessionid:" + session._id, token: req.body.gameToken })

            }
            else {

                console.log( getIpAddress.getIp(req))
                const sqlsess=await CogSQL.create({
                    guest_id: req.body.guest_id,
                    // affiliation_id:null,
                    // group_ids:[],
                    age: req.body.age || '',
                    datetime: req.body.datetime || '',
                    gameID: req.body.gameID,
                    // interactions: req.body.interactions,
                    gameVersion: req.body.gameVersion,
                    birth_date: req.body.birth_date || '',
                    gender: req.body.gender || '',
                    education: req.body.education || '',
                    country: req.body.country || '',
                    activity: 'Cognitive Centivizer',
                    currentDeviceID: req.body.currentID,
                    // finalScore: req.body.interactions[req.body.interactions.length - 1].currentScore || 0,
                    ip_address: getIpAddress.getIp(req) || "No where"

                })

                const array = req.body.interactions
                array.forEach((interaction)=>{
                    interaction.game_id = sqlsess.id
                })
                const interactionsSQL = await InteractionsSQL.bulkCreate(req.body.interactions)
               
                session = await SessionDB.create({
                    guest_id: req.body.guest_id,
                    // affiliation_id:null,
                    // group_ids:[],
                    age: req.body.age || '',
                    datetime: req.body.datetime || '',
                    gameID: req.body.gameID,
                    interactions: req.body.interactions,
                    gameVersion: req.body.gameVersion,
                    birth_date: req.body.birth_date || '',
                    gender: req.body.gender || '',
                    education: req.body.education || '',
                    country: req.body.country || '',
                    activity: 'Cognitive Centivizer',
                    currentDeviceID: req.body.currentID,
                    // finalScore: req.body.interactions[req.body.interactions.length - 1].currentScore || 0,
                    ip_address: getIpAddress.getIp(req) || "No where"

                })
            }




            return res.status(201).json({
                message: 'Session created successfully',
                session_id: session._id
            });
        } catch (error) {
            logging.logError(error, "Cognitive")
            console.log(error)
            return res.status(500).json({
                error: error
            });
        }

    } else {
        return res.status(401).json({ error: 'Unauthorized' });
    }
})
// Get all sessions from a user
router.get('/user/:userID', function (req, res) {
    session.getOneUserAllSessions(req, res, SessionDB);
})

// get all sessions from a resident
router.get('/resident/:residentID', function (req, res) {
    session.getOneResidentAllSessions(req, res, SessionDB);
})

// get all sessions from a group
router.get('/group/:groupID', function (req, res) {
    session.getOneGroupAllSessions(req, res, SessionDB);
})

// get all sessions from a affliation
router.get('/affiliation/:affiliationID', function (req, res) {
    session.getOneAffiliationAllSessions(req, res, SessionDB);
})

// get a specific session
router.get('/:sessionID', function (req, res) {
    session.getOneSession(req, res, CogSQL);
})

module.exports = router;
