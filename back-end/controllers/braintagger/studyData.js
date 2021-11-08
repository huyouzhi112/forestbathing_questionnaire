"use strict";
/**
 * This file contains functions to record or retrieve raw study data.
 */

const logger = require('../../logger')
const { DistractorLengthError } = require("./braintaggerErrors.js");
const { UniqueConstraintError } = require("sequelize");

// Connect to database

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


/**
 * Records the the data for a game in the database.
 * @param {JSON} data The data to be recorded.
 * @returns aggregateData, trials, where aggregateData is the game info recorded and trials is the trial info recorded
 */
async function recordData(data) {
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
                throw new DistractorLengthError();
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