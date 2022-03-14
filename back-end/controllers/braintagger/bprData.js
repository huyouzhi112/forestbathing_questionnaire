"use strict";
/**
 * This file contains functions to record or retrieve raw project data for BRP.
 */

const logger = require('../../logger')
//const { DistractorLengthError } = require("./braintaggerErrors.js");
const { UniqueConstraintError } = require("sequelize");

const global = require('../globals');
const errors_list = require('../errors');

const sequelize = require('../../sql/database/connection');

const brpProjects = require('../../sql/src/models/braintaggerResearcherProjects.js');
const brpUsers = require('../../sql/src/models/braintaggerResearcherUsers.js');

const tagme_again = require('../../sql/src/models/cognitive_centivizer_research/games/again/tagme_again.js');
const tagme_again_trials = require('../../sql/src/models/cognitive_centivizer_research/games/again/tagme_again_trials.js');

const tagme_bigger = require('../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme_bigger.js');
const tagme_bigger_trials = require('../../sql/src/models/cognitive_centivizer_research/games/bigger/tagme_bigger_trials.js');

const tagme_only = require('../../sql/src/models/cognitive_centivizer_research/games/only/tagme_only.js');
const tagme_only_trials = require('../../sql/src/models/cognitive_centivizer_research/games/only/tagme_only_trials.js');

const tagme_quick = require('../../sql/src/models/cognitive_centivizer_research/games/quick/tagme_quick.js');
const tagme_quick_trials = require('../../sql/src/models/cognitive_centivizer_research/games/quick/tagme_quick_trials.js');

const tagme_same = require('../../sql/src/models/cognitive_centivizer_research/games/same/tagme_same.js');
const tagme_same_trials = require('../../sql/src/models/cognitive_centivizer_research/games/same/tagme_same_trials.js');

const tagme_switch = require('../../sql/src/models/cognitive_centivizer_research/games/switch/tagme_switch.js');
const tagme_switch_trials = require('../../sql/src/models/cognitive_centivizer_research/games/switch/tagme_switch_trials.js');

const tagme_where = require('../../sql/src/models/cognitive_centivizer_research/games/where/tagme_where.js');
const tagme_where_trials = require('../../sql/src/models/cognitive_centivizer_research/games/where/tagme_where_trials.js');

// This maps the game name strings to their sequelize models
const gameMap = new Map();

gameMap.set('TagMeAgain', {gameModel: tagme_again, trialModel: tagme_again_trials});
gameMap.set('TagMeBigger',{gameModel: tagme_bigger, trialModel: tagme_bigger_trials});
gameMap.set('TagMeOnly',  {gameModel: tagme_only, trialModel: tagme_only_trials});
gameMap.set('TagMeQuick', {gameModel: tagme_quick, trialModel: tagme_quick_trials});
gameMap.set('TagMeSame',  {gameModel: tagme_same, trialModel: tagme_same_trials});
gameMap.set('TagMeSwitch',{gameModel: tagme_switch, trialModel: tagme_switch_trials});
gameMap.set('TagMeWhere', {gameModel: tagme_where, trialModel: tagme_where_trials});

/**
  * Retrieves all data for a given study.
  * @param {string} user_type  - The type of user making the request (researcher or system).
  * @param {string} userId     - The sql id of the researcher making the request.
  * @param {string} projectId      - The sql id of the study.
  * @returns json array with all trials and questions for the given study
  */
 async function getProjectData(user_type, userId, projectId) {
    
    if (user_type == global.researcher) {
        const researcher = await brpUsers.findByPk(userId)
        if (!researcher) {
            const err = new Error("Unable to fetch researcherID: " + userId);
            err.code = 404;
            throw err;
        }
        const project = await brpProjects.findByPk(projectId)
        if (!project) {
            const err = new Error("Unable to fetch projectID: " + projectId);
            err.code = 404;
            throw err;
        }
        if(project.headResearcherId !=researcher.id){//TODO: THIS IS NOT A GOOD WAY TO HANDLE AUTHORIZATION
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
    
    const project = await brpProjects.findByPk(projectId);
    let games = JSON.parse(project.games);
    let gameDataArrs = Array(games.length)
    for (let i = 0; i < games.length; i++) {
        let gameData;
        let tables = gameMap[games[i]];
        
        // Putting association here for now, should be defined in a function in the model and then processed after all models are imported
        tables.trialModel.belongsTo(tables.gameModel, {foreignKey: 'cognitiveCentivizerId'});
        // Query data
        gameData = await tables.trialModel.findAll({
            include: {
                model: tables.gameModel,
                required: true,
            },
            order: [
                [tables.gameModel,'startTime', 'DESC'],
                ['trialNum', 'ASC']
            ]
            }
        )

        let game_table = tables.gameModel.constructor.tableName;
        
        for (let i = 0; i < gameData.length; i++) {
            // Remove unwanted trial properties:
            delete gameData[i].dataValues.createdAt;
            delete gameData[i].dataValues.updatedAt;

            if (game_table in gameData[i].dataValues) {
                // Remove unwanted game properties
                delete gameData[i].dataValues[game_table].createdAt;
                delete gameData[i].dataValues[game_table].updatedAt;

                // Flatten data from game:
                for (let tag in gameData[i].dataValues[game_table].dataValues){
                    gameData[i].dataValues[tag] = gameData[i].dataValues[game_table].dataValues[tag] // This assumes there are no name collisions
                }
                delete gameData[i].dataValues[game_table]
            }
            gameData[i] = gameData[i].dataValues;
        }

        gameDataArrs[i] = gameData;

    }

    // Zip different game data together
    let allDataCombined = createOrderedMergedArray(gameDataArrs);
    
    return allDataCombined;
}

/**
 * Takes multiple sorted arrays of trials and returns one large array sorted by startTime, and trialNum.
 * @param {Array.<Array.<gamedata>>} gameArrays This is the array of the arrays for each game
 * @returns {Array.<gamedata} The merged array with order preserved.
 */
function createOrderedMergedArray(gameArrays) {
    // Zip different game data together
    let allDataCombined = []
    let ind = Array(gameArrays.length).fill(0);

    function isUnfinished(ind, arrs){
        for (let i = 0; i < ind.length; i++) {
            if (!(ind[i] < arrs[i].length)) return false;
        }
        return true;
    }
    function findNextIndex(ind, arrs){
        let next = 0;
        for (let i = 0; i < ind.length; i++) {
            if (arrs[i][ind[i]].startTime < arrs[next][ind[next]].startTime) {
                next = i;
            }
        }
        return next;
    }
    while(isUnfinished(ind, gameArrays)){
        let next = findNextIndex(ind, gameArrays);
        allDataCombined.push(gameArrays[next][ind[next]]);
        ind[next]++;
    }
    for (let i = 0; i < gameArrays.length; i++) {
        while(ind[i] < gameArrays[i].length){
            allDataCombined.push(gameArrays[i][ind[i]]);
            ind[i]++;
        }
    }
    
    return allDataCombined;
}