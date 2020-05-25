"use strict";

const express = require("express");
const router = express.Router();
const checkAuth = require("../middleware/check-auth");

// Connect to database
// const UserDB = require("../models/user_models/user");
// const ScoresDB = require('../models/score');
// const cogDB = require("../models/cognitivecentivizer");
// const LinkedAccountDB = require("../models/user_models/linked_accounts");

const helper = require("../functions/helper");
const login = require("../controllers/login");

//SQL
const AdminSQL = require("../sql/src/models/long_term_care_models/admin");
const AffiliationSQL = require("../sql/src/models/long_term_care_models/affiliation");
const ResidentSQL = require("../sql/src/models/long_term_care_models/resident");
const GroupSQL = require("../sql/src/models/long_term_care_models/group");
const LinkedAccountSQL = require("../sql/src/models/long_term_care_models/linked_accounts");
const StaffSQL = require("../sql/src/models/long_term_care_models/staff");
const UserSQL = require("../sql/src/models/long_term_care_models/user");

const AuthenticateValidation = require("../request-schemas/accounts/authenticate");
const { Joi, celebrate } = require("celebrate");
const SignupEditValidation = require("../request-schemas/accounts/signup_edit");

// Routing
router
  .route("/")
  //Get all users in database, non detailed
  .get(checkAuth, async function (req, res) {
    // Check authorzation
    if (req.userData.user_type === "Systems") {
      try {
        const user = await UserSQL.findAll({
          attributes: {
            exclude: ["createdAt", "updatedAt", "salt", "saltedHash"],
          },
          // include: [
          //     { model: LinkedAccountSQL, through: { attributes: [] }, attributes: ['id', 'first_name', 'last_name'] },
          //     { model: GroupSQL, through: { attributes: [] }, attributes: ['id', 'group_name', 'description'] },
          // ]
        });

        if (!user) {
          return res.status(404).json({
            success: false,
            error: "Unable to fetch user(s)",
          });
        }
        return res.status(200).json({
          success: true,
          user: user,
        });
      } catch (error) {
        return res.status(500).json({
          success: false,
          error: error.message,
        });
      }
    } else {
      return res.status(401).json({
        success: false,
        error: "Unauthorized",
      });
    }
  });

