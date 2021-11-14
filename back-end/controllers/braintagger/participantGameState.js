/**
 * This file contains methods for the partipant game state - Which games have been completed so far and which ones are locked off.
 */
const participant_game_state = require("../../sql/src/models/cognitive_centivizer_research/participantGameState");
const participant_mole_duration = require('../../sql/src/models/cognitive_centivizer_research/participantMoleDuration');

async function setGameState(name, moleDuration, participant, session, studyId) {
    try {
        const pgs = await participant_game_state.findAll({ where: { participantNumber: participant, sessionNumber: session, studyId: studyId } });
        let return_data = null;

        if (pgs === undefined || pgs.length == 0) {
            console.log("user does not exist in participant_game_state table")
            return true;
        } else if (studyId === "adb5fa0a-f7d8-4664-a756-af35bbc11ae5") {
            // For LTC, we will unlock the game logic when user update the mole duration for TAG-ME Quick 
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
 * Get the game state for LTC version only
 * The order of the game will be the same as for the games list
 * Unlock TAG-ME Quick, lock all other games, hidden TAG-ME Again Medium
 */
async function getGameStateLtc(participant, studyId, games) {
  let returnData;
  const pgs = await participant_game_state.findOne({ where: {participantNumber: participant, studyId: studyId}});

  if (pgs === undefined || pgs === null) {
    // Check to see that the games are found in the table
    if (!games.every(game => game in participant_game_state.rawAttributes)) {
      return res.status(400).json({
          success: false,
          message: "Some of the games are not found in the participant_game_state table"
      });
    };
    const user = await participant_game_state.create( { participantNumber: participant, studyId: studyId, TagMeQuick: 1, TagMeAgainMedium: -1, order: JSON.stringify(games) });
    returnData = user.dataValues;
    await participant_mole_duration.create({ participantNumber: participant, studyId: studyId});
  } else {
    returnData = pgs.dataValues; 
  }

  delete returnData.createdAt;
  delete returnData.updatedAt;
  return returnData;
}


async function getGameState(participant, session, studyId, games, game) {
    // LTC  
    if (studyId === "adb5fa0a-f7d8-4664-a756-af35bbc11ae5") {
      return await getGameStateLtc(participant, studyId, games);
    }
    const pgs = await participant_game_state.findOne({ where: { participantNumber: participant, sessionNumber: session, studyId: studyId } });
    let return_data = null;

    if (pgs === undefined || pgs === null) { // The row hasn't been created yet
        // Check to see that the games are found in the table
        if (!games.every(game => game in participant_game_state.rawAttributes)) {
            const err = new Error("Some of the games are not found in the participant_game_state table");
            err.code = 400;
            throw err;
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

    return_data.test = 'test1';

    return return_data;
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

exports.setGameState = setGameState;
exports.getGameState = getGameState;