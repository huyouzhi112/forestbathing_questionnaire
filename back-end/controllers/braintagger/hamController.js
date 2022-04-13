// Controller for Healthy Age Mart, deals the user info and payments from https://healthyagemart.com/
const errors_list = require("../errors");
const helper = require("../../functions/helper");
const userDb = require("../../sql/src/models/cognitive_centivizer_research/hamUsers");
const userPremiumPeriodDb = require("../../sql/src/models/cognitive_centivizer_research/hamPremiumPeriod");
const { Op } = require("sequelize");
const global = require("../globals");

/**
 * A helper function to get the premium end date to filter the data
 * @param {String} userId The user id from HAM user table 
 * @returns A list. First item is null if there is no such user. Return the premium end date (date object) if the user is/was a premium user.
 *          If not, then return the user account first created date + 1 month. The second item is true iff the user is premium user or not
 */
 const getPremiumEndDate = async (userId) => {
  const user = await userDb.findOne({
    where: {
      id: userId
    }
  });
  if (!user) {
    return [null, false];
  }
  const email = user.email;
  const premiumPeriod = await userPremiumPeriodDb.findOne({
    where: {
      email
    }
  });
  // If the user has premiumPeriod
  if (premiumPeriod && premiumPeriod.premiumEndDate) {
    return [new Date(premiumPeriod.premiumEndDate), true]
  } else {
    // If user does not have the premium period, this implies it's a freemium user
    // Thus, return the date when freemium user first created + 1 month
    const createdDate = new Date(user.createdAt);
    createdDate.setMonth(createdDate.getMonth() + 1); // Add 1 month since first month is free
    return [createdDate, false];
  }
}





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

  // Find the premium period
  const existingPeriod = await userPremiumPeriodDb.findOne({ where: { email } });
  if (existingPeriod) {
    // Register the preiod
    let today = new Date();
    // the premiumEndDate should be NULL right now so we can set it
    today.setMonth(today.getMonth() + existingPeriod.numMonthlySubscriptions);
    existingPeriod.premiumEndDate = today;
    // Save the premium period
    await existingPeriod.save();
  }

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


/**
 * Update the premium period for the HAM user
 * @param {String} email The customer email 
 * @param {Object[]} lineItems A list of product objects where it contains the product ID and variant ID of the product that user has purchased.
 * @param {res} res The response object
 */
const updatePremiumPeriod = async (email, lineItems, res) => {
  try {
    const existingUser = await userDb.findOne({ where: { email } });
    let existingPeriod = await userPremiumPeriodDb.findOne({ where: { email } });

    let numSub = 0;
    // Get number of subscriptions
    lineItems.forEach(p => {
      // The product id is referring to the premium product
      // The variant id is referring to the monthly subscription
      if (p.product_id == "6804627488827" && p.variant_id == "40136412397627") {
        numSub ++;
      }
    });

    // If numMonthlySubscriptions is 0 then no need to create the table.
    if (numSub === 0) {
      return res.status(200).json({ success: true, message: "No items to save." })
    }

    if (existingPeriod) {
      // If we have existing period, then we update the numMonthlySubscriptions
      existingPeriod.numMonthlySubscriptions += numSub;
    } else { 
      // If we do not have, then create one
      existingPeriod = await userPremiumPeriodDb.create({ email, numMonthlySubscriptions: numSub });
    };

    // Now if the user exists, then we should active the premium period
    let today = new Date();
    if (existingUser) {
      // If the premiumEndDate is null, then it means the user is deactived. So we can start the premium period from today.
      if (!existingPeriod.premiumEndDate) {
        today.setMonth(today.getMonth() + existingPeriod.numMonthlySubscriptions);
      } else {
        // User is still in the premium period, so we will directly update the months
        today = new Date(existingPeriod.premiumEndDate);
        today.setMonth(today.getMonth() + numSub);
      }
      // In either case, we should start active the user
      existingPeriod.premiumEndDate = today;
    }
    await existingPeriod.save();
    return res.status(200).json({ success: true, message: "Updated successfully." })
  } catch (err) {
    console.error(err);
    errors_list.general(res, err);
  }
}


/**
 * 
 * @param {String} email Customer's email address
 * @param {List[Object]} refundList A list of object. Check productCancelledSampleData.js with the refunds field.
 * @param {Response} res Response object 
 */
const updatePremiumPeriodForRefund = async (email, refundList, res) => {
  try {
    const existingPeriod = await userPremiumPeriodDb.findOne({ where: { email }});

    if (existingPeriod) {
      // Number of subscription needs for the refund
      let numSub = 0;

      // User has not started their premium period yet, then just update the counter by -1
      for (const refundObject of refundList) {
        for (const item of refundObject.refund_line_items) {
          const { product_id, variant_id } = item.line_item;
          if (product_id == "6804627488827" && variant_id == "40136412397627") {
            numSub ++;
          }
        }
      }

      // If existingPeriod date - numSub month is still >= today, then update it to the existingPeriod date
      const today = new Date();
      // Update the month
      let premiumEndDate = new Date(existingPeriod.premiumEndDate);
      if (premiumEndDate > today) {
        premiumEndDate.setMonth(premiumEndDate.getMonth() - numSub);
        if (premiumEndDate < today) {
          existingPeriod.premiumEndDate = today;
        } else {
          existingPeriod.premiumEndDate = premiumEndDate;
        }
        // Prevents if value is less than 0
        existingPeriod.numMonthlySubscriptions = Math.max(existingPeriod.numMonthlySubscriptions - numSub, 0);
        await existingPeriod.save();
      }
    }
    return res.status(200).json({
      success: true,
      message: "Updated successfully."
    });
  } catch (err) {
    console.error(err);
    errors_list.general(res, err);
  }
};



module.exports = {
  signUpHamUser,
  updateHamUser,
  updatePremiumPeriod,
  getPremiumEndDate,
  updatePremiumPeriodForRefund
};