// Have to check for GET method
router
  .route("/:userID")
  .get(checkAuth, async function (req, res) {
    //find user to return if authorized--------------------------------------------------------------------------------------
    const user = await UserSQL.findByPk(req.params.userID, {
      attributes: { exclude: ["createdAt", "updatedAt", "salt", "saltedHash"] },
      // include: [
      //     { model: LinkedAccountSQL, through: { attributes: [] }, attributes: ['id', 'first_name', 'last_name'] },
      //     { model: GroupSQL, through: { attributes: [] }, attributes: ['id', 'group_name', 'description'] },
      // ],
    });

    if (!user) {
      //user was not found
      return res.status(404).json({
        success: false,
        error: "Unable to fetch userID: " + req.params.userID,
      });
    }

    //check authorization------------------------------------------------------------------------------------------------------
    if (
      req.userData.user_type === "Systems" ||
      (req.userData.user_type === "Users" &&
        req.userData.userID == req.params.userID)
    ) {
      // try {
      //     const user = await UserDB.findOne({_id: req.params.userID}).select('-__v -_id -salt -saltedHash');
      //     if (!user) {
      //         return res.status(404).json({
      //             success: false,
      //             error: 'Unable to fetch userID: ' +  req.params.userID
      //         });
      //     }
      //     return res.status(200).json({
      //         success: true,
      //         user: user
      //     });
      // } catch (error) {
      //     return res.status(500).json({
      //         success: false,
      //         error: error.message
      //     });
      // }
    }
    // else if (req.userData.user_type === 'LinkedAccount'){
    //     try {
    //         //Verify if user is getting himself
    //         const user = await UserDB.findOne({_id: req.params.userID}).select('-__v -_id -salt -saltedHash');
    //         if (!user) {
    //             return res.status(404).json({
    //                 success: false,
    //                 error: 'Unable to fetch userID: ' +  req.params.userID
    //             });
    //         }
    //         // Verify if the linked account is linked to user
    //         if (user.linked_account_ids.toString().includes(req.userData.userID)) {
    //             return res.status(200).json({
    //                 success: true,
    //                 user: user
    //             });
    //         } else {
    //             return res.status(401).json({
    //                 success: false,
    //                 error: 'Unauthorized'
    //             });
    //         }
    //     } catch (error) {
    //         return res.status(500).json({
    //             success: false,
    //             error: error.message
    //         });
    //     }
    // }
    else {
      return res.status(401).json({
        success: false,
        error: "Unauthorized",
      });
    }

    //return the user if authorized---------------------------------------------------------------------------------------------
    return res.status(200).json({
      success: true,
      user: user,
    });
  })
  .put(
    checkAuth,
    celebrate({
      params: Joi.object().keys({
        userID: Joi.string().length(36).required(),
      }),
      body: SignupEditValidation.accounts_PUT_schema,
    }),

    async function (req, res) {
      // Prevent req.body to change sensitive information
      delete req.body.username;
      delete req.body.password;
      delete req.body.subscription_status;
      delete req.body.session_ids;
      delete req.body.linked_account_ids;
      delete req.body.requests_to_link;
      delete req.body.createdAt;
      delete req.body.updatedAt;
      
      if (
            req.userData.user_type === "Systems" ||
            ( req.userData.user_type === "Users" &&
              req.userData.userID == req.params.userID )
      ) {
        try {
        //   const user = await UserDB.findOneAndUpdate(
        //     { _id: req.params.userID },
        //     req.body
        //   );
        //   if (!user) {
        //     return res.status(404).json({
        //       success: false,
        //       error: "Unable to fetch and update userID: " + req.params.userID,
        //     });
        //   }
        //   return res.status(200).json({
        //     success: true,
        //     message: "User ID: " + user._id + " successfully updated",
        //   });

            //find the user to update
            const user = await UserSQL.findByPk(req.params.userID);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch user ID: ' + req.params.userID,
                });
            }

            //update user
            await user.update(req.body);
            return res.status(200).json({
                success: true,
                message: user.id + " was updated"
            });
        
        } catch (error) {
          return res.status(500).json({
            success: false,
            error: error.message,
          });
        }

      } else {
        return res.status(401).json({
          success: false,
          error: "Unauthorized",
        });
      }
      
    }
  )
  .delete(checkAuth, async function (req, res) {
    if (req.userData.user_type === "Systems") {
      try {
        //const user = await UserDB.findOneAndRemove({ _id: req.params.userID });
        const user = await UserSQL.findByPk(req.params.userID);

        if (!user) {    //user not found
          return res.status(404).json({
            success: false,
            error: "Unable to fetch and delete userID: " + req.params.userID,
          });
        }
        // // Remove user from linked account linking
        // await LinkedAccountDB.update(
        //   { _id: { $in: user.linked_account_ids } },
        //   { $pull: { linked_account_ids: user._id } },
        //   { multi: true }
        // );
        
        await user.destroy();

        return res.status(200).json({
          success: true,
          message: " User ID: " + user._id + " was deleted",
        });
        // let accountAndErrors = [];
        // pullAccountFromUserLinkedAccount(0, user._id, user.linked_account_ids, accountAndErrors, function() {
        //     return res.status(200).json({
        //         success: true,
        //         message: ' User ID: ' + user._id + " was deleted",
        //         linkedAccountMessages: accountAndErrors
        //     });
        // });
      } catch (error) {
        return res.status(500).json({
          success: false,
          error: error.message,
        });
      }

    } else {
      return res.status(401).json({
        success: false,
        error: "Unauthorized",
      });
    }

  });

function hasDuplicates(array) {
  var valuesSoFar = Object.create(null);
  for (var i = 0; i < array.length; ++i) {
    var value = array[i];
    if (value in valuesSoFar) {
      return true;
    }
    valuesSoFar[value] = true;
  }
  return false;
}

