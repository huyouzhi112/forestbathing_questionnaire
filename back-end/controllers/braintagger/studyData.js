"use strict";
/**
 * This file contains functions to record or retrieve raw study data.
 */

const logger = require('../../logger')
//const { DistractorLengthError } = require("./braintaggerErrors.js");
const { UniqueConstraintError } = require("sequelize");

const query = require('./query');
const ResearcherSQL = require('../../sql/src/models/cognitive_centivizer_research/researcher')
const ResearcherRoleSQL = require('../../sql/src/models/cognitive_centivizer_research/cognitiveResearcherRole')
const StudySQL = require('../../sql/src/models/cognitive_centivizer_research/cognitiveStudy')

const brpUsers = require('../../sql/src/models/braintaggerResearcherUsers')
const brpProjects = require('../../sql/src/models/braintaggerResearcherProjects')

const global = require('../globals')
const errors_list = require('../errors')

const sequelize = require('../../sql/database/connection')

// Connect to database

const tag_me_again = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme_again")
const tag_me_again_trials = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme_again_trials")
const tag_me_again_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme_again_interactions")
const tag_me_again_misses = require("../../sql/src/models/cognitive_centivizer_research/games/again/tagme_again_misses")

const tag_me_coda = require("../../sql/src/models/cognitive_centivizer_research/games/coda/tagme_coda")
const tag_me_coda_trials = require("../../sql/src/models/cognitive_centivizer_research/games/coda/tagme_coda_trials")

const tag_me_tune = require("../../sql/src/models/cognitive_centivizer_research/games/tune/tagme_tune")
const tag_me_tune_trials = require("../../sql/src/models/cognitive_centivizer_research/games/tune/tagme_tune_trials")

const tag_me_mood = require("../../sql/src/models/cognitive_centivizer_research/games/mood/tagme_mood")
const tag_me_mood_trials = require("../../sql/src/models/cognitive_centivizer_research/games/mood/tagme_mood_trials")

const tag_me_bigger = require("../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme_bigger")
const tag_me_bigger_trials = require("../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme_bigger_trials")
const tag_me_bigger_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme_bigger_interactions")
const tag_me_bigger_misses = require("../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme_bigger_misses")

const tag_me_switch = require("../../sql/src/models/cognitive_centivizer_research/games/switch/tagme_switch")
const tag_me_switch_trials = require("../../sql/src/models/cognitive_centivizer_research/games/switch/tagme_switch_trials")
const tag_me_switch_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/switch/tagme_switch_interactions")
const tag_me_switch_misses = require("../../sql/src/models/cognitive_centivizer_research/games/switch/tagme_switch_misses")

const tag_me_where = require("../../sql/src/models/cognitive_centivizer_research/games/where/tagme_where")
const tag_me_where_trials = require("../../sql/src/models/cognitive_centivizer_research/games/where/tagme_where_trials")
const tag_me_where_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/where/tagme_where_interactions")
const tag_me_where_misses = require("../../sql/src/models/cognitive_centivizer_research/games/where/tagme_where_misses")

const tag_me_quick = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme_quick")
const tag_me_quick_trials = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme_quick_trials")
const tag_me_quick_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme_quick_interactions")
const tag_me_quick_misses = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme_quick_misses")
const tag_me_quick_buttonbox = require("../../sql/src/models/cognitive_centivizer_research/games/quick/tagme_quick_buttonbox")

const tag_me_same = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme_same")
const tag_me_same_trials = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme_same_trials")
const tag_me_same_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme_same_interactions")
const tag_me_same_misses = require("../../sql/src/models/cognitive_centivizer_research/games/same/tagme_same_misses")

const tag_me_only = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme_only")
const tag_me_only_trials = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme_only_trials")
const tag_me_only_interactions = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme_only_interactions")
const tag_me_only_misses = require("../../sql/src/models/cognitive_centivizer_research/games/only/tagme_only_misses")
const participant_game_state = require("../../sql/src/models/cognitive_centivizer_research/participantGameState");

