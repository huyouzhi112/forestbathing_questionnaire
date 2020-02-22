'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable("resident", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      username: {
        type: Sequelize.STRING,
        validate: {
          len: [4, 30]
        },
        unique: true,
        allowNull: false
      },
      salt: {
        type: Sequelize.STRING,
        allowNull: false
      },
      saltedHash: {
        type: Sequelize.STRING,
        allowNull: false
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      middle_name: Sequelize.STRING,
      last_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      birth_date: {
        type: Sequelize.STRING,
        allowNull: false
      },
      age: {
        type: Sequelize.INTEGER,
        validate: {
          min: 0,
          max: 150
        }
      },
      gender: Sequelize.STRING,
      email: {
        type: Sequelize.STRING,
        unique: true
      },
      country: Sequelize.STRING,
      education: Sequelize.STRING,
      // affiliation_id: {
      //   type: Sequelize.INTEGER,
      //   references: {
      //     model: 'affiliation',
      //     key: 'id'
      //   },
      //   allowNull: false
      // },
      createdAt: Sequelize.DATE,
      updatedAt: Sequelize.DATE,
    })
    /*
      Add altering commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.createTable('users', { id: Sequelize.INTEGER });
    */
  },

  down: (queryInterface, Sequelize) => {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
