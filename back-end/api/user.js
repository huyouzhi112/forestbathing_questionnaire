const errors_list = require('../controllers/errors');
const userSQL = require('../sql/src/models/user');
const helper = require('../functions/helper');


/**
 * A helper function that checks the given value exists in the database or not
 * @param {*} fieldValue The field value that we check if exists or not
 * @param {string} fieldName The field name that we check if exists or not
 * @param {*} res The response object 
 */
async function checkAlreadyExist(fieldValue, fieldName, res) {
    if (fieldValue) {
        const existingValue = await userSQL.findOne({
            where: {
                [fieldName]: fieldValue
            }
        });
        if (existingValue) {
            return errors_list.already_exist(fieldName, res);
        }
    }
}


/**
 * A helper function to create a user table. Return the id (string) if created succesfully otherwise error response (object).
 * @param {*} req The request object
 * @param {*} res The response object
 */
exports.createUser = async function (req, res) {
    if (!req.body.password) {
        return errors_list.password_missing(res);
    }
    
    const strongRegex = new RegExp(process.env.STRONG_REGEX);
    if (!strongRegex.test(req.body.password)) {
        return errors_list.password_too_weak(res) ;
    }

    // Since we need at least one of them to register an account
    if (!req.body.email && !req.body.username) {
        return errors_list.username_and_email_missing(res);
    }

    const usernameExist = await checkAlreadyExist(req.body.username, 'username', res);
    if (usernameExist) {
        return usernameExist;
    }
    
    const emailExist = await checkAlreadyExist(req.body.email, 'email', res);
    if (emailExist) {
        return emailExist;
    }

    const phoneExist = await checkAlreadyExist(req.body.phone, 'phone', res);
    if (phoneExist) {
        return phoneExist;
    }

    const pass = helper.encryptUserPassword(req.body.password);
    try {
        const newUser = await userSQL.create({
            username: req.body.username,
            salt: pass.salt,
            saltedHash: pass.saltedHash,
            first_name: req.body.first_name,
            middle_name: req.body.middle_name,
            last_name: req.body.last_name,
            email: req.body.email,
            phone: req.body.phone
        });
        return newUser.id;
    } catch(error) {
        return errors_list.general(res, error)
    }
}