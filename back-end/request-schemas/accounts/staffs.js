const { Joi } = require('celebrate');

exports.residents_POST_schema = Joi.object().keys({ 
    username: Joi.string().alphanum().min(4).max(30).require(),
    password: Joi.string().alphanum().min(6).max(30).require(),
    first_name: Joi.string().require(),
    middle_name: Joi.string(),
    last_name: Joi.string().require(),
    birth_date: Joi.string().isoDate(),
    age: Joi.number(),
    gender: Joi.string(),
    email: Joi.string().email(),
    // photo: Joi.string(),
    group_ids: Joi.array().items(Joi.string().alphanum().length(24)),
    affiliation_id: Joi.string().alphanum().length(24),
    subscription_status: Joi.boolean()
});

exports.residents_PUT_schema = Joi.object().keys({
    first_name: Joi.string(),
    middle_name: Joi.string(),
    last_name: Joi.string(),
    birth_date: Joi.string(),
    age: Joi.number(),
    gender: Joi.string(),
    // photo: Joi.string(),
    group_ids: Joi.array().items(Joi.string().alphanum().length(24))
});