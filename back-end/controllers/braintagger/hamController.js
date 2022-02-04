// Controller for Healthy Age Mart, deals the user info and payments from https://healthyagemart.com/
const errors_list = require("../errors");
const helper = require("../../functions/helper");
const userDb = require("../../sql/src/models/cognitive_centivizer_research/hamUsers");
const { Op } = require("sequelize");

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
    last_name: last_name
  });
  return res.status(201).json({
    success: true,
    message: "User created successfully",
    id: user.id,
    username: user.username
  });
}


module.exports = {
  signUpHamUser
};
