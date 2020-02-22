'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
 /*    return Promise.all([
      queryInterface.createTable("linked_users_relations", {
        // user_id: {
        //   type: Sequelize.INTEGER,
        //   references: {
        //     model: 'user',
        //     key: 'id'
        //   },
        //   allowNull: false
        // },
        linked_account_id: {
          type: Sequelize.INTEGER,
          references: {
            model: 'linked_account',
            key: 'id'
          },
          allowNull: false
        },
        resident_id: {
          type: Sequelize.INTEGER,
          references: {
            model: 'resident',
            key: 'id'
          },
          allowNull: false
        },
        createdAt: Sequelize.DATE,
        updatedAt: Sequelize.DATE,
      }),
      queryInterface.createTable("group_relation", {
        group_id: {
          type: Sequelize.INTEGER,
          references: {
            model: 'group',
            key: 'id'
          },
          allowNull: false
        },
        staff_id: {
          type: Sequelize.INTEGER,
          references: {
            model: 'staff',
            key: 'id'
          },
          allowNull: false
        },
        resident_id: {
          type: Sequelize.INTEGER,
          references: {
            model: 'resident',
            key: 'id'
          },
          allowNull: false
        },
        createdAt: Sequelize.DATE,
        updatedAt: Sequelize.DATE,
      }),

    ]) */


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
