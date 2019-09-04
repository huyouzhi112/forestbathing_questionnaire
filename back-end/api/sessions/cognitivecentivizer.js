const express = require('express');
const router = express.Router();

// Connect to database
const SessionDB = require('../../models/cognitivecentivizer');
const ResidentDB = require('../../models/user_models/resident');
const UserDB = require('../../models/user_models/user');
const GroupDB = require('../../models/group');
const session= require('../../controllers/session')
// helper function


// Routing
router.route('/')
    //get all sessions
    .get(function(req,res){
        session.getAllSessions(req,res,SessionDB);
    })
    // post a session
    .post(async function(req, res){
        console.log(req.body);

        if (req.userData.user_type === 'Resident'){
            try{
                const resident = await ResidentDB.findById(req.userData.userID)
                if(!resident){
                    return res.stauts(404).json({
                        success:false,
                        error:"Unable to fetch residentID" +req.userData.userID
                    })
                }
                const session = await SessionDB.create({
                    user_id: req.userData.userID,
                    affiliation_id:resident.affiliation_id,
                    group_ids:resident.group_ids,
                    age:req.body.age,
                    datetime: req.body.datetime||'',
                    gameID: req.body.gameID,
                    interactions:req.body.interactions,
                    gameVersion:"Cognitive Centivizer",
                    birth_date:resident.birth_date||'',
                    gender:resident.gender||'',
                    education:resident.education||'',
                    country:resident.country||'',
                    finalScore:req.body.interactions[req.body.interactions.length-1]
                })
                await ResidentDB.findByIdAndUpdate(resident._id,{$push:{"session_ids.cognitive_centivizer":session._id}})
                return res.status(201).json({
                    success:true,
                    message:"Sucessfully created and added session to resident account"
                })
            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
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
            //     console.log(err);
            //     return res.status(500).json({
            //         error: err
            //     });
            // });
        } else if (req.userData.user_type === 'Unauthorized'){
            if(req.body.gameVersion=='Cognitive Centivzer'||req.body.gameVersion=='Braintagger'){

            }else{
                return res.status(400).json({
                    sucess:false,
                    error:"gameVersion should be either 'Cognitive Centivizer' or 'Braintagger'"
                })
            }
            console.log('unauthorized')
            // Guest accounts do not need to verify
            // year education country 
            SessionDB.create({
                guest_id: req.body.guest_id,
                // affiliation_id:null,
                // group_ids:[],
                age:req.body.age,
                datetime: req.body.datetime||'',
                gameID: req.body.gameID,
                interactions:req.body.interactions,
                gameVersion:req.body.gameVersion,
                birth_date:resident.birth_date||'',
                gender:resident.gender||'',
                education:resident.education||'',
                country:resident.country||'',
                finalScore:req.body.interactions[req.body.interactions.length-1]
            })
            .then(session => {
                console.log('created')
                return res.status(201).json({
                    message: 'Session created successfully',
                    session_id: session._id
                });
            })
            .catch(err => {
                console.log(err)
                return res.status(500).json({
                    error: err
                });
            });
        } else {
            return res.status(401).json({ error: 'Unauthorized' });
        }
    })
router.post('/braintagger',async function(req, res){
        console.log(req.body);

        if (req.userData.user_type === 'Resident'){
            try{
                const resident = await ResidentDB.findById(req.userData.userID)
                if(!resident){
                    return res.stauts(404).json({
                        success:false,
                        error:"Unable to fetch residentID" +req.userData.userID
                    })
                }
                const session = await SessionDB.create({
                    user_id: req.userData.userID,
                    affiliation_id:resident.affiliation_id,
                    group_ids:resident.group_ids,
                    age:req.body.age,
                    datetime: req.body.datetime||'',
                    gameID: req.body.gameID,
                    interactions:req.body.interactions,
                    gameVersion:"Cognitive Centivizer",
                    birth_date:resident.birth_date||'',
                    gender:resident.gender||'',
                    education:resident.education||'',
                    country:resident.country||'',
                    finalScore:req.body.interactions[req.body.interactions.length-1]
                })
                await ResidentDB.findByIdAndUpdate(resident._id,{$push:{"session_ids.cognitive_centivizer":session._id}})
                return res.status(201).json({
                    success:true,
                    message:"Sucessfully created and added session to resident account"
                })
            }catch(err){
                console.log(err);
                return res.status(err.status || 500).json({err:err.message});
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
            //     console.log(err);
            //     return res.status(500).json({
            //         error: err
            //     });
            // });
        } else if (req.userData.user_type === 'Unauthorized'){
            if(req.body.gameVersion=='Cognitive Centivzer'||req.body.gameVersion=='Braintagger'){

            }else{
                return res.status(400).json({
                    sucess:false,
                    error:"gameVersion should be either 'Cognitive Centivizer' or 'Braintagger'"
                })
            }
            console.log('unauthorized')
            // Guest accounts do not need to verify
            // year education country 
            SessionDB.create({
                guest_id: req.body.guest_id,
                // affiliation_id:null,
                // group_ids:[],
                age:req.body.age,
                datetime: req.body.datetime||'',
                gameID: req.body.gameID,
                interactions:req.body.interactions,
                gameVersion:req.body.gameVersion,
                birth_date:resident.birth_date||'',
                gender:resident.gender||'',
                education:resident.education||'',
                country:resident.country||'',
                finalScore:req.body.interactions[req.body.interactions.length-1]
            })
            .then(session => {
                console.log('created')
                return res.status(201).json({
                    message: 'Session created successfully',
                    session_id: session._id
                });
            })
            .catch(err => {
                console.log(err)
                return res.status(500).json({
                    error: err
                });
            });
        } else {
            return res.status(401).json({ error: 'Unauthorized' });
        }
    })
// Get all sessions from a user
router.get('/user/:userID', function(req,res){
    session.getOneUserAllSessions(req,res,SessionDB);
})

// get all sessions from a resident
router.get('/resident/:residentID', function(req,res){
    session.getOneResidentAllSessions(req,res,SessionDB);
})

// get all sessions from a group
router.get('/group/:groupID', function(req,res){
    session.getOneGroupAllSessions(req,res,SessionDB);
})

// get all sessions from a affliation
router.get('/affiliation/:affiliationID', function(req,res){
    session.getOneAffiliationAllSessions(req,res,SessionDB);
})

// get a specific session
router.get('/:sessionID', function(req,res){
    session.getOneSession(req,res,SessionDB);
})

module.exports = router;
