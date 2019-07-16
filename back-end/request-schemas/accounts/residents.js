const { Joi } = require('celebrate');

exports.residents_POST_schema = Joi.object().keys({ 
    username: Joi.string().alphanum().min(4).max(30).require(),
    password: Joi.string().alphanum().min(6).max(30),
    first_name: Joi.string().require(),
    middle_name: Joi.string(),
    last_name: Joi.string().require(),
    birth_date: Joi.string().isoDate().require(),
    age: Joi.number(),
    gender: Joi.string(),
    email: Joi.string().email(),
    country: Joi.string(),
    // Not sure about session_ids
    session_ids: Joi.object({
        cognitive_centivizer: Joi.array().items(Joi.string().alphanum().length(24)),
        personal_tv: Joi.array().items(Joi.string().alphanum().length(24)),
        experiential_centivizer: Joi.array().items(Joi.string().alphanum().length(24)),
        pedal_exerciser: Joi.array().items(Joi.string().alphanum().length(24)),
        travel_video: Joi.array().items(Joi.string().alphanum().length(24))
    }),
    status: Joi.boolean(),
    // photo: Joi.string(),
    // audio: Joi.string(),
    group_ids: Joi.array().items(Joi.string().alphanum().length(24)),
    affiliation_id: Joi.string().alphanum().length(24),
    subscription_status: Joi.boolean(),
    linked_account_ids: Joi.array().items(Joi.string().alphanum().length(24))
});

exports.residents_PUT_schema = Joi.object().keys({
    first_name: Joi.string(),
    middle_name: Joi.string(),
    last_name: Joi.string(),
    birth_date: Joi.string().isoDate(),
    age: Joi.number(),
    gender: Joi.string(),
    country: Joi.string(),
    status: Joi.string()
    // photo: Joi.string(),
    // audio: Joi.string(),
});