/**
 * This File will create rows in race_with_me_games based on data in race_with_me_data. Has 2 positional arguments startDate and endDate.
 */

if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const race_with_me_data = require('../back-end/sql/src/models/physical_centivizer/race_with_me_data');
const gameData = require('../back-end/controllers/2racewithme/gameData.js');
const {Op} = require("sequelize");


/**
 * Creates rows in race_with_me_games for the data between the given times from race_with_me_data
 * @param {number} startTime 
 * @param {number} endTime 
 */
async function createGames(startTime,endTime) {
    let timeFilterOptions = {
        [Op.gte]: startTime, // lower bound, inclusive
        [Op.lt]: endTime // upper bound, exclusive
    }
    let userData = await race_with_me_data.findAll({
        where: {timestamp: timeFilterOptions},
        order: [
            ['unit_id', 'ASC'],
            ['timestamp', 'ASC']
        ]
    });
    for(let i = 0; i<userData.length; i++) {
        userData[i] = userData[i].dataValues;
    }
    //console.log(userData[0])
    await gameData.createGames(userData);
    console.log("Done creating 2rwm games!")
}


// Add new tables and update existing tables:
// WARNING: This can destroy columns and data!
if (process.env.NODE_ENV !== 'production') {
    if (process.argv[2] && process.argv[3]) {
        let date1, date2;
        try {
            date1 = Date.parse(process.argv[2]);
            date2 = Date.parse(process.argv[3]);
        } catch(err) {
            console.log("Could not recognize date:", err.message);
        }
        createGames(date1, date2);
    } else {
        console.log("No date parameters given! (should be node dataProcess.js date1 date2");
    }
    
}