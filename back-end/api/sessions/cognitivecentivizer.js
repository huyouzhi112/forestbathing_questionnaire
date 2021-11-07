"use strict";

const express = require('express');
const router = express.Router();
const logger = require('../../logger')
// Connect to database
// helper function
const helper = require('../../functions/helper')
const getIpAddress = require("../../controllers/getIPaddress")
const { UniqueConstraintError } = require("sequelize");
const tag_me_again = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme-again")
const tag_me_again_trials = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme-again-trials")
const tag_me_again_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme-again-interactions")
const tag_me_again_misses = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme-again-misses")

const tag_me_coda = require("../../sql/src/models/cognitive_centivizer_research/games/coda/tagme-coda")
const tag_me_coda_trials = require("../../sql/src/models/cognitive_centivizer_research/games/coda/tagme-coda-trials")

const tag_me_tune = require("../../sql/src/models/cognitive_centivizer_research/games/tune/tagme-tune")
const tag_me_tune_trials = require("../../sql/src/models/cognitive_centivizer_research/games/tune/tagme-tune-trials")

const tag_me_mood = require("../../sql/src/models/cognitive_centivizer_research/games/mood/tagme-mood")
const tag_me_mood_trials = require("../../sql/src/models/cognitive_centivizer_research/games/mood/tagme-mood-trials")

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
const tag_me_quick_buttonbox = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme-quick-buttonbox")

const tag_me_same = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme-same")
const tag_me_same_trials = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme-same-trials")
const tag_me_same_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme-same-interactions")
const tag_me_same_misses = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme-same-misses")

const tag_me_only = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme-only")
const tag_me_only_trials = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme-only-trials")
const tag_me_only_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme-only-interactions")
const tag_me_only_misses = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme-only-misses")
const participant_game_state = require("../../sql/src/models/cognitive_centivizer_research/participantGameState");

const tag_me_engagement = require("../../sql/src/models/cognitive_centivizer_research/games/engagement/tagme-engagement")
const tag_me_engagement_trials = require("../../sql/src/models/cognitive_centivizer_research/games/engagement/tagme-engagement-trials")
const tag_me_engagement_questionnaire = require("../../sql/src/models/cognitive_centivizer_research/games/engagement/tagme-engagement-questionnaire")

const uwo_clinical = require("../../sql/src/models/cognitive_centivizer_research/games/uwo-clinical/tagme-uwo-clinical")
const uwo_clinical_trials = require("../../sql/src/models/cognitive_centivizer_research/games/uwo-clinical/tagme-uwo-clinical-trials")
const uwo_clinical_survey = require("../../sql/src/models/cognitive_centivizer_research/games/uwo-clinical/tagme-uwo-clinical-survey")

const uwo_reliability = require("../../sql/src/models/cognitive_centivizer_research/games/uwo-reliability/tagme-uwo-reliability")
const uwo_reliability_trials = require("../../sql/src/models/cognitive_centivizer_research/games/uwo-reliability/tagme-uwo-reliability-trials")

