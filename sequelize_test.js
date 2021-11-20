//const sequelize = require('back-end/sql/database/connection');

const tagme_ltc = require('./back-end/sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
const tagme_ltc_trials = require('./back-end/sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');
//require('./back-end/sql/src/associations/associations_ltc');
//tagme_ltc.hasMany(tagme_ltc_trials);
tagme_ltc_trials.belongsTo(tagme_ltc, {foreignKey: 'cognitiveCentivizerId'});

let seqResult = tagme_ltc_trials.findAll({
    include: {
        model: tagme_ltc,
        //as: 'Game',
        required: true,
    },
    // order: [
    //     [{ model: tagme_ltc, as: 'Game' },'startTime', 'DESC'],
    //     ['trialNum', 'ASC']
    // ],
    // attribute: [
    //     'participantNumber',
    //     'block',
    //     'congruentChance',
    //     'consecutiveCount',
    //     'startTime',
    //     'endTime',
    //     'finalScore',
    //     'isCongruent',
    //     'holeProb',
    //     'holeIds',
    //     'holeId',
    //     'interactionType',
    //     'moleTypes',
    //     'name',
    //     'reactionTime',
    //     'rule',
    //     'ruleSwitch',
    //     'moleDuration'
    //     ],
    }
).then(e =>
console.log(e)
)