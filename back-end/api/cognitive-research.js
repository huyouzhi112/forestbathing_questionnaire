"use strict";

const express = require('express');
const router = express.Router();
const query = require('./query');
const ResearcherSQL = require('../sql/src/models/cognitive_centivizer_research/researcher')
const ResearcherRoleSQL = require('../sql/src/models/cognitive_centivizer_research/cognitiveResearcherRole')
const StudySQL = require('../sql/src/models/cognitive_centivizer_research/cognitiveStudy')
const global = require('../controllers/globals')
const helper = require('../functions/helper');
const login = require('../controllers/login')
const errors_list = require('../controllers/errors')

const sequelize = require('../sql/database/connection')
router.route('/researcher')
    .get(async function (req, res) {
        try {
            if (req.userData.user_type != global.system) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                })
            }
            const researchers = await ResearcherSQL.findAll()
            return res.status(200).json({
                success: true,
                researchers: researchers
            })
        } catch (e) {
            return res.status(500).json({
                success: false,
                message: e.message
            })
        }
    })
    .post(async function (req, res) {
        try {
            // check authentication
            if (req.userData.user_type != global.system) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                })
            }
            //check username and password validity
            if (!req.body.username || !req.body.password) {
                return errors_list.username_or_password_missing(res);
            }

            const strongRegex = new RegExp(process.env.STRONG_REGEX);
            if (!strongRegex.test(req.body.password)) {
                return errors_list.username_or_password_incorrect(res);
            }
            //encrypt password and create new profile
            let newUser = helper.encryptUserPassword(req.body.password);
            let researcher = {
                first_name: req.body.first_name,
                last_name: req.body.last_name,
                username: req.body.username,
                email: req.body.email,
                salt: newUser.salt,
                saltedHash: newUser.saltedHash,
            }
            let newResearcher = await ResearcherSQL.create(researcher)
            return res.status(201).json({
                success: true,
                message: "Successfully created researcher",
                id: newResearcher.id
            })
        } catch (e) {
            return res.status(500).json({
                success: false,
                message: e.message
            })
        }
    })
router.route('/study')
    .get(async function (req, res) {
        try {
            if (req.userData.user_type != global.system) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                })
            }
            const studies = await StudySQL.findAll()
            return res.status(200).json({
                success: true,
                studies: studies
            })
        } catch (e) {
            return res.status(500).json({
                success: false,
                message: e.message
            })
        }
    })
    .post(async function (req, res) {
        try {
            if (req.userData.user_type != global.researcher) {
                return res.status(401).json({
                    success: false,
                    message: "You must be a researcher to create a new study"
                })
            }
            const researcher = await ResearcherSQL.findByPk(req.userData.userID)
            if (!researcher) {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch researcherID: " + req.userData.userID
                })
            }
            const study = await StudySQL.create({
                study_name: req.body.study_name || "No Study Name",
                start_time: Date.now(),
                Location_IRB: req.body.Location_IRB || "No Location IRB",
                Ethics_Protocol_Number: req.body.Ethics_Protocol_Number || -1,
                description: req.body.description || "No Description",
                headResearcherId: researcher.id
            })
            return res.status(201).json({
                success: true,
                message: "Successfully create session",
                id: study.id
            })
        } catch (e) {
            return res.status(500).json({
                success: false,
                message: e.message
            })
        }
    })
router.post('/login', async function (req, res) {
    login.login(req, res, ResearcherSQL)
})
router.put('/study/change_head_researcher/:studyId/:researcherId',async function(req,res){
    try {
        if (req.userData.user_type == global.system) {
            const study = await StudySQL.findByPk(req.params.studyId)
            if (!study) {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch studyID: " + req.params.studyId
                })
            }

            study.headResearcherId = req.params.researcherId
            await study.save()
        } else {
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            })
        }
        return res.status(201).json({
            success: true,
            message: `Successfully changed head researcher for studyId:${req.params.studyId} to researcherId:${req.params.researcherId}`  
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: e.message
        })
    }
})