router.post('/braintagger/participant', async function (req, res) {
    try {
        const participant = req.body.participant;
        const session = req.body.session;
        const studyId = req.body.studyId;
        const games = req.body.games;
        const game = req.body.game;
        const pgs = await participant_game_state.findOne({ where: { participantNumber: participant, sessionNumber: session, studyId: studyId } });
        let return_data = null;

        if (pgs === undefined || pgs === null) { // The row hasn't been created yet
            // Check to see that the games are found in the table
            if (!games.every(game => game in participant_game_state.rawAttributes)) {
                return res.status(400).json({
                    success: false,
                    message: "Some of the games are not found in the participant_game_state table"
                })
            }
            // Group games that need to be grouped
            let groups = [
              ["TagMeQuick600", "TagMeQuick800"],
              ["TagMeWhere700", "TagMeWhere800"],
              ["TagMeBigger800", "TagMeBigger1000"],
              ["TagMeAgainEasyOne", "TagMeAgainMediumOne", "TagMeAgainHardOne"],
              ["TagMeAgainEasyTwo", "TagMeAgainMediumTwo", "TagMeAgainHardTwo"],
              ["TagMeAgainEasy", "TagMeAgainMedium", "TagMeAgainHard"],
              ["TagMeAgainEasyTwoV2", "TagMeAgainMediumTwoV2", "TagMeAgainHardTwoV2"],
              ["TagMeMoodBaseline", "TagMeMoodAll", "TagMeMoodNeutral", "TagMeMoodFearful", "TagMeMoodHappy"]
            ];

            // Remove items not in game array
            groups = groups.filter(i=>{
                let k = i.filter(j=> {
                    let index = games.indexOf(j);
                    if (index > -1){
                        games.splice(index, 1);
                        return true;
                    }
                    return false;
                })
                return k.length != 0;
            })

            // Combine the games and group(s)
            games.push(...groups)
            let keys = games
            let query;
            if (studyId != "4eba0483-8b6b-470f-9d9a-29bb9a22ccc6") {
                // Generate random order
                keys = shuffle(games)
            }
            keys = keys.flat()
            query = { participantNumber: participant, sessionNumber: session, studyId: studyId, order: JSON.stringify(keys) }
            query[keys[0]] = 1;
            
            const user = await participant_game_state.create(query)

            return_data = user.dataValues;
        } else { // The row has been created already
            let keys = games
            let data = pgs.dataValues
                // 1 game available at a time order:
                if(game != null){
                    for(let i = 0; i < keys.length-1; i++) {
                        if(data[keys[i]] == 1){
                            data[keys[i]] = 2
                            data[keys[i+1]] = 1
                            break;
                        }
                    }
                }
            
            participant_game_state.update(data, { where: { participantNumber: participant, sessionNumber: session, studyId: studyId } }).then((result) => {
                // here your result is simply an array with number of affected rows
                //console.log(data[keys[0]] ,data[keys[0]] == 1);
            });
            return_data = data;
        }

        delete return_data.createdAt
        delete return_data.updatedAt

        return res.status(200).json({
            success: true,
            data: JSON.stringify(return_data)
        })
    } catch (e) {
        console.log(e)
        return res.status(500).json({
            success: false,
        })

    }
})

async function recordGame(name, moleDuration, participant, session, studyId) {
    try {
        const pgs = await participant_game_state.findAll({ where: { participantNumber: participant, sessionNumber: session, studyId: studyId } });
        let return_data = null;

        if (pgs === undefined || pgs.length == 0) {
            console.log("user does not exist in participant_game_state table")
            return true;
        } else {
            return_data = pgs[0].dataValues
            let order = JSON.parse(return_data.order);
            let re = new RegExp(name + ".*" + moleDuration, 'i');
            let keys = order.filter(item => item.match(re))
            if (keys.length === 0 && name in return_data) {
                keys = [name]
            }
            if (return_data[keys[0]] != 1){
                return false;
            }
            let update = {}
            // Lock the current game
            update[keys[0]] = 2;
            
            // Unlock the next game
            let i = order.indexOf(keys[0])
            i++
            if (i < order.length){
                update[order[i]] = 1
                console.log(update)
            }
            await participant_game_state.update(update, {
                where: { participantNumber: participant, sessionNumber: session, studyId: studyId }
            });
            return true;
        }
    } catch (e) {
        console.log(e)
    }
}


/**
 * This is the main route to record study data. It takes in a game's worth of data.
 */
