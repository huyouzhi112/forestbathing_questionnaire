"use strict";
/**
 * This file contains functions to record or retrieve raw project data for BRP.
 */

const logger = require('../../logger')
//const { DistractorLengthError } = require("./braintaggerErrors.js");
const { UniqueConstraintError } = require("sequelize");

const global = require('../globals')
const errors_list = require('../errors')

const sequelize = require('../../sql/database/connection')

const tagme_ham = require('../../sql/src/models/cognitive_centivizer_research/studies/ham/tagme_ham');
const tagme_ham_trials = require('../../sql/src/models/cognitive_centivizer_research/studies/ham/tagme_ham_trials');

/**
  * Retrieves all data for a given study.
  * @param {string} user_type  - The type of user making the request (researcher or system).
  * @param {string} userID     - The sql id of the researcher making the request.
  * @param {string} studyId      - The sql id of the study.
  * @param {string} participant - Unsupported! Would filter by this as a participantNumber if it was.
  * @returns json array with all trials and questions for the given study
  */
 async function getStudyData(user_type, userID, studyId, participant) {
    var selectQuery;
    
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
let allDataCombined;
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
    

    // Flatten data from game:
    for (let i = 0; i < allDataCombined.length; i++) {
        if (game_table in allDataCombined[i].dataValues) {
            for (let tag in allDataCombined[i].dataValues[game_table].dataValues){
                allDataCombined[i].dataValues[tag] = allDataCombined[i].dataValues[game_table].dataValues[tag] // This assumes there are no name collisions
            }
            delete allDataCombined[i].dataValues[game_table]
        }
        allDataCombined[i] = allDataCombined[i].dataValues;
    }
    
        
    
    return allDataCombined;
}
