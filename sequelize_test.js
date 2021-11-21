// This file is for testing sequelize queries for development

// Import the models you will use here
const tagme_ltc = require('./back-end/sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
const tagme_ltc_trials = require('./back-end/sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');

// Putting association here for now, should be defined in a function in the model and then processed after all models are imported
//require('./back-end/sql/src/associations/associations_ltc');
//tagme_ltc.hasMany(tagme_ltc_trials);
tagme_ltc_trials.belongsTo(tagme_ltc, {foreignKey: 'cognitiveCentivizerId'});

// Perform async query and then process in then block
tagme_ltc_trials.findAll({
    include: {
        model: tagme_ltc,
        required: true,
        attributes: [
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
).then(result => {
    // Queries return a list of objects that have a lot more info than needed.
    // What you'll probably want is result[i].dataValues, with any data from associated models in result[i].dataValues['model_name'].dataValues
    try {
    console.log(result[10],result.length);
    for (let i = 0; i < 1/* result.length */; i++){
        for (let tag in result[i].dataValues){
            if(tag != 'tagme_ltc'){
                console.log(result[i].dataValues[tag]);
            } else {
                console.log(result[i].dataValues[tag].dataValues)
            }
            
        }
    }
    } catch(err){console.log(err)}
}

)