const tag_me_engagement = require("../../sql/src/models/cognitive_centivizer_research/studies/engagement/tagme_engagement")
const tag_me_engagement_trials = require("../../sql/src/models/cognitive_centivizer_research/studies/engagement/tagme_engagement_trials")
const tag_me_engagement_questionnaire = require("../../sql/src/models/cognitive_centivizer_research/studies/engagement/tagme_engagement_questionnaire")

const uwo_clinical = require("../../sql/src/models/cognitive_centivizer_research/studies/uwo_clinical/tagme_uwo_clinical")
const uwo_clinical_trials = require("../../sql/src/models/cognitive_centivizer_research/studies/uwo_clinical/tagme_uwo_clinical_trials")
const uwo_clinical_survey = require("../../sql/src/models/cognitive_centivizer_research/studies/uwo_clinical/tagme_uwo_clinical_survey")

const uwo_reliability = require("../../sql/src/models/cognitive_centivizer_research/studies/uwo_reliability/tagme_uwo_reliability")
const uwo_reliability_trials = require("../../sql/src/models/cognitive_centivizer_research/studies/uwo_reliability/tagme_uwo_reliability_trials")

const uwo_adversity = require("../../sql/src/models/cognitive_centivizer_research/studies/uwo_adversity/tagme_uwo_adversity")
const uwo_adversity_trials = require("../../sql/src/models/cognitive_centivizer_research/studies/uwo_adversity/tagme_uwo_adversity_trials")

const tagme_ltc = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
const tagme_ltc_trials = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');
require('../../sql/src/associations/associations_ltc');

// const ltcController = require('./ltcController');
const participantMoleDuration = require("./participantMoleDuration");

const tagme_ham = require('../../sql/src/models/cognitive_centivizer_research/studies/ham/tagme_ham');
const tagme_ham_trials = require('../../sql/src/models/cognitive_centivizer_research/studies/ham/tagme_ham_trials');


const participantGameState = require("./participantGameState.js");
const { parseStream } = require('@fast-csv/parse');
const { set } = require('../../redis/connection');
/**
 * Records the the data for a game in the database.
 * @param {JSON} data The data to be recorded, see below for format.
 * @returns aggregateData, trials, where aggregateData is the game info recorded and trials is the trial info recorded
 */