router.get('/study/:studyId', getStudy);
 /**
  * Retrieves all data for a given study.
  * @param {object} req - has ~3 parameters under req.params :
  * @param {string} req.params.studyID      - The sql id of the study.
  * @param {string} req.userData.user_type  - The type of user making the request (researcher or system).
  * @param {string} req.userData.userID     - The sql id of the researcher making the request.
  * @param {object} res - ...
  * @returns response object where 'sessions' has either [results,metadata] or an error message.
  */
async function getStudy(req, res) {
    var selectQuery;
    switch(req.params.studyId) {
        case "668ce7d1-5c58-48dc-99e1-625a5801f210":  // TAG-ME CODA -- currently not in use and will need to implement later
            break;
        case "b75f7ccc-a320-4b8c-a36b-64c36c021300":
            break;
        case "c6c6e7ea-ab46-45b3-9d0b-63428322c17d":
            break;
        case "616b7eb0-ada4-4318-b63e-ca434750f018":
            break;
        case "be31b0fe-d9ff-4d85-aa91-a65f4c1747ce":  // TAG-ME TUNE
            selectQuery = `SELECT * FROM (
                SELECT 
                cognitiveCentivizerId, startTime, trialNum, reactionTime, scoreChange, correctResponse, responseKeys, prime, accuracy, tune, trialScore, target, blockNumber
                FROM \`production_database\`.\`tagme-tune-trials\`) as data 
                JOIN (
                SELECT  id, participantNumber, sessionNumber, studyId
                FROM \`production_database\`.\`tagme-tunes\`
                WHERE studyId=:studyId
                ) AS game
                ON data.cognitiveCentivizerId=game.id
                ORDER BY cognitiveCentivizerId, trialNum, reactionTime;`
            break;
        case "41fbe28e-0def-4c9a-82d2-23a8e74a629b": // TAG-ME-MOOD
            selectQuery = `SELECT * FROM (
                SELECT 
                cognitiveCentivizerId, startTime, trialNum, reactionTime, scoreChange, trialScore, responseLocation, accuracy, firstTargetLocation, secondTargetLocation, isSameTargetLocation, firstTargetExpression, secondTargetExpression, isSameTargetExpression, isDistractorTrial, firstDistractorLocation, firstDistractorExpression, secondDistractorLocation, secondDistractorExpression, isSameDistractorExpression, isDistractorHit, attemptNum, targetThere
                FROM \`production_database\`.\`tagme-mood-trials\`) as data 
                JOIN (
                SELECT  id, participantNumber, sessionNumber, studyId, blockNumber, name as gameName
                FROM \`production_database\`.\`tagme-moods\`
                WHERE studyId=:studyId
                ) AS game
                ON data.cognitiveCentivizerId=game.id
                ORDER BY cognitiveCentivizerId, trialNum, attemptNum;`
            break;
        case "a0541493-092f-4f68-928d-e648d4d37048": // TAG-ME-BUTTON BOX 
            selectQuery = `SELECT * FROM (SELECT id, participantNumber, sessionNumber, studyId, startTime, endTime, name, finalScore
                FROM \`production_database\`.\`tagme-quicks\`
                WHERE studyId='a0541493-092f-4f68-928d-e648d4d37048') as game
                JOIN (SELECT 
                cognitiveCentivizerId, trialNum, reactionTime, interactionType, scoreChange, holeId, holeIds
                FROM \`production_database\`.\`tagme-quick-trials\`) as trial 
                ON trial.cognitiveCentivizerId = game.id
                JOIN (SELECT * FROM \`production_database\`.\`tagme-quick-buttonboxes\`) AS buttonBox
                ON buttonBox.cognitiveCentivizerId = game.id
                ORDER BY id, trialNum;`
            break;
        case "0b426c11-5bc5-4524-ade6-5ea365860dd2": // TAG-ME-ENGAGEMENT
            selectQuery = 
                `SELECT participantNumber,sessionNumber,startTime,endTime,finalScore,isCongruent,holeIds,holeId,interactionType,moleTypes,nBack,name,reactionTime,point,block,rewardCondition,engagementQ, ratings
                FROM
                (SELECT *
                FROM
                    ((SELECT 
                        id,
                            participantNumber,
                            sessionNumber,
                            studyId,
                            nBack,
                            blockNumber AS block,
                            name,
                            rewardCondition,
                            startTime,
                            endTime,
                            finalScore
                    FROM
                        \`production_database\`.\`tagme-engagements\`) AS game
                    JOIN (SELECT 
                        cognitiveCentivizerId AS gameID,
                            trialNum,
                            reactionTime,
                            scoreChange AS point,
                            holeIds,
                            holeId,
                            isCongruent,
                            moleTypes,
                            interactionType,
                            NULL AS engagementQ,
                            NULL AS ratings
                    FROM
                        \`production_database\`.\`tagme-engagement-trials\`) AS data ON data.gameID = game.id) 
                UNION SELECT 
                    *
                FROM
                    ((SELECT 
                        id,
                            participantNumber,
                            sessionNumber,
                            studyId,
                            nBack,
                            blockNumber AS block,
                            name,
                            rewardCondition,
                            startTime,
                            endTime,
                            finalScore
                    FROM
                        \`production_database\`.\`tagme-engagements\`) AS game
                    JOIN (SELECT 
                        engagementId AS gameID,
                            NULL AS trialNum,
                            NULL AS reactionTime,
                            NULL AS point,
                            NULL AS holeIds,
                            NULL AS holeId,
                            NULL AS isCongruent,
                            NULL AS moleTypes,
                            NULL AS interactionType,
                            engagementQ,
                            ratings
                    FROM
                        \`production_database\`.\`tagme-engagement-questionnaires\`) AS questionnaire ON questionnaire.gameID = game.id)
                ORDER BY startTime desc, trialNum) as final;`
            break;
        case "b3d7eed1-46a7-45e7-ac23-8fc9fe102fa8": // UWO Clinical study
            selectQuery = 
                `SELECT participantNumber,block,congruentChance,consecutiveCount,startTime,endTime,finalScore,isCongruent,holeProb,holeIds,holeId,interactionType,moleTypes,name,reactionTime,rule,ruleSwitch,ratings
                FROM
                (SELECT *
                FROM
                    ((SELECT 
                        id,
                        participantNumber,
                        blockNumber AS block,
                        congruentChance,
                        consecutiveCount,
                        studyId,
                        name,
                        startTime,
                        endTime,
                        finalScore
                    FROM
                        \`production_database\`.\`tagme-uwo-clinicals\`) AS game
                    JOIN (SELECT 
                        cognitiveCentivizerId AS gameID,
                            trialNum,
                            reactionTime,
                            holeIds,
                            holeId,
                            holeProb,
                            isCongruent,
                            moleTypes,
                            interactionType,
                            rule,
                            ruleSwitch,
                            NULL AS ratings
                    FROM
                        \`production_database\`.\`tagme-uwo-clinical-trials\`) AS data ON data.gameID = game.id) 
                UNION SELECT 
                    *
                FROM
                    ((SELECT 
                        id,
                        participantNumber,
                        blockNumber AS block,
                        NULL AS congruentChance,
                        NULL AS consecutiveCount,
                        studyId,
                        name,
                        startTime,
                        endTime,
                        finalScore
                    FROM
                        \`production_database\`.\`tagme-uwo-clinicals\`) AS game
                    JOIN (SELECT 
                        cognitiveCentivizerId AS gameID,
                            NULL AS trialNum,
                            NULL AS reactionTime,
                            NULL AS holeIds,
                            NULL AS holeId,
                            NULL AS holeProb,
                            NULL AS isCongruent,
                            NULL AS moleTypes,
                            NULL AS interactionType,   
                            NULL AS rule,
                            NULL AS ruleSwitch,
                            ratings
                    FROM
                        \`production_database\`.\`tagme-uwo-clinical-surveys\`) AS questionnaire ON questionnaire.gameID = game.id)
                ORDER BY startTime desc, trialNum) as final;`
            break;
        default:
            selectQuery = query;
    }

    try {
        if (req.userData.user_type == global.researcher) {
            const researcher = await ResearcherSQL.findByPk(req.userData.userID)
            if (!researcher) {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch researcherID: " + req.userData.userID
                })
            }
            const study = await StudySQL.findByPk(req.params.studyId)
            if (!study) {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch studyID: " + req.params.studyId
                })
            }
            if(study.headResearcherId !=researcher.id){
                return res.status(401).json({
                    success:false,
                    message:"Unauthorized"
                })
            }
        } else if (req.userData.user_type == global.system) {

        } else {
            return res.status(401).json({
                success: false,
                message: "You must be a researcher of this study to fetch the data"
            })
        }
        const fetchAllDataCombined = await sequelize.query(selectQuery,
            {
                replacements: { studyId: req.params.studyId},
                type: sequelize.QueryTypes.SELECT
            }
        );
        return res.status(201).json({
            success: true,
            sessions: fetchAllDataCombined
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: e.message
        })
    }
}