router.post('/braintagger', async function (req, res) {
    logger.debug("POST /braintagger")
    logger.debug(req)
    try {
        let data = req.body
        let DB, trialDB, interactionDB, missDB, surveyDB;
        let preData = {
            totalTrials: data.totalTrials,
            studyId: data.studyId,
            sessionNumber: data.session,
            blockNumber: data.blockNum,
            orderNumber: data.orderNum,
            name: data.name,
            numHoles: data.numHoles,
            numRows: data.numRows,
            moleDuration: data.moleDuration,
            moleInterval: data.moleInterval,
            cryDuration: data.cryDuration,
            holeLayout: JSON.stringify(data.holeLayout),
            startTime: data.startTime,
            endTime: data.endTime,
            finalScore: data.finalScore,
            participantNumber: data.participant,
            language: data.language
        }

        const recorded = await recordGame(preData.name, preData.moleDuration, preData.participantNumber, preData.sessionNumber, preData.studyId)
        // if(!recorded) {
        //     console.log("Already recorded")
        //     return res.status(500).json({
        //         success: false,
        //         message: "Already recorded"
        //     })
        // }
        if (preData.studyId == "0b426c11-5bc5-4524-ade6-5ea365860dd2") { // Engagement Study
            preData.blockNumber = data.isPractice ? "practice" : "full";
            preData.rewardCondition = data.rewardCondition
            if (preData.name.includes("TagMeAgain")) {
                preData.nBack = data.nBack
            }

            DB = tag_me_engagement
            trialDB = tag_me_engagement_trials
            surveyDB = tag_me_engagement_questionnaire
        } else if (preData.studyId == "b3d7eed1-46a7-45e7-ac23-8fc9fe102fa8") { // UWO-Clinical Study
            delete preData.sessionNumber;
            preData.blockNumber = data.isPractice ? "practice" : "full";
            preData.rewardCondition = data.rewardCondition
            if (preData.name.includes("TagMeAgain")) {
                preData.nBack = data.nBack
                preData.maxMoleNum = data.maxMoleNum
                preData.congruentChance = data.congruentChance
            } else if (preData.name == "TagMeSwitch") {
                preData.consecutiveCount = data.consecutiveCount
            } else if (preData.name == "TagMeBigger") {
                preData.congruentChance = data.congruentChance
            } else if (preData.name == "TagMeWhere") {
                preData.highProbChance = data.highProbChance
                
            }

            DB = uwo_clinical
            trialDB = uwo_clinical_trials
            surveyDB = uwo_clinical_survey
        }else if (preData.studyId == "0466d9a4-3eaf-4697-93d7-c8d3ffcaa2bb") { // UWO-reliability Study
            delete preData.sessionNumber;
            preData.blockNumber = data.isPractice ? "practice" : "full";
            preData.rewardCondition = data.rewardCondition
            if (preData.name.includes("TagMeAgain")) {
                preData.nBack = data.nBack
                preData.maxMoleNum = data.maxMoleNum
                preData.congruentChance = data.congruentChance
            } else if (preData.name == "TagMeSwitch") {
                preData.consecutiveCount = data.consecutiveCount
            } else if (preData.name == "TagMeBigger") {
                preData.congruentChance = data.congruentChance
            } else if (preData.name == "TagMeWhere") {
                preData.highProbChance = data.highProbChance
                
            }

            DB = uwo_reliability
            trialDB = uwo_reliability_trials
        } else if (preData.name == "TagMeQuick") {
            DB = tag_me_quick
            trialDB = tag_me_quick_trials
            interactionDB = tag_me_quick_interactions
            missDB = tag_me_quick_misses
        } else if (preData.name == "TagMeSame") {
            DB = tag_me_same
            trialDB = tag_me_same_trials
            interactionDB = tag_me_same_interactions
            missDB = tag_me_same_misses
        } else if (preData.name == "TagMeOnly") {
            preData.hatChance = data.hatChance

            DB = tag_me_only
            trialDB = tag_me_only_trials
            interactionDB = tag_me_only_interactions
            missDB = tag_me_only_misses
        } else if (preData.name.includes("TagMeAgain")) {
            preData.nBack = data.nBack
            preData.maxMoleNum = data.maxMoleNum
            preData.congruentChance = data.congruentChance

            DB = tag_me_again
            trialDB = tag_me_again_trials
            interactionDB = tag_me_again_interactions
            missDB = tag_me_again_misses
        } else if (preData.name == "TagMeSwitch") {
            preData.consecutiveCount = data.consecutiveCount

            DB = tag_me_switch
            trialDB = tag_me_switch_trials
            interactionDB = tag_me_switch_interactions
            missDB = tag_me_switch_misses
        } else if (preData.name == "TagMeWhere") {
            preData.highProbChance = data.highProbChance

            DB = tag_me_where
            trialDB = tag_me_where_trials
            interactionDB = tag_me_where_interactions
            missDB = tag_me_where_misses
        } else if (preData.name == "TagMeBigger") {
            preData.congruentChance = data.congruentChance
            preData.maxMoleNum = data.maxMoleNum

            DB = tag_me_bigger
            trialDB = tag_me_bigger_trials
            interactionDB = tag_me_bigger_interactions
            missDB = tag_me_bigger_misses
        } else if (preData.name == "TagMeCoda") {
            preData.isPractice = data.isPractice

            DB = tag_me_coda
            trialDB = tag_me_coda_trials
        } else if (preData.name == "TagMeTune") {
            DB = tag_me_tune
            trialDB = tag_me_tune_trials
        } else if (preData.name.includes("TagMeMood")) {
            preData.blockNumber = data.isPractice ? "practice" : "full";

            DB = tag_me_mood
            trialDB = tag_me_mood_trials
        }else {
            throw Error("Invalid name of cognitive centivizer")
        }
        const aggregateData = await DB.create(preData)

        if (preData.studyId == "a0541493-092f-4f68-928d-e648d4d37048") { // Study data
            let studyData = {
                cognitiveCentivizerId: aggregateData.id,
                block: data.isPractice ? "practice" : "full",
                age: data.age,
                buttonBoxType: data.buttonBoxType,
            }
            const studyDataResponse = await tag_me_quick_buttonbox.create(studyData)
        }

        let preTrials = []
        let countId = 0
        let prevTrial;
        let attemptNum = 0;
        data.trials.forEach((t) => {
            let indTrial = {
                cognitiveCentivizerId: aggregateData.id,
                trialNum: t.trialNum,
                id: countId,
                startTime: t.startTime,
                holeIds: t.holeIds,
                moleTypes: t.moleTypes,

                holeId: t.holeId,
                reactionTime: t.reactionTime,
                moleType: t.moleType,
                interactionType: t.interactionType,
                scoreChange: t.scoreChange
            }
            countId++

            // Calculate the attempt number
            if (prevTrial != t.trialNum) {
                attemptNum = 0;
            }
            attemptNum++
            prevTrial = t.trialNum;

            if (preData.studyId == "0b426c11-5bc5-4524-ade6-5ea365860dd2") { // Engagement Study
                if (preData.name == "TagMeBigger") {
                    indTrial.isCongruent = t.isCongruent
                }
            } 
            if (preData.studyId == "b3d7eed1-46a7-45e7-ac23-8fc9fe102fa8") { // UWO Clinical Study
                if (preData.name == "TagMeBigger") {
                    indTrial.isCongruent = t.isCongruent
                } 
            } 
            if (preData.studyId == "0466d9a4-3eaf-4697-93d7-c8d3ffcaa2bb") { // UWO reliability Study
                if (preData.name == "TagMeBigger") {
                    indTrial.isCongruent = t.isCongruent
                } 
            } 
            if (preData.name == "TagMeQuick") {

            } else if (preData.name == "TagMeSame") {
                indTrial.waitTime = t.waitTime
                indTrial.targetColour = t.targetColour

            } else if (preData.name == "TagMeOnly") {

            } else if (preData.name.includes("TagMeAgain")) {

            } else if (preData.name == "TagMeSwitch") {
                indTrial.rule = t.rule
                indTrial.ruleSwitch = t.ruleSwitch
            } else if (preData.name == "TagMeWhere") {
                indTrial.highProbHole = t.highProbHole
                indTrial.holeProb = t.holeProb
            } else if (preData.name == "TagMeBigger") {
                indTrial.greaterNumber = t.greaterNumber
            } else if (preData.name == "TagMeCoda") {
                indTrial.correctResponse = t.correctResponse;
                indTrial.responseKeys = t.responseKeys
                indTrial.discCond = t.condition
                indTrial.word = t.word
                indTrial.picture = t.picture
            } else if (preData.name == "TagMeTune") {
                const trialScore = t.scoreChange + (t.correctResponse === t.responseKey ? 1 : -1)

                indTrial.correctResponse = t.correctResponse;
                indTrial.responseKeys = t.responseKey;
                indTrial.accuracy = t.correctResponse === t.responseKey ? 1 : 0;
                indTrial.trialScore = trialScore;
                indTrial.target = t.target;
                indTrial.tune = t.tune;
                indTrial.blockNumber = t.blockNum;  // Each tune game has 4 blocks
                indTrial.prime = t.prime;
            } else if(preData.name.includes("TagMeMood")) {
                if (t.distractorLocations.length !== t.distractorExpressions.length) {
                    return res.status(400).json({
                        success: false,
                        message: "distractors locations and distractor expressions must have the same length"
                    })
                }
                const accuracy = t.interactionType.includes("correct")

                const trialScore = t.scoreChange + (accuracy ? 1 : -1)
                
                indTrial.accuracy = accuracy;
                indTrial.trialScore = trialScore;
                indTrial.target = t.target;

                // make sure these match frontend 
                indTrial.responseLocation = t.holeId
                indTrial.isSameTargetExpression = t.isSameTargetExpression
                indTrial.isSameTargetLocation = t.isSameTargetLocation
                indTrial.isSameDistractorExpression = t.isSameDistractorExpression

                // Targets
                indTrial.firstTargetExpression = t.targetExpressions.length > 0 ? t.targetExpressions[0]: null
                indTrial.firstTargetLocation = t.targetLocations.length > 0 ? t.targetLocations[0]: null
                indTrial.secondTargetExpression = t.targetExpressions.length > 1 ? t.targetExpressions[1]: null
                indTrial.secondTargetLocation = t.targetLocations.length > 1 ? t.targetLocations[1]: null

                // Distractors
                indTrial.firstDistractorLocation = t.distractorLocations.length > 0 ? t.distractorLocations[0] : null
                indTrial.secondDistractorLocation = t.distractorLocations.length > 1 ? t.distractorLocations[1] : null
                indTrial.firstDistractorExpression = t.distractorExpressions.length > 0 ? t.distractorExpressions[0]: null
                indTrial.secondDistractorExpression = t.distractorExpressions.length > 1 ? t.distractorExpressions[1]: null
                indTrial.isDistractorTrial = t.hasDistractor
                indTrial.isDistractorHit = t.distractorLocations.includes(t.holeId);
                indTrial.targetThere = t.hasTarget
                indTrial.attemptNum = attemptNum
            } else {
                throw Error("Invalid name of cognitive centivizer")
            }
            preTrials.push(indTrial)
        })
        //console.log(preTrials);
        const trials = await trialDB.bulkCreate(preTrials)

        if (typeof surveyDB !== 'undefined' && data.survey) {
            let preQuestions = []
            
            if (preData.studyId == "0b426c11-5bc5-4524-ade6-5ea365860dd2") { // Engagement Study
                let qNames = {
                    a1 :"easyInstruction",
                    a2: "enjoyment",
                    a3: "frustration",
                    a4: "concentrationDifficulty",
                    a5: "wellPerformed",
                    a6: "mentalStimulation",
                    a7: "boredom",
                    a8: "effort",
                    a9: "repetitiveness",
                    a10: "takeAgain",
                    a11: "referral",
                    a12: "taskFinishing"
                }
                
                for (var key of Object.keys(data.survey)) {
                    if (key == 'step') {
                        continue;
                    }
                    let indQuestion = {
                        engagementId: aggregateData.id,
                        studyId: preData.studyId,
                        sessionNumber: preData.sessionNumber,
                        blockNumber: preData.blockNumber,
                        orderNumber: preData.orderNumber,
                        participantNumber: preData.participantNumber,
                        //participantId: NULL, // TODO
                        name: preData.name,
                        startTime: preData.startTime,
                        endTime: preData.endTime,
                        rewardCondition: preData.rewardCondition,
                        engagementQ: qNames[key],
                        ratings: data.survey[key]
                    }

                    preQuestions.push(indQuestion)
                }
            } 
            if (preData.studyId == "b3d7eed1-46a7-45e7-ac23-8fc9fe102fa8") { // UWO Clinical Study
                let indQuestion = {
                    cognitiveCentivizerId: aggregateData.id,
                    studyId: preData.studyId,
                    ratings: data.survey,
                    participantNumber: preData.participantNumber,
                }

                preQuestions.push(indQuestion)
            }
            
            //console.log(preQuestions);
            const questions = await surveyDB.bulkCreate(preQuestions)
        }
        return res.status(200).json({
            success: true,
            message: "Successfully uploaded data",
            aggregateData: aggregateData,
            trials: trials

        })
    } catch (e) {
        if (e instanceof UniqueConstraintError) {
            logger.debug("Duplicate data")
            return res.status(409).json({
                success: false,
                message: "Duplicate game data"
            })
        } else {
            logger.debug('@@@@@@@@@@@@', e)
            console.log(e)
            return res.status(500).json({
                success: false,
                message: e.message
            })

        }
    }
})
const sequelize = require('../../sql/database/connection');
const tagmeMood = require('../../sql/src/models/cognitive_centivizer_research/games/mood/tagme-mood');
router.get('/braintagger/lastsession/:studyID/:gameName/:pNum/:sessionNum/:isPractice', async function (req, res) {
    try {
        let query = '';
        if(req.params.studyID == 'engagement') {
            const blockNumberFilter = req.params.isPractice == "true" ? "practice" : "full";
            // Since table names are plural this will break for anything that doesn't just add an 's'.
            query = `SELECT JSON_OBJECT('participantNumber', participantNumber, 'finalScore', finalScore) FROM  \`production_database\`.\`tagme-`+req.params.studyID+`s\`
            WHERE name = :gameName AND participantNumber = :pNum AND sessionNumber != :sessionNum AND blockNumber = '` + blockNumberFilter + `'
            ORDER BY endTime DESC
            LIMIT 1;`;
        } else {
            //Not implemented for others
            return res.status(422).json({ success: false, message: "Study not supported." })
        }

        const lastScore = await sequelize.query(query,
            {
                replacements: { 
                                studyID: req.params.studyID,
                                gameName: req.params.gameName,
                                pNum: req.params.pNum,
                                sessionNum: req.params.sessionNum },
                type: sequelize.QueryTypes.SELECT
            }
        )

        return res.status(201).json({
            success: true,
            body: (lastScore.length==0 ? lastScore : lastScore[0]["JSON_OBJECT('participantNumber', participantNumber, 'finalScore', finalScore)"])
        })
    } catch (e) {
        return res.status(500).json({ success: false, message: e.message })
    }
})

