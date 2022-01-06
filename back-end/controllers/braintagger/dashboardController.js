const dbLtc = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
const dbLtcTrials = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');


const getUserData = async (participantNumber) => {
  const userData = await dbLtc.findAll({
    where: { 
      participantNumber: participantNumber,
    },
    attributes: ['name', 'startTime', 'endTime', 'finalScore', 'totalTrials', 'createdAt']
  });
  console.log(userData)
  return userData
}

module.exports = { 
  getUserData
}