router.get('/study/:studyId/participant/:pNum', async function (req, res) {
    try {
        // Check to see if the person logged in is a researcher or the participant
        if (req.userData.user_type === global.researcher) {
            const study = await StudySQL.findByPk(req.params.studyId)
            if (!study) {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch study ID: " + req.params.studyId
                })
            }
            if (req.params.pNum == "") {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch participant number: " + req.params.pNum
                })
            }
        }
        // if the user is not the global system then you cannot retrieve the participants data
        else if (req.userData.user_type !== global.system) {
            return res.status(401).json({
                success: false,
                message: "You must be a participant or researcher of this study to fetch the data"
            })
        }

        const allGames = await sequelize.query(query,
            {
                replacements: { studyId: req.params.studyId },
                type: sequelize.QueryTypes.SELECT
            }
        )
        
        const filteredGames = allGames.filter(
            trial => trial.participantNumber == req.params.pNum
        );

        return res.status(201).json({
            success: true,
            sessions: filteredGames
        })
    } catch (e) {
        return res.status(500).json({ success: false, message: e.message })
    }
})

// Get tagme-coda specific data
// TODO: combine with /study/:studyID endpoint

router.get('/study/:studyId/coda', async function (req, res) {
    const codaQuery = `SELECT * FROM (
        SELECT 
        cognitiveCentivizerId, moleTypes,  startTime, trialNum, reactionTime, interactionType, scoreChange, correctResponse, responseKeys, discCond, picture, word
        FROM \`production_database\`.\`tagme-coda-trials\`) as data 
        JOIN (
        SELECT  cryDuration, endTime, finalScore, holeLayout, id, language, moleDuration, moleInterval, name, orderNumber, participantNumber, sessionNumber, studyId, NULL AS totalTrials, isPractice
        FROM \`production_database\`.\`tagme-codas\`
        WHERE studyId=:studyId
        ) AS game
        ON data.cognitiveCentivizerId=game.id
        ORDER BY cognitiveCentivizerId, trialNum, reactionTime;`

    try {
        if (req.userData.user_type == global.researcher) {
            const researcher = await ResearcherSQL.findByPk(req.userData.userID)
            if (!researcher) {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch researcherID: " + req.userData.userID
                })
            }
            const study = await StudySQL.findByPk(req.params.studyId)
            if (!study) {
                return res.status(404).json({
                    success: false,
                    message: "Unable to fetch studyID: " + req.params.studyId
                })
            }
            if(study.headResearcherId !=researcher.id){
                return res.status(401).json({
                    success:false,
                    message:"Unauthorized"
                })
            }
        } else if (req.userData.user_type == global.system) {

        } else {
            return res.status(401).json({
                success: false,
                message: "You must be a researcher of this study to fetch the data"
            })
        }
        
        const fetchAllDataCombined = await sequelize.query(codaQuery,
            {
                replacements: { studyId: req.params.studyId},
                type: sequelize.QueryTypes.SELECT
            }
        );
        
        // Reformat the output so that each row has the desired columns
        var organizedRows = [];
        var attemptNum = 1;
        var prevTrial;
        var prevGameID;
        fetchAllDataCombined.forEach(row => {
            if (prevTrial != row.trialNum || prevGameID != row.cognitiveCentivizerId) {
                attemptNum = 1;
            }
            var trialScore = row.scoreChange + (row.correctResponse === row.responseKeys ? 1 : -1)
            var formattedRow = {
                gameID: row.cognitiveCentivizerId,
                participantNumber: row.participantNumber,
                sessionNumber: row.sessionNumber,
                isDemo: row.isPractice ? true : false,  // maps 0 to false, and 1 to true
                picture: row.picture,
                trialNum: row.trialNum,
                attemptNum: attemptNum,
                word: row.word,
                responseKeys: row.reactionTime === -1 ? "NA": row.responseKeys,
                responseTime: row.reactionTime === -1 ? "NA": row.reactionTime,
                correctResponse: row.correctResponse,
                accuracy: row.reactionTime === -1 ? "NA" : (row.correctResponse === row.responseKeys ? 1 : 0),
                scoreChange: row.reactionTime === -1 ? "NA" : row.scoreChange,
                trialScore: row.reactionTime === -1 ? "NA": trialScore,
                discCond: row.discCond,
                dateTime: row.startTime
            }

            // Log missing data
            for (const col in formattedRow) {
                if (formattedRow[col] == null && col !== "responseKeys") {
                    console.warn(`Game ${row.cognitiveCentivizerId} with session number ${row.sessionNumber} is missing data for ${col}`)
                }
            }
            organizedRows.push(formattedRow)
            prevTrial = row.trialNum
            attemptNum += 1
            prevGameID = row.cognitiveCentivizerId
        })
        return res.status(201).json({
            success: true,
            sessions: organizedRows
        })
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: e.message
        })
    }
})