router.post(
  "/signup",
  celebrate({ body: SignupEditValidation.users_POST_schema }),
  async function (req, res) {
    console.log(req.body);
    if (
      req.body.session_id_cognitive_centivizer &&
      hasDuplicates(req.body.session_id_cognitive_centivizer)
    ) {
      return res.status(400).json({
        success: false,
        error: "Bad Request, cognitive sessions ids have duplicates",
      });
    }
    // Add this user to User Database

    //username / password was not entered
    if (!req.body.username || !req.body.password) {
      return res.status(400).json({
        success: false,
        error: "Username or Password is empty",
      });
    }

    //test if password is strong enough
    const strongRegex = new RegExp(process.env.STRONG_REGEX);
    if (!strongRegex.test(req.body.password)) {
      console.log("fail regex test");
      return res.status(400).json({
        success: false,
        error: "password too weak",
      });
    }

    //create new user
    newUser = helper.encryptUserPassword(req.body.password);
    try {
      //Find cognitive centivizer sessions and attach to UserDB.session_ids
      if (req.body.session_id_cognitive_centivizer) {

            //probably don't need to do this
        // let pre = await cogDB.find({
        //   _id: { $in: req.body.session_id_cognitive_centivizer },
        // });
        // let sessions = [];
        // pre.forEach((session, i) => {
        //   if (session.user_id === null) {
        //     console.log(session._id);
        //     sessions.push(session._id);
        //   }
        // });

        // console.log(sessions);
        const user = await UserSQL.create({
            username: req.body.username,
            salt: newUser.salt || '',
            saltedHash: newUser.saltedHash || '',
            first_name: req.body.first_name,
            middle_name: req.body.middle_name || '',
            last_name: req.body.last_name,
            birth_date: new Date(req.body.birth_date),
            age: req.body.age || -1,
            gender: req.body.gender || '',
            email: req.body.email || '',
            country: req.body.country || '',
            //session_ids: [],
            // status: req.body.status || '',
            // subscription_status: true,
            canAccessData:true,
        });
        // const user = await UserDB.create({
        //   username: req.body.username,
        //   salt: newUser.salt,
        //   saltedHash: newUser.saltedHash,
        //   first_name: req.body.first_name,
        //   middle_name: req.body.middle_name || "",
        //   last_name: req.body.last_name,
        //   birth_date: new Date(req.body.birth_date),
        //   age: req.body.age || -1,
        //   gender: req.body.gender || "",
        //   email: req.body.email || "",
        //   country: req.body.country || "",
        //   session_ids: {
        //     cognitive_centivizer: sessions || [],
        //     personal_tv: [],
        //     experiential_centivizer: [],
        //     pedal_exerciser: [],
        //     travel_video: [],
        //   },
        //   status: req.body.status || "",
        //   // photo:[], //leave empty for now
        //   subscription_status: true,
        //   linked_accounts: [],
        // });

        // probably do not need this
        // await cogDB.update(
        //   { _id: { $in: sessions } },
        //   { user_id: user._id },
        //   { multi: true }
        // );

        return res.status(201).json({
          success: true,
          message: "User created successfully",
          id: user._id,
          username: user.username,
        });

      } else {//-------------actually probably do not need anything above------------------------------------------------------
        // const user = await UserDB.create({
        //   username: req.body.username,
        //   salt: newUser.salt,
        //   saltedHash: newUser.saltedHash,
        //   first_name: req.body.first_name,
        //   middle_name: req.body.middle_name || "",
        //   last_name: req.body.last_name,
        //   birth_date: new Date(req.body.birth_date),
        //   age: req.body.age || -1,
        //   gender: req.body.gender || "",
        //   email: req.body.email || "",
        //   country: req.body.country || "",
        //   session_ids: {
        //     cognitive_centivizer: [],
        //     personal_tv: [],
        //     experiential_centivizer: [],
        //     pedal_exerciser: [],
        //     travel_video: [],
        //   },
        //   status: req.body.status || "",
        //   photo: [], //leave empty for now
        //   subscription_status: true,
        //   linked_accounts: [],
        // });

        const user = await UserSQL.create({
            username: req.body.username,
            salt: newUser.salt || '',
            saltedHash: newUser.saltedHash || '',
            first_name: req.body.first_name,
            middle_name: req.body.middle_name || '',
            last_name: req.body.last_name,
            birth_date: new Date(req.body.birth_date),
            age: req.body.age || -1,
            gender: req.body.gender || '',
            email: req.body.email || '',
            country: req.body.country || '',
            //session_ids: [],
            // status: req.body.status || '',
            // subscription_status: true,
            canAccessData:true,
        });

        return res.status(201).json({
          success: true,
          message: "User created successfully",
          id: user._id,
          username: user.username,
        });
      }

    } catch (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

  }
);

//login route
router.post(
  "/login",
  celebrate({ body: AuthenticateValidation.login }),
  function (req, res) {
    login.login(req, res, UserSQL);
  }
);

// router.put(
//   "/edit/change_password",
//   checkAuth,
//   celebrate({ body: AuthenticateValidation.change_password }),
//   function (req, res) {
//     edit_account.change_password(req, res, UserDB);
//   }
// );
module.exports = router;
