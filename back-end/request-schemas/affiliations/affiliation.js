const { Joi } = require('celebrate');

exports.affiliations_POST_schema=Joi.object().keys({ 
    affiliation_name: Joi.string().min(1).max(50),
    address: Joi.string().min(1).max(50),
    num_of_units: Joi.number(),
    num_of_ppl_dementia: Joi.number()
});
