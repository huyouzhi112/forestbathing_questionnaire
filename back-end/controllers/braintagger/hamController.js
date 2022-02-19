// Controller for Healthy Age Mart, deals the user info and payments from https://healthyagemart.com/
const errors_list = require("../errors");
const helper = require("../../functions/helper");
const userDb = require("../../sql/src/models/cognitive_centivizer_research/hamUsers");
const { Op } = require("sequelize");
const global = require("../globals");

/**
 * Signup a user for the healthy age mart. In addition, it will active any paid user's period so they
 * can start using the data dashboard.
 * Precondition: all the data are valid and passed through the joi celebrate middleware
 * @param {req.body object} data An object that contains all the data needed. 
 * @param {*} res The res pobject
 */
const signUpHamUser = async (data, res) => {
  const {
    password,
    username,
    email,
    first_name,
    middle_name,
    last_name
  } = data;
  const strongRegex = new RegExp(process.env.STRONG_REGEX);
  if (!strongRegex.test(password)) {
    return errors_list.password_too_weak(res);
  }

  const existingUsers = await userDb.findAll({
    where: {
      [Op.or]: [{username}, {email}]
    }
  });
  if (existingUsers.length > 0) {
    return errors_list.username_email_already_exist(res);
  }

  // TODO: check if the user has paid the item or not

  // Create new user
  const newUser = helper.encryptUserPassword(password);
  const user = await userDb.create({
    username: username,
    email: email,
    salt: newUser.salt,
    saltedHash: newUser.saltedHash,
    first_name: first_name,
    middle_name: middle_name,
    last_name: last_name,
    nick_name: first_name // by default
  });
  return res.status(201).json({
    success: true,
    message: "User created successfully",
    id: user.id,
    username: user.username
  });
}


/**
 * Update the HAM user fields
 * @param {String} userId  
 * @param {req.body object} data Contains the field for 
 * @param {Response} res The response object 
 */
const updateHamUser = async (userId, data, res) => {
  delete data.id;
  delete data.username;
  delete data.email;
  delete data.salt;
  delete data.saltedHash;
  try {
    const existingUser = await userDb.findByPk(userId);
    if (!existingUser) {
      return errors_list.user_not_found(res, global.hamUser, userId);
    }
    await existingUser.update(data);
    return res.status(200).json({
      success: true,
      [global.hamUser]: existingUser
    })
  } catch (err) {
    errors_list.general(res, err);
  }
};


module.exports = {
  signUpHamUser,
  updateHamUser
};