/**
 * Route that retrieves leaderboard data.
 * @name get/leaderboard
 * @param {string} path - Path added to this router's URL
 * @param {callback=getLeaderboard} dataInserter - Express middleware.
 */
router.get('/braintagger/leaderboard/:studyID/:gameName/:pNum/:total/:isPractice', getLeaderboard);
/**
 *Retrieves the most recent scores for a couple players for a given study, game, and block.
 * @param {object} req - has 5 parameters under req.params :
 * @param {string} req.params.studyID     - The id of the study to query.
 * @param {string} req.params.gameName    - The name of the game to search for.
 * @param {string} req.params.pNum        - Which player should be ignored as they are the active one.
 * @param {string} req.params.total       - How many previous players should be in the returned list.
 * @param {string} req.params.isPractice  - Whether it was a practice block ('true' or 'false').
 * @param {object} res - ...
 * @returns {status} - status object with an array in the body.
 */
async function getLeaderboard(req, res) {
    try {
        let query = '';
        if (req.params.studyID == 'engagement') {
            const blockNumberFilter = req.params.isPractice == "true" ? "practice" : "full";
            // Since table names are plural this will break for anything that doesn't just add an 's'.
            // This query finds the most recent time each player has played in the relevant game/practise type and returns their values for the req.params.total most recent players. The resulting JSON array is unordered.
            query = `SELECT "array", JSON_ARRAYAGG( JSON_OBJECT( 'participantNumber', participantNumber, 'finalScore', finalScore)) FROM 
                (SELECT t1.participantNumber, t1.finalScore FROM 
                (SELECT * FROM \`tagme-`+ req.params.studyID + `s\` 
                WHERE name = '`+ req.params.gameName + `' AND participantNumber != ` + req.params.pNum + ` AND blockNumber = '` + blockNumberFilter + `') AS t1
                LEFT JOIN 
                (SELECT * FROM \`tagme-`+ req.params.studyID + `s\` 
                WHERE name = '`+ req.params.gameName + `' AND participantNumber != ` + req.params.pNum + ` AND blockNumber = '` + blockNumberFilter + `') AS t2
                ON t1.participantNumber = t2.participantNumber
                AND t1.endTime < t2.endTime
                WHERE t2.id IS NULL
                ORDER BY t1.endTime DESC
                LIMIT `+req.params.total+`) AS json;`;
        } else {
            //Not implemented for others
            return res.status(422).json({ success: false, message: "Study not supported." })
        }
        
            
        const lastTen = await sequelize.query(query,
            {
                replacements: { 
                                studyID: req.params.studyID, //replacements not used
                                gameName: req.params.gameName,
                                pNum: req.params.pNum }, 
                type: sequelize.QueryTypes.SELECT
            }
        )

        let result = lastTen[0]["JSON_ARRAYAGG( JSON_OBJECT( 'participantNumber', participantNumber, 'finalScore', finalScore))"]; //Not sure why it returns with this structure/name
        if (result === null) {
            result = []
        } else {
            result.sort((a, b) => b.finalScore - a.finalScore);
        }

        return res.status(201).json({
            success: true,
            body: (result ? result : [])
        })
    } catch (e) {
        return res.status(500).json({ success: false, message: e.message })
    }
}

function shuffle(array) {
    let counter = array.length;

    // While there are elements in the array
    while (counter > 0) {
        // Pick a random index
        let index = Math.floor(Math.random() * counter);

        // Decrease counter by 1
        counter--;

        // And swap the last element with it
        let temp = array[counter];
        array[counter] = array[index];
        array[index] = temp;
    }

    return array;
}

// Incase flat is not implemented
Object.defineProperty(Array.prototype, 'flat', {
    value: function(depth = 1) {
      return this.reduce(function (flat, toFlatten) {
        return flat.concat((Array.isArray(toFlatten) && (depth>1)) ? toFlatten.flat(depth-1) : toFlatten);
      }, []);
    }
});

module.exports = router;