const engagement_pnumSQL = require('../sql/src/models/cognitive_centivizer_research/engagement_pnum');
router.route('/participantnumber/:studentNumber/:min/:max')
    .get(getParticipantNumber)
 /**
  * Retrieves particpant number given a student number and a min-max range for the participant numbers.
  * @param {object} req - has 3 parameters under req.params :
  * @param {string} req.params.studentNumber  - Represents the 10 digit student number.
  * @param {string} req.params.min            - Represents the minimum participant number.
  * @param {string} req.params.max            - Represents the maximum participant number.
  * @param {object} res - ...
  * @returns response object
  */
async function getParticipantNumber(req, res) {
    try {
        let min = parseInt(req.params.min);
        let max = parseInt(req.params.max);
        let pnum = await engagement_pnumSQL.findByPk(req.params.studentNumber);
        if (pnum === null) {
            //Not found, must generate
            pnum = await engagement_pnumSQL.max('participantNumber');
            //console.log(pnum)
            
            if  (!pnum) {
                pnum = min;
            } else {
                pnum = pnum += 1;
                if (pnum == max){
                    return res.status(500).json({
                        success: false,
                        message: "Error: Maximum number of participants reached."
                    })
                }
            }
            await engagement_pnumSQL.create({studentNumber: req.params.studentNumber, participantNumber: pnum});

            // Random generation method:
            /*const pnums = await engagement_pnumSQL.findAll({attributes: ['participantNumber']});
            const nums = new Set(Array.from(pnums, x => x.participantNumber));
            if (nums.size > max-min){
                return res.status(500).json({
                    success: false,
                    message: "Error: Maximum number of participants reached."
                })
            }
            let temp;
            while (pnum === null) {
                temp = Math.floor(Math.random() * (max-min)) + 1 + min;
                if (!(temp in nums)) {
                    await engagement_pnumSQL.create({studentNumber: req.params.studentNumber, participantNumber: temp});
                    pnum = temp;
                }
            }*/
        } else {
            pnum = pnum.participantNumber;
        }
        return res.status(200).json({
            success: true,
            participantNumber: pnum
        })
        
    } catch (e) {
        return res.status(500).json({
            success: false,
            message: e.message
        })
    }
}

module.exports = router;