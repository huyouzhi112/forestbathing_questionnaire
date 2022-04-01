// This file is for testing sequelize queries for development
const {Op} = require("sequelize");
// Import the models you will use here
const tagme_ltc = require('../back-end/sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
const tagme_ltc_trials = require('../back-end/sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');
const race_with_me_games = require('../back-end/sql/src/models/physical_centivizer/race_with_me_games');
// Putting association here for now, should be defined in a function in the model and then processed after all models are imported
//require('./back-end/sql/src/associations/associations_ltc');
//tagme_ltc.hasMany(tagme_ltc_trials);
//tagme_ltc_trials.belongsTo(tagme_ltc, {foreignKey: 'cognitiveCentivizerId'});

// Perform async query and then process in then block
race_with_me_games.findAll({
    where: {
        start_time: {
          [Op.gte]: Date.parse('2022-01-24'),
          [Op.lt]: Date.parse('2022-01-25')
        },
        user_id: //'76eaae37-2bf6-421f-9477-8a6c855b3bb7'
        {
            [Op.in]:[
          '1e2bdad4-55bd-4131-8d95-c622355f3fc8',
          '4851577e-74ee-4cbd-b64d-b969381b2ae3',
          '54ed516d-b34c-4070-87ca-b072de24577d',
          '604abd16-d538-47d0-9460-1ece76802c63',
          '621d5c46-f3b2-4a0f-b1c9-13cdfa6ed8a8',
          '685589dc-39de-4962-8653-164bb49680c2',
          '7612d997-0f20-4612-9949-1557e356f3a1',
          '76eaae37-2bf6-421f-9477-8a6c855b3bb7',
          '808705cf-36d7-4292-9bc9-bf869661080e',
          '80e32879-7f76-41fc-9b40-550354e02daa',
          '9098fde5-ffb1-419e-9deb-a1ebceaf1db5',
          '95860956-69c9-48be-8ed5-73d7109250e4',
          '97db7710-5e74-4382-b5f9-186c80cc8cc8',
          'a8900fc8-e998-4e59-a271-f0a256c02b59',
          'ab28c7a7-66ba-4612-9537-dbdb880b6e96',
          'b2ea0edd-bc59-49f0-a63a-75b788f748d1',
          'b51222f2-08b0-4b97-9009-dc196503004e',
          'c047f461-7179-4591-9ecf-e0ef370f2866',
          'c8abaf74-e0d5-4f7b-9d02-a9786c1fd6bc',
          'c9ce40b6-291c-4962-88ba-de22f7fdeb79',
          'cf259e26-60a5-4587-8e0c-e0184ce485f6',
          'e6942f47-0528-4baf-a371-13b0593f9407',
          'e7485be4-4e88-4137-bf6b-cfc7d53baa04',
          'fc95123f-6bc6-4819-b1d4-82a9e51fba91',
          'fe7aa498-a480-4f4b-9592-9277f6b5cc50'
        ]
    }
      }
    }
).then(result => {
    // Queries return a list of objects that have a lot more info than needed.
    // What you'll probably want is result[i].dataValues, with any data from associated models in result[i].dataValues['model_name'].dataValues
    try {
    console.log(result[0],result.length);
    // for (let i = 0; i < 1/* result.length */; i++){
    //     for (let tag in result[i].dataValues){
    //         if(tag != 'tagme_ltc'){
    //             console.log(result[i].dataValues[tag]);
    //         } else {
    //             console.log(result[i].dataValues[tag].dataValues)
    //         }
            
    //     }
    // }
    } catch(err){console.log(err)}
}

)