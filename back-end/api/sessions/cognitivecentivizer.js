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
router.post('/braintagger', async function (req, res) {
    logger.debug("POST /braintagger")
    logger.debug(req)
    try {
        let data = req.body
        let DB, trialDB, interactionDB, missDB;
        let preData = {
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
            // trials:data.,
            // interactions:data.,
            // missed:data.,
            startTime: data.startTime,
            endTime: data.endTime,
            finalScore: data.finalScore,
            participantNumber: data.participant,
            language: data.language
        }
        if (preData.name == "TagMeQuick") {
            preData.totalTrials = data.totalTrials

            DB = tag_me_quick
            trialDB = tag_me_quick_trials
            interactionDB = tag_me_quick_interactions
            missDB = tag_me_quick_misses
        } else if (preData.name == "TagMeSame") {
            preData.totalTrials = data.totalTrials

            DB = tag_me_same
            trialDB = tag_me_same_trials
            interactionDB = tag_me_same_interactions
            missDB = tag_me_same_misses
        } else if (preData.name == "TagMeOnly") {
            preData.totalTrials = data.totalTrials
            preData.hatChance = data.hatChance

            DB = tag_me_only
            trialDB = tag_me_only_trials
            interactionDB = tag_me_only_interactions
            missDB = tag_me_only_misses
        } else if (preData.name.includes("TagMeAgain")) {
            preData.totalTrials = data.totalTrials
            preData.nBack = data.nBack
            preData.maxMoleNum = data.maxMoleNum
            preData.congruentChance = data.congruentChance

            DB = tag_me_again
            trialDB = tag_me_again_trials
            interactionDB = tag_me_again_interactions
            missDB = tag_me_again_misses
        } else if (preData.name == "TagMeSwitch") {
            preData.totalTrials = data.totalTrials
            preData.consecutiveCount = data.consecutiveCount

            DB = tag_me_switch
            trialDB = tag_me_switch_trials
            interactionDB = tag_me_switch_interactions
            missDB = tag_me_switch_misses
        } else if (preData.name == "TagMeWhere") {
            preData.totalTrials = data.totalTrials
            preData.highProbChance = data.highProbChance

            DB = tag_me_where
            trialDB = tag_me_where_trials
            interactionDB = tag_me_where_interactions
            missDB = tag_me_where_misses
        } else if (preData.name == "TagMeBigger") {
            preData.totalTrials = data.totalTrials
            preData.congruentChance = data.congruentChance
            preData.maxMoleNum = data.maxMoleNum

            DB = tag_me_bigger
            trialDB = tag_me_bigger_trials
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
                holeIds: t.holeIds,
                moleTypes: t.moleTypes
            }
            countId++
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


            } else {
                throw Error("Invalid name of cognitive centivizer")
            }
            preTrials.push(indTrial)
        })
        const trials = await trialDB.bulkCreate(preTrials)


        let preInteractions = []
        countId = 0
        let lastTrialNum = ((data.interactions.length) ? data.interactions[0].trialNum : 0);

        data.interactions.forEach((t) => {
            if (lastTrialNum != t.trialNum) {
                countId++
            } else {
                countId = 0
            }
            let ind = {
                cognitiveCentivizerId: aggregateData.id,
                trialNum: t.trialNum || -1,
                id: countId,
                time: t.time,
                holeId: t.holeId,
                reactionTime: t.reactionTime,
                moleType: t.moleType,
                interactionType: t.interactionType,
                scoreChange: t.scoreChange
            }
            preInteractions.push(ind)
        })
        logger.debug("Making interactions")
        const interactions = await interactionDB.bulkCreate(preInteractions)

        let preMisses = []
        countId = 0
        data.missed.forEach((t) => {
            if (lastTrialNum != t.trialNum) {
                countId++
            } else {
                countId = 0
            }
            let ind = {
                cognitiveCentivizerId: aggregateData.id,
                trialNum: t.trialNum,
                id: countId,
                time: t.time,
                interactionType: t.interactionType,
                scoreChange: t.scoreChange
            }
            preMisses.push(ind)
        })
        logger.debug("making misses")
        const misses = await missDB.bulkCreate(preMisses)

        return res.status(200).json({
            success: true,
            message: "Successfully uploaded data",
            aggregateData: aggregateData,
            trials: trials,
            interactions: interactions,
            misses: misses
        })
    } catch (e) {
        if (e instanceof UniqueConstraintError) {
            logger.debug("Duplicate data")
            return res.status(200).json({
                success: true,
                message: "Duplicate game data"
            })
        } else {
            // logger.error(e)
            logger.debug('@@@@@@@@@@@@', e)
            return res.status(500).json({
                success: false,
                error: e.message
            })

        }
    }
})


module.exports = router;
