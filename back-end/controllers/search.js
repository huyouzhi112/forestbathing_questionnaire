const {Sequelize, Op} = require('sequelize');
const errors_list = require('../controllers/errors');

// Connect to database
const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user')
const EPSQL = require('../sql/src/models/external_player')
const CentivizerPeopleSQL = require('../sql/src/models/centivizer_people')

async function search_by_name_type(token_string, SQL){
    let tokens = token_string.split('_');
    for(let i = 0; i < tokens.length; i++) tokens[i] = tokens[i].toLowerCase(); console.log(tokens);

    let results = [];

    //object format: {id, user_type, first_name, middle_name, last_name, #hits}
    for(let ti = 0; ti < tokens.length; ti++){ //for each token, check if it matches anyone's first name, middle name, or lastname
        try {
            let temp_results = await SQL.findAll({
                where: {
                    [Op.or]: {
                        first_name: tokens[ti],
                        middle_name: tokens[ti],
                        last_name: tokens[ti],
                    }
                }
            }); 

            let found;
            for(let i = 0; i < temp_results.length; i++){
                found = false; console.log(temp_results[i].id);
                for(let j = 0; j < results.length; j++){ 
                    if(temp_results[i].id === results[j].id){ 
                        results[j].hits += 1; 
                        found = true;
                    }
                };
                if(!found){
                    results.push({
                        id: temp_results[i].id,
                        user_type: temp_results[i].user_type,
                        first_name: temp_results[i].first_name,
                        middle_name: temp_results[i].middle_name,
                        last_name: temp_results[i].last_name,
                        hits: 1,
                    })
                }
            };

            //now find the ones that do not exactly match
            temp_results = await SQL.findAll({
                where: {
                    [Op.or]: {
                        first_name: {
                            [Op.like]: '%' + tokens[ti] + '%',
                        },
                        middle_name: {
                            [Op.like]: '%' + tokens[ti] + '%',
                        },
                        last_name: {
                            [Op.like]: '%' + tokens[ti] + '%',
                        },
                    }
                }
            }); 

            found = false;
            for(let i = 0; i < temp_results.length; i++){
                found = false; console.log(temp_results[i].id);
                for(let j = 0; j < results.length; j++){
                    if(temp_results[i].id === results[j].id){
                        results[j].hits += 1;
                        found = true;
                    }
                };
                if(!found){
                    results.push({
                        id: temp_results[i].id,
                        user_type: temp_results[i].user_type,
                        first_name: temp_results[i].first_name,
                        middle_name: temp_results[i].middle_name,
                        last_name: temp_results[i].last_name,
                        profile_picture: temp_results[i].profile_picture,
                        hits: 1,
                    })
                }
            };
        } catch (error) {
            return errors_list.general(res, error);
        }
    }
    return results;
}

async function search_by_name(token_string){
    let results = [];
    results = results.concat(await search_by_name_type(token_string, EPSQL));
    results = results.concat(await search_by_name_type(token_string, EPAUSQL));
    results = results.concat(await search_by_name_type(token_string, ENPAUSQL));
    results = results.concat(await search_by_name_type(token_string, ResidentSQL));console.log(results);

    function compare(result1, result2){
        return result2.hits - result1.hits;
    }

    results.sort(compare);
    return results;
}
exports.search_by_name_type = search_by_name_type;
exports.search_by_name = search_by_name;