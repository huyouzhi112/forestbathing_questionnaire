/**
 * This file contains getter methods for comparative data, i.e. data that a users performance can be compared to. Previous sessions' data, leaderboard data, etc.
 */

const sequelize = require('../../sql/database/connection');

/**
 * Gets the final score from the participants last session.
 * @param {string} studyID     - The id of the study to query.
 * @param {string} gameName    - The name of the game to search for.
 * @param {string} pNum        - Which player we are interested in.
 * @param {string} isPractice  - Whether it was a practice block ('true' or 'false').
 * @param {String} sessionNum  - Their current session number.
 * @returns An array with a single element with format {'participantNumber': participantNumber, 'finalScore': finalScore}
 */
async function getLastSession(studyID,gameName,pNum,isPractice,sessionNum) {
    let query = '';
    if(studyID == 'engagement') {
        const blockNumberFilter = isPractice == "true" ? "practice" : "full";
        // Since table names are plural this will break for anything that doesn't just add an 's'.
        query = `SELECT JSON_OBJECT('participantNumber', participantNumber, 'finalScore', finalScore) FROM  \`production_database\`.\`tagme_`+studyID+`s\`
        WHERE name = :gameName AND participantNumber = :pNum AND sessionNumber != :sessionNum AND blockNumber = '` + blockNumberFilter + `'
        ORDER BY endTime DESC
        LIMIT 1;`;
    } else {
        //Not implemented for others
        const err = new Error("Study not supported.");
        err.code = 422;
        throw err;
    }

    const lastScore = await sequelize.query(query,
        {
            replacements: { 
                            studyID: studyID,
                            gameName: gameName,
                            pNum: pNum,
                            sessionNum: sessionNum },
            type: sequelize.QueryTypes.SELECT
        }
    )

    return lastScore.length==0 ? lastScore : lastScore[0]["JSON_OBJECT('participantNumber', participantNumber, 'finalScore', finalScore)"]
}

/**
 * Gets the most recent scores for a couple players for a given study, game, and block.
 * @param {string} studyID     - The id of the study to query.
 * @param {string} gameName    - The name of the game to search for.
 * @param {string} pNum        - Which player should be ignored as they are the active one.
 * @param {string} total       - How many previous players should be in the returned list.
 * @param {string} isPractice  - Whether it was a practice block ('true' or 'false').
 * @returns An array with 'total' elements, each with format {'participantNumber': participantNumber, 'finalScore': finalScore}.
 */
 async function getLeaderboard(studyID, gameName, pNum, total, isPractice) {
    let query = '';
    if (studyID == 'engagement') {
        const blockNumberFilter = isPractice == "true" ? "practice" : "full";
        // Since table names are plural this will break for anything that doesn't just add an 's'.
        // This query finds the most recent time each player has played in the relevant game/practise type and returns their values for the total most recent players. The resulting JSON array is unordered.
        query = `SELECT "array", JSON_ARRAYAGG( JSON_OBJECT( 'participantNumber', participantNumber, 'finalScore', finalScore)) FROM 
            (SELECT t1.participantNumber, t1.finalScore FROM 
            (SELECT * FROM \`tagme_`+ studyID + `s\` 
            WHERE name = '`+ gameName + `' AND participantNumber != ` + pNum + ` AND blockNumber = '` + blockNumberFilter + `') AS t1
            LEFT JOIN 
            (SELECT * FROM \`tagme_`+ studyID + `s\` 
            WHERE name = '`+ gameName + `' AND participantNumber != ` + pNum + ` AND blockNumber = '` + blockNumberFilter + `') AS t2
            ON t1.participantNumber = t2.participantNumber
            AND t1.endTime < t2.endTime
            WHERE t2.id IS NULL
            ORDER BY t1.endTime DESC
            LIMIT `+total+`) AS json;`;
    } else {
        //Not implemented for others
        const err = new Error("Study not supported.");
        err.code = 422;
        throw err;
    }
    
        
    const lastTen = await sequelize.query(query,
        {
            replacements: { 
                            studyID: studyID, //replacements not used
                            gameName: gameName,
                            pNum: pNum }, 
            type: sequelize.QueryTypes.SELECT
        }
    )

    let result = lastTen[0]["JSON_ARRAYAGG( JSON_OBJECT( 'participantNumber', participantNumber, 'finalScore', finalScore))"]; //Not sure why it returns with this structure/name
    if (result === null) {
        result = []
    } else {
        result.sort((a, b) => b.finalScore - a.finalScore);
    }

    return result ? result : [];
}

exports.getLastSession = getLastSession;
exports.getLeaderboard = getLeaderboard;