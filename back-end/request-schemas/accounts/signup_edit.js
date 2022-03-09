"use strict";

const { Joi } = require("celebrate");
// Fields
const username = Joi.string().trim().min(4).max(30).alphanum().required();
const password = Joi.string().trim().min(4).max(30);
const first_name = Joi.string().trim().min(1).max(30).alphanum();
const middle_name = [
  Joi.string().trim().max(30).alphanum().optional(),
  Joi.allow(null),
];
const last_name = Joi.string().trim().min(1).max(30).alphanum();
const birth_date = Joi.string().isoDate();
const date_received = Joi.string().isoDate();
const date_returned = Joi.string().isoDate();
const age = Joi.number().min(0).max(150);
const gender = Joi.string().trim().alphanum();
const email = Joi.string().trim().email();
const street_address = [
  Joi.string().trim().max(30).optional(),
  Joi.allow(null),
];
const city = [Joi.string().trim().max(30).optional(), Joi.allow(null)];
const province = [Joi.string().trim().max(30).optional(), Joi.allow(null)];
const country = [Joi.string().trim().max(30).optional(), Joi.allow(null)];
const postal_code = [Joi.string().trim().max(10).optional(), Joi.allow(null)];
const session_id_cognitive_centivizer = Joi.array().items(
  Joi.string().length(36)
);
const status = Joi.string().trim().max(2000);
const unit_status = Joi.string().trim().max(2000);
const subscription_status = Joi.boolean();
const phone = Joi.string()
  .trim()
  .length(10)
  .regex(/^[0-9]+$/)
  .optional();

const job_title = Joi.string().trim().optional();
const organization = Joi.string().trim().optional();

// Objects
const account = Joi.object().keys({
  username: username,
  password: password,
  first_name: first_name.required(),
  middle_name: middle_name,
  last_name: last_name.required(),
  birth_date: birth_date,
  age: age,
  gender: gender,
  email: email,
  street_address: street_address,
  city: city,
  province: province,
  country: country,
  postal_code: postal_code,
  // session_id_cognitive_centivizer:session_id_cognitive_centivizer,
  // status: status,
  subscription_status: subscription_status,
  phone: phone,
});
const put_account = Joi.object().keys({
  // username: username,
  // password: password,
  first_name: first_name,
  middle_name: middle_name,
  last_name: last_name,
  birth_date: birth_date,
  age: age,
  gender: gender,
  email: email,
  country: country,
  phone: phone,
  // session_id_cognitive_centivizer:session_id_cognitive_centivizer,
  // status: status,
  // subscription_status: subscription_status
});
// Admin, staff, linked accounts
exports.accounts_POST_schema = account;
exports.accounts_PUT_schema = put_account;
//Staff
exports.staffs_POST_schema = Joi.object().keys({
  username: username,
  password: password,
  first_name: first_name.required(),
  middle_name: middle_name,
  last_name: last_name.required(),
  birth_date: birth_date,
  age: age,
  gender: gender,
  email: email,
  country: country,
  group_ids: Joi.array().items(Joi.string().length(36)),
  phone: phone,
  // session_id_cognitive_centivizer:session_id_cognitive_centivizer,
  // status: status,
  subscription_status: subscription_status,
});
//User
exports.users_POST_schema = Joi.object().keys({
  username: username,
  password: password,
  first_name: first_name.required(),
  middle_name: middle_name,
  last_name: last_name.required(),
  birth_date: birth_date,
  age: age.required(),
  gender: gender,
  email: email,
  country: country,
  session_id_cognitive_centivizer: session_id_cognitive_centivizer,
  status: status,
  subscription_status: subscription_status,
  phone: phone,
});
//Linked
exports.linked_POST_schema = Joi.object().keys({
  username: username,
  password: password,
  first_name: first_name.required(),
  middle_name: middle_name,
  last_name: last_name.required(),
  birth_date: birth_date,
  email: email,
  linked_account_ids: Joi.array().items(Joi.string().length(36)),
  phone: phone,
});
// Resident
exports.residents_POST_schema = Joi.object().keys({
  username: username,
  password: password,
  first_name: first_name.required(),
  middle_name: middle_name,
  last_name: last_name.required(),
  birth_date: birth_date.required(),
  age: age,
  gender: gender,
  email: email,
  country: country,
  group_ids: Joi.array().items(Joi.string().length(36)),
  phone: phone,
  //linked_account_ids:Joi.array().items(Joi.string().length(36)),

  // status: status,
  // subscription_status: subscription_status
});
exports.residents_PUT_schema = Joi.object().keys({
  // username: username,
  // password: password,
  first_name: first_name,
  middle_name: middle_name,
  last_name: last_name,
  birth_date: birth_date.required(),
  age: age,
  gender: gender,
  // email:email,
  street_address: street_address,
  city: city,
  province: province,
  country: country,
  postal_code: postal_code,
  phone: phone,
  // session_id_cognitive_centivizer:session_id_cognitive_centivizer,
  // status: status,
  // subscription_status: subscription_status
});
//Researchers
exports.researchers_POST_schema = Joi.object().keys({
  username: username,
  password: password,
  first_name: first_name.required(),
  middle_name: middle_name,
  last_name: last_name.required(),
  email: email,
  description: Joi.string().max(2000),
  phone: phone,
  // subscription_status: subscription_status
});
exports.researchers_PUT_schema = Joi.object().keys({
  // username: username,
  // password: password,
  first_name: first_name,
  middle_name: middle_name,
  last_name: last_name,
  birth_date: birth_date,
  description: Joi.string().max(2000),
  // subscription_status: subscription_status
});
//ENPAU
exports.enpau_POST_schema = Joi.object().keys({
  username: username,
  password: password,
  first_name: first_name.required(),
  middle_name: middle_name,
  last_name: last_name.required(),
  email: email,
  streaming_code: Joi.string().length(36),
  phone: phone,
  // subscription_status: subscription_status
});
exports.enpau_PUT_schema = Joi.object().keys({
  // username: username,
  // password: password,
  first_name: first_name,
  middle_name: middle_name,
  last_name: last_name,
  birth_date: birth_date,
  // subscription_status: subscription_status
});

