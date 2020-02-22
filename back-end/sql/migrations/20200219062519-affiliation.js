'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.createTable("affiliation",{
      id: {
          type: Sequelize.INTEGER,
          primaryKey: true,
          autoIncrement: true
        },
      affiliation_name: {
          type: Sequelize.STRING,
          allowNull: false
      },
      address: Sequelize.STRING,
      num_of_units: Sequelize.INTEGER,
      num_of_ppl_dementia: Sequelize.INTEGER,
      createdAt:Sequelize.DATE,
      updatedAt:Sequelize.DATE,
    })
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
