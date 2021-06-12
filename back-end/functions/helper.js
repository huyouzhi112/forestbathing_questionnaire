"use strict";

const crypto = require('crypto');

module.exports = {
    /**
     * Delete salt and saltedHash before sending response back
     * @param {Object} user
     */
    deleteSaltAndHash: function(user) {
        // Can't use delete operator
        delete user.salt;
        delete user.saltedHash;
        return user;
    },

    encryptUserPassword: function(password) {
        let user = {};

        if (!password) {
            user.salt = null;
            user.saltedHash = null;
        } else {
            let salt = crypto.randomBytes(16).toString('base64');
            let hash = crypto.createHmac('sha512', salt);
            hash.update(password);
            user.salt = salt;
            user.saltedHash = hash.digest('base64');
        }
        return user;
    },

    /**
     * Check password and saltedHash of the user
     * @param {Object} user 
     * @param {String} user.salt
     * @param {String} user.saltedHash
     * @param {String} password 
     * 
     * @return {Boolean}
     */
    checkPassword: function(user, password) {
        // console.log(user.dataValues.salt)
        let hash = crypto.createHmac('sha512', user.salt);
        hash.update(password);
        let value = hash.digest('base64');

        return user.saltedHash === value;
    }
}