//Unit Schemas
//////////////////////////////////////////////////
//external unit POST schema
exports.externalunit_subscribe_POST_schema = Joi.object().keys({
  unitID: Joi.string().length(36).required(),
  unitMaintainer: Joi.string().length(36),
  dateReceived: date_received,
  //bought: Joi.boolean(),
  rented: Joi.boolean(),
  status: unit_status,
});

//external unit subscribe PUT schema
//use when the subscriber is registering an used unit
exports.externalunit_subscribe_PUT_schema = Joi.object().keys({
  unitID: Joi.string().length(36).required(),
  unitMaintainer: Joi.string().length(36),
  dateReceived: date_received,
  //bought: Joi.boolean(),
  rented: Joi.boolean(),
  status: unit_status,
});

exports.externalunit_PUT_schema = Joi.object().keys({
  dateReceived: date_received,
  dateReturned: date_returned,
  status: unit_status,
});

//affiliation unit
//schema is used for both new and used affiliation unit subscriptions
exports.affiliationunit_subscribe_schema = Joi.object().keys({
  unitID: Joi.string().length(36).required(),
  dateReceived: date_received,
  //bought: Joi.boolean(),
  rented: Joi.boolean(),
  status: unit_status,
});

//upload game videos
exports.game_videos_POST_schema = Joi.object().keys({
  name: Joi.string(),
  dateCreated: Joi.date(),
  videoLength: Joi.number(),
});

exports.braintagger_researcher_platform_user_POST_schema = Joi.object().keys({
  username: username,
  password: password,
  email: email.optional(),
  first_name: first_name.required(),
  middle_name: middle_name,
  last_name: last_name.required(),
  job_title: job_title,
  organization: organization,
});

exports.healthyAgeMart_user_POST_schema = Joi.object().keys({
  username: username,
  password: password.required(),
  email: email.required(),
  first_name: first_name.required(),
  middle_name: middle_name,
  last_name: last_name.required(),
})

exports.battleShipUser_POST_schema = Joi.object().keys({
  avatar: Joi.string().optional(),
  username: username,
  email: email.required(),
  password: password.required(),
  age: age,
  gender: Joi.string().valid(["Undisclosed","Male","Female","Others"]),
  deviceId: Joi.string().min(1).max(30).alphanum(),
  division: Joi.string().optional()
});
exports.battleShipAdmin_POST_schema = Joi.object().keys({
  username: username,
  email: email.required(),
  password: password.required(),
});