async function recordGameData(data) {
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
        language: data.language,
        trials: data.trials,
    }
    // console.log(preData.trials,preData.studyId, preData.name);
    let recorded;

    // LTC or HAM
    if (preData.studyId === "adb5fa0a-f7d8-4664-a756-af35bbc11ae5" || preData.studyId === "098fd764-9c50-464e-adb8-e197314ed7c2") {
      await participantMoleDuration.postMoleDuration(preData.participantNumber, preData.studyId, preData.name, preData.moleDuration, data.LTCName, data.tabletID);
      recorded = true;
      // Don't need the game state to lock / unlock game since we always start with TagMeQuick
      // recorded = await ltcController.setGameState(preData.participantNumber, preData.studyId, preData.name, preData.trials, preData.moleDuration);
    } else {
      recorded = await participantGameState.setGameState(preData.name, preData.moleDuration, preData.participantNumber, preData.sessionNumber, preData.studyId)
        // if(!recorded) {
        //     console.log("Already recorded")
        //     return res.status(500).json({
        //         success: false,
        //         message: "Already recorded"
        //     })
        // }
    }

    if (preData.studyId == "0b426c11-5bc5-4524-ade6-5ea365860dd2") { // Engagement Study
        preData.blockNumber = data.isPractice ? "practice" : "full";
        preData.rewardCondition = data.rewardCondition
        if (preData.name.includes("TagMeAgain")) {
            preData.nBack = data.nBack
        }

        DB = tag_me_engagement
        trialDB = tag_me_engagement_trials
        surveyDB = tag_me_engagement_questionnaire
    } else if (preData.studyId == "b3d7eed1-46a7-45e7-ac23-8fc9fe102fa8") { // uwo_Clinical Study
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
    } else if (preData.studyId == "0466d9a4-3eaf-4697-93d7-c8d3ffcaa2bb") { // uwo_reliability Study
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
    } else if (preData.studyId == "7c191028-af78-45a7-8074-cbdd1561c33d") { // uwo_Adversity Study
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

        DB = uwo_adversity
        trialDB = uwo_adversity_trials
    } else if (preData.studyId == "adb5fa0a-f7d8-4664-a756-af35bbc11ae5") { // LTC
        delete preData.sessionNumber;
        delete preData.blockNumber;
        preData.rewardCondition = data.rewardCondition
        preData.LTCName = data.LTCName
        preData.tabletID = data.tabletID
        if (preData.name.includes("TagMeAgain")) {
            preData.nBack = data.nBack
            preData.maxMoleNum = data.maxMoleNum
            preData.congruentChance = data.congruentChance
        } else if (preData.name == "TagMeWhere") {
            preData.highProbChance = data.highProbChance 
        }

        DB = tagme_ltc;
        trialDB = tagme_ltc_trials;
    } else if (preData.studyId == "098fd764-9c50-464e-adb8-e197314ed7c2") { // HAM
        delete preData.sessionNumber;
        delete preData.blockNumber;
        preData.rewardCondition = data.rewardCondition
        preData.userId = data.userId;
        if (preData.name.includes("TagMeAgain")) {
            preData.nBack = data.nBack
            preData.maxMoleNum = data.maxMoleNum
            preData.congruentChance = data.congruentChance
        } else if (preData.name == "TagMeWhere") {
            preData.highProbChance = data.highProbChance 
        }

        DB = tagme_ham;
        trialDB = tagme_ham_trials;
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
        throw Error("Invalid study or game name")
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
    if (preData.studyId == "52b6c5cf-c1b3-4338-83f6-52f3c1e37eb7") { // BRP
        preData.projectId = data.projectId;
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
        } else if (preData.studyId == "b3d7eed1-46a7-45e7-ac23-8fc9fe102fa8") { // UWO Clinical Study
            if (preData.name == "TagMeBigger") {
                indTrial.isCongruent = t.isCongruent
            } 
        } else if (preData.studyId == "0466d9a4-3eaf-4697-93d7-c8d3ffcaa2bb") { // UWO reliability Study
            if (preData.name == "TagMeBigger") {
                indTrial.isCongruent = t.isCongruent
            } 
        } else if (preData.studyId == "7c191028-af78-45a7-8074-cbdd1561c33d") { // UWO adversity Study
            if (preData.name == "TagMeBigger") {
                indTrial.isCongruent = t.isCongruent
            } 
        } else if (preData.studyId == "adb5fa0a-f7d8-4664-a756-af35bbc11ae5") { // LTC
            indTrial.moleDuration = t.moleDuration;
        } else if (preData.studyId == "098fd764-9c50-464e-adb8-e197314ed7c2") { // HAM
            indTrial.moleDuration = t.moleDuration;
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
                const err = new Error("distractor locations and distractor expressions must have the same length");
                err.code = 422;
                throw err;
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
    return aggregateData, trials;
}

/**
  * Retrieves all data for a given study.
  * @param {string} user_type  - The type of user making the request (researcher or system).
  * @param {string} userID     - The sql id of the researcher making the request.
  * @param {string} studyId      - The sql id of the study.
  * @param {string} participant - Unsupported! Would filter by this as a participantNumber if it was.
  * @returns json array with all trials and questions for the given study
  */
async function getStudyData(user_type, userID, studyId, participant) {
    if (user_type == global.researcher) {
        const researcher = await ResearcherSQL.findByPk(userID)
        if (!researcher) {
            const err = new Error("Unable to fetch researcherID: " + userID);
            err.code = 404;
            throw err;
        }
        const study = await StudySQL.findByPk(studyId)
        if (!study) {
            const err = new Error("Unable to fetch studyID: " + studyId);
            err.code = 404;
            throw err;
        }
        if(study.headResearcherId !=researcher.id){
            const err = new Error("Unauthorized");
            err.code = 401;
            throw err;
        }
    } else if (user_type == global.system) {

    } else {
        const err = new Error("You must be a researcher of this study to fetch the data");
        err.code = 401;
        throw err;
    }

    var selectQuery;
    switch(studyId) {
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
                FROM \`production_database\`.\`tagme_tune_trials\`) as data 
                JOIN (
                SELECT  id, participantNumber, sessionNumber, studyId
                FROM \`production_database\`.\`tagme_tunes\`
                WHERE studyId=:studyId
                ) AS game
                ON data.cognitiveCentivizerId=game.id
                ORDER BY cognitiveCentivizerId, trialNum, reactionTime;`
            break;
        case "41fbe28e-0def-4c9a-82d2-23a8e74a629b": // TAG-ME-MOOD
            selectQuery = `SELECT * FROM (
                SELECT 
                cognitiveCentivizerId, startTime, trialNum, reactionTime, scoreChange, trialScore, responseLocation, accuracy, firstTargetLocation, secondTargetLocation, isSameTargetLocation, firstTargetExpression, secondTargetExpression, isSameTargetExpression, isDistractorTrial, firstDistractorLocation, firstDistractorExpression, secondDistractorLocation, secondDistractorExpression, isSameDistractorExpression, isDistractorHit, attemptNum, targetThere
                FROM \`production_database\`.\`tagme_mood_trials\`) as data 
                JOIN (
                SELECT  id, participantNumber, sessionNumber, studyId, blockNumber, name as gameName
                FROM \`production_database\`.\`tagme_moods\`
                WHERE studyId=:studyId
                ) AS game
                ON data.cognitiveCentivizerId=game.id
                ORDER BY cognitiveCentivizerId, trialNum, attemptNum;`
            break;
        case "a0541493-092f-4f68-928d-e648d4d37048": // TAG-ME-BUTTON BOX 
            selectQuery = `SELECT * FROM (SELECT id, participantNumber, sessionNumber, studyId, startTime, endTime, name, finalScore
                FROM \`production_database\`.\`tagme_quicks\`
                WHERE studyId='a0541493-092f-4f68-928d-e648d4d37048') as game
                JOIN (SELECT 
                cognitiveCentivizerId, trialNum, reactionTime, interactionType, scoreChange, holeId, holeIds
                FROM \`production_database\`.\`tagme_quick_trials\`) as trial 
                ON trial.cognitiveCentivizerId = game.id
                JOIN (SELECT * FROM \`production_database\`.\`tagme_quick_buttonboxes\`) AS buttonBox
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
                        \`production_database\`.\`tagme_engagements\`) AS game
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
                        \`production_database\`.\`tagme_engagement_trials\`) AS data ON data.gameID = game.id) 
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
                        \`production_database\`.\`tagme_engagements\`) AS game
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
                        \`production_database\`.\`tagme_engagement_questionnaires\`) AS questionnaire ON questionnaire.gameID = game.id)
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
                        \`production_database\`.\`tagme_uwo_clinicals\`) AS game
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
                        \`production_database\`.\`tagme_uwo_clinical_trials\`) AS data ON data.gameID = game.id) 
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
                        \`production_database\`.\`tagme_uwo_clinicals\`) AS game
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
                        \`production_database\`.\`tagme_uwo_clinical_surveys\`) AS questionnaire ON questionnaire.gameID = game.id)
                ORDER BY startTime desc, trialNum) as final;`
            break;
        case "0466d9a4-3eaf-4697-93d7-c8d3ffcaa2bb": // UWO Reliability study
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
                        \`production_database\`.\`tagme_uwo_reliabilities\`) AS game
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
                        \`production_database\`.\`tagme_uwo_reliability_trials\`) AS data ON data.gameID = game.id) 
                ORDER BY startTime desc, trialNum) as final;`
            break;
        case "7c191028-af78-45a7-8074-cbdd1561c33d": // UWO Adversity study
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
                        \`production_database\`.\`tagme_uwo_adversities\`) AS game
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
                        \`production_database\`.\`tagme_uwo_adversity_trials\`) AS data ON data.gameID = game.id) 
                ORDER BY startTime desc, trialNum) as final;`
            break;
        case "adb5fa0a-f7d8-4664-a756-af35bbc11ae5": //LTC
            break;
        case "098fd764-9c50-464e-adb8-e197314ed7c2": //HAM
            break;
        default:
            selectQuery = query;
    }

    let allDataCombined;
    if (selectQuery) {
        allDataCombined = await sequelize.query(selectQuery,
            {
                replacements: { studyId: studyId},
                type: sequelize.QueryTypes.SELECT
            }
        );
    } else {
        let game_table = null;
        if (studyId == 'adb5fa0a-f7d8-4664-a756-af35bbc11ae5') { // LTC
            // Putting association here for now, should be defined in a function in the model and then processed after all models are imported
            tagme_ltc_trials.belongsTo(tagme_ltc, {foreignKey: 'cognitiveCentivizerId'});
            // Query data
            allDataCombined = await tagme_ltc_trials.findAll({
                include: {
                    model: tagme_ltc,
                    required: true,
                    attributes: [
                        'LTCName',
                        'tabletID',
                        'participantNumber',
                        ['blockNumber', 'block'],
                        'congruentChance',
                        'startTime',
                        'endTime',
                        'finalScore',
                        'name',
                    ]
                },
                order: [
                    [tagme_ltc,'startTime', 'DESC'],
                    ['trialNum', 'ASC']
                ],
                attributes: [
                    'holeProb',
                    'holeIds',
                    'holeId',
                    'interactionType',
                    'moleTypes',
                    'reactionTime',
                    'rule',
                    'ruleSwitch',
                    'moleDuration'
                    ],
                }
            )
            game_table = 'tagme_ltc'
            
        } else if (studyId == '098fd764-9c50-464e-adb8-e197314ed7c2') { // HAM
            // Putting association here for now, should be defined in a function in the model and then processed after all models are imported
            tagme_ham_trials.belongsTo(tagme_ham, {foreignKey: 'cognitiveCentivizerId'});
            // Query data
            allDataCombined = await tagme_ham_trials.findAll({
                include: {
                    model: tagme_ham,
                    required: true,
                    attributes: [
                        'userId',
                        'participantNumber',
                        ['blockNumber', 'block'],
                        'congruentChance',
                        'startTime',
                        'endTime',
                        'finalScore',
                        'name',
                    ]
                },
                order: [
                    [tagme_ham,'startTime', 'DESC'],
                    ['trialNum', 'ASC']
                ],
                attributes: [
                    'holeProb',
                    'holeIds',
                    'holeId',
                    'interactionType',
                    'moleTypes',
                    'reactionTime',
                    'rule',
                    'ruleSwitch',
                    'moleDuration'
                    ],
                }
            )
            
            game_table = 'tagme_ham'
        }

        // Flatten data from game if not raw query:
        if (game_table) {
            for (let i = 0; i < allDataCombined.length; i++) {
                if (game_table in allDataCombined[i].dataValues) {
                    for (let tag in allDataCombined[i].dataValues[game_table].dataValues){
                        allDataCombined[i].dataValues[tag] = allDataCombined[i].dataValues[game_table].dataValues[tag] // This assumes there are no name collisions
                    }
                    delete allDataCombined[i].dataValues[game_table]
                }
                allDataCombined[i] = allDataCombined[i].dataValues;
            }
        }
        
    }
    return allDataCombined;
}

// Maps game names to their sequelize models
// TODO: make sure the names are right
const GAME_DB_DICT = {
    'quick': {'game':tag_me_quick, 'trial': tag_me_quick_trials, 'includeName': 'tagme_quick'},
    'againEasy': {'game':tag_me_again, 'trial': tag_me_again_trials, 'includeName': 'tagme_again'},
    'againMedium': {'game':tag_me_again, 'trial': tag_me_again_trials, 'includeName': 'tagme_again'},
    'againHard': {'game':tag_me_again, 'trial': tag_me_again_trials, 'includeName': 'tagme_again'},
    'where': {'game':tag_me_where, 'trial': tag_me_where_trials, 'includeName': 'tagme_where'},
    'switch': {'game':tag_me_switch, 'trial': tag_me_switch_trials, 'includeName': 'tagme_switch'},
    'bigger': {'game':tag_me_bigger, 'trial': tag_me_bigger_trials, 'includeName': 'tagme_bigger'},
    'only': {'game':tag_me_only, 'trial': tag_me_only_trials, 'includeName': 'tagme_only'},
    'same': {'game':tag_me_same, 'trial': tag_me_same_trials, 'includeName': 'tagme_same'},
    'tune': {'game':tag_me_tune, 'trial': tag_me_tune_trials, 'includeName': 'tagme_tune'},
    'mood': {'game':tag_me_mood, 'trial': tag_me_mood_trials, 'includeName': 'tagme_mood'},
    'coda': {'game':tag_me_coda, 'trial': tag_me_coda_trials, 'includeName': 'tagme_coda'},
}
/**
  * Retrieves all data for a given study.
  * @param {string} user_type  - The type of user making the request (brpuser or system).
  * @param {string} userID     - The sql id of the researcher making the request.
  * @param {string} projectId      - The sql id of the study.
  * @param {string} participant - Unsupported! Would filter by this as a participantNumber if it was.
  * @returns json array with all trials and questions for the given study
  */
 async function getProjectData(user_type, userID, projectId, participant) {
    let project;
    if (user_type == global.brpUser) {
        const researcher = await brpUsers.findByPk(userID)
        if (!researcher) {
            const err = new Error("Unable to fetch brpUserID: " + userID);
            err.code = 404;
            throw err;
        }
        project = await brpProjects.findByPk(projectId)
        if (!project) {
            const err = new Error("Unable to fetch brpProjectID: " + projectId);
            err.code = 404;
            throw err;
        }
        // if(project.headResearcherId != researcher.id){ //TODO verify access
        //     const err = new Error("Unauthorized");
        //     err.code = 401;
        //     throw err;
        // }
    } else if (user_type == global.system) {

    } else {
        const err = new Error("You must be a BRP user to fetch this data");
        err.code = 401;
        throw err;
    }

    let allDataCombined;
    //throw Error(JSON.stringify(project))
    let games = project.games.split(",");
    let attributes = new Set();
    for (let i = 0; i < games.length; i++) {
        // Putting association here for now
        let gameDB = GAME_DB_DICT[games[i]].game;
        let trialDB = GAME_DB_DICT[games[i]].trial;
        trialDB.belongsTo(gameDB, {foreignKey: 'cognitiveCentivizerId'});
        // Query data
        allDataCombined = await trialDB.findAll({
            include: {
                model: gameDB,
                required: true,
                attributes: {exclude: ['createdAt','updatedAt']},
                where: {studyId: "52b6c5cf-c1b3-4338-83f6-52f3c1e37eb7"},
            },
            attributes: {exclude: ['createdAt','updatedAt']},
            order: [
                [gameDB,'startTime', 'DESC'],
                ['trialNum', 'ASC']
            ]
            }
        )
       /*  {"cognitiveCentivizerId":"cd26dc34-343e-4812-805f-7fdaf2918fb9","trialNum":1,"startTime":"2022-03-10T00:42:48.000Z","holeIds":"4","moleTypes":"regular","holeId":4,"reactionTime":587,"moleType":"regular","interactionType":"correct hit","scoreChange":1,
        "tagme_quick":{"id":"cd26dc34-343e-4812-805f-7fdaf2918fb9","studyId":"52b6c5cf-c1b3-4338-83f6-52f3c1e37eb7","projectId":null,"sessionNumber":"1","blockNumber":0,"orderNumber":0,"participantNumber":"2","participantId":null,"name":"TagMeQuick","numHoles":6,"numRows":2,"moleDuration":800,"moleInterval":800,"cryDuration":500,"holeLayout":"[[0,1,2],[3,4,5]]","startTime":"2022-03-10T00:42:47.000Z","endTime":"2022-03-10T00:43:07.000Z","finalScore":10,"language":"en","totalTrials":10}} */
       // throw Error(JSON.stringify(allDataCombined[0]))
        // Flatten data
        for (let i = 0; i < allDataCombined.length; i++) {
            for (let j = 0; j < games.length; j++) {
                //throw Error(GAME_DB_DICT[games[j]].game.Model))
                let tableName = GAME_DB_DICT[games[j]].includeName;
                if (tableName in allDataCombined[i].dataValues) {
                    for (let tag in allDataCombined[i].dataValues[tableName].dataValues){
                        allDataCombined[i].dataValues[tag] = allDataCombined[i].dataValues[tableName].dataValues[tag] // This assumes there are no name collisions
                    }
                    delete allDataCombined[i].dataValues[tableName]
                }
            }
            allDataCombined[i] = allDataCombined[i].dataValues;
        }
        // Fill in attributes set
        Object.keys(gameDB.rawAttributes).forEach((key)=>attributes.add(key));
        Object.keys(trialDB.rawAttributes).forEach((key)=>attributes.add(key));
    }
    // Error: createdAt updatedAt id studyId projectId participantId  @@@ {"cognitiveCentivizerId":"cd26dc34-343e-4812-805f-7fdaf2918fb9",
    // "trialNum":1,"startTime":"2022-03-10T00:42:47.000Z",
    // "holeIds":"4",
    // "moleTypes":"regular",
    // "holeId":4,"reactionTime":587,
    // "moleType":"regular",
    // "interactionType":"correct hit",
    // "scoreChange":1,
    // "id":"cd26dc34-343e-4812-805f-7fdaf2918fb9",
    // "studyId":"52b6c5cf-c1b3-4338-83f6-52f3c1e37eb7",
    // "projectId":null,"sessionNumber":"1",
    // "blockNumber":0,"orderNumber":0,
    // "participantNumber":"2",
    // "participantId":null,
    // "name":"TagMeQuick",
    // "numHoles":6,
    // "numRows":2,
    // "moleDuration":800,
    // "moleInterval":800,
    // "cryDuration":500,
    // "holeLayout":"[[0,1,2],[3,4,5]]",
    // "endTime":"2022-03-10T00:43:07.000Z",
    // "finalScore":10,"language":"en","totalTrials":10};

    let internalAttributes = ['createdAt','updatedAt','id','studyId','projectId','participantId'];
    let iastring = ""
    let attstring = ""
    internalAttributes.forEach(value => iastring += value +' ');
    attributes.forEach(value => attstring += value +' ');
    //throw Error(iastring + ' @@@ ' + JSON.stringify(allDataCombined[0]))
    for (const att in internalAttributes) {
        attributes.delete(att);
    }
    for (let i = 0; i < allDataCombined.length; i++) {
        // This is pretty inneficient
       /*  Error: ["cognitiveCentivizerId","trialNum","startTime","holeIds","moleTypes","holeId","reactionTime","moleType","interactionType","scoreChange","id","studyId","projectId","sessionNumber","blockNumber","orderNumber","participantNumber","participantId","name","numHoles","numRows","moleDuration","moleInterval","cryDuration","holeLayout","endTime","finalScore","language","totalTrials"]@@@createdAt updatedAt id studyId projectId participantId   ; */
    //    Error: ["cognitiveCentivizerId","trialNum","startTime","holeIds","moleTypes","holeId","reactionTime","moleType","interactionType","scoreChange","id","studyId","projectId","sessionNumber","blockNumber","orderNumber","participantNumber","participantId","name","numHoles","numRows","moleDuration","moleInterval","cryDuration","holeLayout","endTime","finalScore","language","totalTrials"]
    //    ["createdAt","updatedAt","id","studyId","projectId","participantId"]
       // throw Error(JSON.stringify(Object.keys(allDataCombined[i])) + '@@@' +JSON.stringify(internalAttributes));
        for (let key in allDataCombined[i]) {
            if (internalAttributes.includes(key)){
                delete allDataCombined[i][key];
            }
        }
        // Add in missing attributes so data is uniform
        for (let key in attributes){
            if (!(key in allDataCombined[i])) {
                allDataCombined[i][key] = '';
            }
        }
    }
    return allDataCombined;
}

exports.recordGameData = recordGameData;
exports.getStudyData = getStudyData;
exports.getProjectData = getProjectData;