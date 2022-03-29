"use strict";


module.exports = () => {
  // 2RaceWithMe

  // friends list
  const ENPAU_ENPAU_friend = require("../src/models/friends/ENPAU_ENPAU_friend")
  const ENPAU_EPAU_friend = require("../src/models/friends/ENPAU_EPAU_friend")
  const ENPAU_resident_friend = require("../src/models/friends/ENPAU_resident_friend")

  const EPAU_ENPAU_friend = require("../src/models/friends/EPAU_ENPAU_friend")
  const EPAU_EPAU_friend = require("../src/models/friends/EPAU_EPAU_friend")
  const EPAU_resident_friend = require("../src/models/friends/EPAU_resident_friend")

  const resident_ENPAU_friend = require("../src/models/friends/resident_ENPAU_friend")
  const resident_resident_friend = require("../src/models/friends/resident_resident_friend")
  const resident_EPAU_friend = require("../src/models/friends/resident_EPAU_friend")
  //friend request 
  const ENPAU_ENPAU_friend_request = require("../src/models/friend_requests/ENPAU_ENPAU_friend_request")
  const ENPAU_EPAU_friend_request = require("../src/models/friend_requests/ENPAU_EPAU_friend_request")
  const ENPAU_resident_friend_request = require("../src/models/friend_requests/ENPAU_resident_friend_request")

  const EPAU_ENPAU_friend_request = require("../src/models/friend_requests/EPAU_ENPAU_friend_request")
  const EPAU_EPAU_friend_request = require("../src/models/friend_requests/EPAU_EPAU_friend_request")
  const EPAU_resident_friend_request = require("../src/models/friend_requests/EPAU_resident_friend_request")

  const resident_ENPAU_friend_request = require("../src/models/friend_requests/resident_ENPAU_friend_request")
  const resident_EPAU_friend_request = require("../src/models/friend_requests/resident_EPAU_friend_request")
  const resident_resident_friend_request = require("../src/models/friend_requests/resident_resident_friend_request")


  // External
  const System = require("../src/models/long_term_care_models/system")
  const EPAU = require("../src/models/external_paying_autonomous_user")
  const ENPAU = require("../src/models/external_non_paying_autonomous_user")
  // Affiliation
  const Affiliation = require("../src/models/long_term_care_models/affiliation")
  const Group = require("../src/models/long_term_care_models/group")
  const Staff = require("../src/models/long_term_care_models/staff")
  const Resident = require("../src/models/long_term_care_models/resident")
  const Admin = require("../src/models/long_term_care_models/admin")
  //Units
  const PhysicalUnit = require('../src/models/physical_unit')
  // const PhysicalUnitHistory = require('../src/models/physical_unit_history')
  const global = require('../../controllers/globals')
  //Streaming codes
  const streaming_code = require('../src/models/streaming_enpau_code')
  // Requests
  const AffiliationRequest = require('../src/models/long_term_care_models/affiliation_request')
  const OwnershipRequest = require('../src/models/long_term_care_models/ownership_request')
  // Notifications
  const Notification = require("../src/models/notification")
  // Media
  const Photo = require('../src/models/media/photo');
  const Video = require('../src/models/media/video');
  const mediaTag = require('../src/models/media/tag');
  const photo_tag_relation = require('../src/models/media/photo_tag_relation');
  const video_tag_relation = require('../src/models/media/video_tag_relation');

  const ENPAU_ENPAU_send_photo = require('../src/models/media/send_photo_relations/ENPAU_ENPAU_send_photo')
  const ENPAU_EPAU_send_photo = require('../src/models/media/send_photo_relations/ENPAU_EPAU_send_photo')
  const ENPAU_resident_send_photo = require('../src/models/media/send_photo_relations/ENPAU_resident_send_photo')
  const EPAU_ENPAU_send_photo = require('../src/models/media/send_photo_relations/EPAU_ENPAU_send_photo')
  const EPAU_EPAU_send_photo = require('../src/models/media/send_photo_relations/EPAU_EPAU_send_photo')
  const EPAU_resident_send_photo = require('../src/models/media/send_photo_relations/EPAU_resident_send_photo')
  const resident_ENPAU_send_photo = require('../src/models/media/send_photo_relations/resident_ENPAU_send_photo')
  const resident_EPAU_send_photo = require('../src/models/media/send_photo_relations/resident_EPAU_send_photo')
  const resident_resident_send_photo = require('../src/models/media/send_photo_relations/resident_resident_send_photo')


  const ENPAU_ENPAU_send_video = require('../src/models/media/send_video_relations/ENPAU_ENPAU_send_video')
  const ENPAU_EPAU_send_video = require('../src/models/media/send_video_relations/ENPAU_EPAU_send_video')
  const ENPAU_resident_send_video = require('../src/models/media/send_video_relations/ENPAU_resident_send_video')
  const EPAU_ENPAU_send_video = require('../src/models/media/send_video_relations/EPAU_ENPAU_send_video')
  const EPAU_EPAU_send_video = require('../src/models/media/send_video_relations/EPAU_EPAU_send_video')
  const EPAU_resident_send_video = require('../src/models/media/send_video_relations/EPAU_resident_send_video')
  const resident_ENPAU_send_video = require('../src/models/media/send_video_relations/resident_ENPAU_send_video')
  const resident_EPAU_send_video = require('../src/models/media/send_video_relations/resident_EPAU_send_video')
  const resident_resident_send_video = require('../src/models/media/send_video_relations/resident_resident_send_video')






  // Affiliation Relationships
  Affiliation.hasOne(Admin)
  Admin.belongsTo(Affiliation)
  Affiliation.belongsToMany(Resident, { through: "AffiliationResident", as: global.resident })
  Resident.belongsToMany(Affiliation, { through: "AffiliationResident", as: global.affiliation })
  Affiliation.hasMany(Staff)
  Staff.belongsTo(Affiliation)
  Affiliation.hasMany(Group)
  Group.belongsTo(Affiliation)
  // Group Relations
  Group.belongsToMany(Resident, { through: "GroupResident", as: global.resident })
  Resident.belongsToMany(Group, { through: "GroupResident", as: global.group })

  Group.belongsToMany(Staff, { through: "GroupStaff", as: global.staff })
  Staff.belongsToMany(Group, { through: "GroupStaff", as: global.group })

  // Physical Units and history
  Affiliation.hasMany(PhysicalUnit)
  PhysicalUnit.belongsTo(Affiliation)

  EPAU.hasMany(PhysicalUnit)
  PhysicalUnit.belongsTo(EPAU)

  // ownership requests
  Affiliation.hasMany(OwnershipRequest)
  OwnershipRequest.belongsTo(Affiliation)

  Resident.hasOne(OwnershipRequest)
  OwnershipRequest.belongsTo(Resident)


  //an affiliation can receive many requests
  Affiliation.hasMany(AffiliationRequest)
  AffiliationRequest.belongsTo(Affiliation)

  //one resident can have max 1 request
  Resident.hasOne(AffiliationRequest)
  AffiliationRequest.belongsTo(Resident)


  // External from affiliation
  //EP EPAU
  // EPAU.hasMany(EP, { foreignKey: 'EPControllerId', onUpdate: "RESTRICT", onDelete: "CASCADE" });
  // EP.belongsTo(EPAU, { foreignKey: 'EPControllerId', as: 'EPController' });

  //resident EPAU
  EPAU.hasMany(Resident, { foreignKey: 'ResidentControllerId', onUpdate: "RESTRICT", onDelete: "CASCADE" });
  Resident.belongsTo(EPAU, { foreignKey: 'ResidentControllerId', as: 'ResidentController' });

  Affiliation.hasMany(Resident, { foreignKey: 'TemporaryAffiliationControllerId', onUpdate: "RESTRICT", onDelete: "CASCADE" });
  Resident.belongsTo(Affiliation, { foreignKey: 'TemporaryAffiliationControllerId', as: 'TemporaryAffiliationController' });


  //Streaming codes
  EPAU.hasMany(streaming_code, { onUpdate: "RESTRICT", onDelete: "CASCADE" })
  streaming_code.belongsTo(EPAU)
  ENPAU.hasOne(streaming_code, { onUpdate: "RESTRICT", onDelete: "CASCADE" })
  streaming_code.belongsTo(ENPAU)

  // Friends relations
  function setUpFriendRelations(userModel, friendModel, relationModel) {
    userModel.hasMany(relationModel, { foreignKey: "userId", onUpdate: "RESTRICT", onDelete: "CASCADE" })
    friendModel.hasMany(relationModel, { foreignKey: "friendId", onUpdate: "RESTRICT", onDelete: "CASCADE" })
    relationModel.belongsTo(userModel, { as: "user", foreignKey: "userId" })
    relationModel.belongsTo(friendModel, { as: "friend", foreignKey: "friendId" })
  }
  setUpFriendRelations(EPAU, EPAU, EPAU_EPAU_friend)
  setUpFriendRelations(EPAU, ENPAU, EPAU_ENPAU_friend)
  setUpFriendRelations(EPAU, Resident, EPAU_resident_friend)

  setUpFriendRelations(ENPAU, EPAU, ENPAU_EPAU_friend)
  setUpFriendRelations(ENPAU, ENPAU, ENPAU_ENPAU_friend)
  setUpFriendRelations(ENPAU, Resident, ENPAU_resident_friend)

  setUpFriendRelations(Resident, EPAU, resident_EPAU_friend)
  setUpFriendRelations(Resident, ENPAU, resident_ENPAU_friend)
  setUpFriendRelations(Resident, Resident, resident_resident_friend)

  function setUpRequestRelations(requestorModel, receiverModel, relationModel) {
    requestorModel.hasMany(relationModel, { foreignKey: "requestorId", onUpdate: "RESTRICT", onDelete: "CASCADE" })
    receiverModel.hasMany(relationModel, { foreignKey: "receiverId", onUpdate: "RESTRICT", onDelete: "CASCADE" })
    relationModel.belongsTo(requestorModel, { as: "requestor", foreignKey: "requestorId" })
    relationModel.belongsTo(receiverModel, { as: "receiver", foreignKey: "receiverId" })
  }
  setUpRequestRelations(EPAU, EPAU, EPAU_EPAU_friend_request)
  setUpRequestRelations(EPAU, ENPAU, EPAU_ENPAU_friend_request)
  setUpRequestRelations(EPAU, Resident, EPAU_resident_friend_request)

  setUpRequestRelations(ENPAU, EPAU, ENPAU_EPAU_friend_request)
  setUpRequestRelations(ENPAU, ENPAU, ENPAU_ENPAU_friend_request)
  setUpRequestRelations(ENPAU, Resident, ENPAU_resident_friend_request)

  setUpRequestRelations(Resident, EPAU, resident_EPAU_friend_request)
  setUpRequestRelations(Resident, ENPAU, resident_ENPAU_friend_request)
  setUpRequestRelations(Resident, Resident, resident_resident_friend_request)


  // Media
  PhysicalUnit.hasMany(Photo);
  Photo.belongsTo(PhysicalUnit);
  function setUpMediaRelations(modelType) {
    modelType.hasMany(Photo, { onUpdate: "RESTRICT", onDelete: "CASCADE" })
    Photo.belongsTo(modelType)
    modelType.hasMany(Video, { onUpdate: "RESTRICT", onDelete: "CASCADE" })
    Video.belongsTo(modelType)
  }
  setUpMediaRelations(EPAU)
  setUpMediaRelations(ENPAU)
  setUpMediaRelations(Resident)

  function setUpSendRelations(senderModel, receiverModel, relationModel, entityModel) {
    entityModel.hasMany(relationModel, { foreignKey: "mediaId", onUpdate: "RESTRICT", onDelete: "CASCADE" })
    relationModel.belongsTo(entityModel, { as: "media", foreignKey: "mediaId" })

    senderModel.hasMany(relationModel, { foreignKey: "senderId", onUpdate: "RESTRICT", onDelete: "CASCADE" })
    receiverModel.hasMany(relationModel, { foreignKey: "receiverId", onUpdate: "RESTRICT", onDelete: "CASCADE" })
    relationModel.belongsTo(senderModel, { as: "sender", foreignKey: "senderId" })
    relationModel.belongsTo(receiverModel, { as: "receiver", foreignKey: "receiverId" })
  }

  setUpSendRelations(ENPAU, ENPAU, ENPAU_ENPAU_send_video, Video)
  setUpSendRelations(ENPAU, Resident, ENPAU_resident_send_video, Video)
  setUpSendRelations(ENPAU, EPAU, ENPAU_EPAU_send_video, Video)

  setUpSendRelations(EPAU, ENPAU, EPAU_ENPAU_send_video, Video)
  setUpSendRelations(EPAU, Resident, EPAU_resident_send_video, Video)
  setUpSendRelations(EPAU, EPAU, EPAU_EPAU_send_video, Video)

  setUpSendRelations(Resident, ENPAU, resident_ENPAU_send_video, Video)
  setUpSendRelations(Resident, Resident, resident_resident_send_video, Video)
  setUpSendRelations(Resident, EPAU, resident_EPAU_send_video, Video)


  setUpSendRelations(ENPAU, ENPAU, ENPAU_ENPAU_send_photo, Photo)
  setUpSendRelations(ENPAU, Resident, ENPAU_resident_send_photo, Photo)
  setUpSendRelations(ENPAU, EPAU, ENPAU_EPAU_send_photo, Photo)

  setUpSendRelations(EPAU, ENPAU, EPAU_ENPAU_send_photo, Photo)
  setUpSendRelations(EPAU, Resident, EPAU_resident_send_photo, Photo)
  setUpSendRelations(EPAU, EPAU, EPAU_EPAU_send_photo, Photo)

  setUpSendRelations(Resident, ENPAU, resident_ENPAU_send_photo, Photo)
  setUpSendRelations(Resident, Resident, resident_resident_send_photo, Photo)
  setUpSendRelations(Resident, EPAU, resident_EPAU_send_photo, Photo)


  //notifications: polymorphic 
  function notificationUser(UserModel, type) {
    UserModel.hasMany(Notification, {
      foreignKey: 'userId',
      as: 'user',
      constraints: false,
      scope: {
        userType: type
      }
    });
    Notification.belongsTo(UserModel, { foreignKey: 'userId', constraints: false });
  }
  notificationUser(EPAU, 'EPAU');
  notificationUser(ENPAU, 'ENPAU');
  notificationUser(Admin, 'Admin');
  notificationUser(Staff, 'Staff');
  notificationUser(System, 'System');

  function notificationRequest(RequestModel, type) { //a request can be linked to multiple notifications, but one notif links to one req
    RequestModel.hasMany(Notification, {
      foreignKey: 'requestId',
      as: 'request',
      constraints: false,
      scope: {
        requestType: type
      }
    });
    Notification.belongsTo(RequestModel, { foreignKey: 'requestId', constraints: false });
  }
  notificationRequest(AffiliationRequest, 'affiliation');



  // Allow game related data to not be deleted thus no onupdate ondelete cascade
  const LobbySession = require('../src/models/session_models/Physical_Centivizerv3/lobby_session');
  const GameSession = require('../src/models/session_models/Physical_Centivizerv3/game_session');
  const Login = require('../src/models/session_models/Physical_Centivizerv3/logins');
  const Event = require('../src/models/session_models/Physical_Centivizerv3/events');
  const GameVideo = require('../src/models/session_models/Physical_Centivizerv3/game_videos');
  const VideoScrolled = require('../src/models/session_models/Physical_Centivizerv3/videos_scrolled');

  Login.hasMany(LobbySession);
  LobbySession.belongsTo(Login);

  LobbySession.hasMany(VideoScrolled, { foreignKey: 'session_id' });
  VideoScrolled.belongsTo(LobbySession, { foreignKey: 'session_id' });

  // EP.hasMany(LobbySession, { constraints: false });
  // LobbySession.belongsTo(EP, { constraints: false });

  Resident.hasMany(LobbySession, { constraints: false });
  LobbySession.belongsTo(Resident, { constraints: false });

  // EP.hasMany(GameSession, { constraints: false });
  // GameSession.belongsTo(EP, { constraints: false });

  Resident.hasMany(GameSession, { constraints: false });
  GameSession.belongsTo(Resident, { constraints: false });

  LobbySession.hasMany(GameSession, { foreignKey: 'session_id' });
  GameSession.belongsTo(LobbySession, { foreignKey: 'session_id' });

  // EP.hasMany(Login, { constraints: false });
  // Login.belongsTo(EP, { constraints: false });

  Resident.hasMany(Login, { constraints: false });
  Login.belongsTo(Resident, { constraints: false });

  GameVideo.hasMany(GameSession);
  GameSession.belongsTo(GameVideo);

  GameVideo.hasMany(GameSession, { sourceKey: 'name', foreignKey: 'gameVideoName' });
  GameSession.belongsTo(GameVideo, { targetKey: 'name', foreignKey: 'gameVideoName' });

  GameVideo.hasMany(VideoScrolled);
  VideoScrolled.belongsTo(GameVideo);

  GameVideo.hasMany(VideoScrolled, { sourceKey: 'name', foreignKey: 'gameVideoName' });
  VideoScrolled.belongsTo(GameVideo, { targetKey: 'name', foreignKey: 'gameVideoName' });

  GameSession.hasMany(Event, { foreignKey: 'game_id' });
  Event.belongsTo(GameSession, { foreignKey: 'game_id' });

  // 2RaceWithMe data
  const rwm_data = require('../../sql/src/models/physical_centivizer/race_with_me_data.js');
  const rwm_games = require('../../sql/src/models/physical_centivizer/race_with_me_games.js');
  // These are not being set because they can both be null and there can't be optional foreign keys
  // rwm_games.belongsTo(Resident, {
  //   constraints: false,
  //   //foreignKey: {
  //     name:'user_id',
  //     allowNull: true,
  //     //primaryKey: true
  //   //}
  // });
  // rwm_games.belongsTo(PhysicalUnit, {
  //   constraints: false,
  //   //foreignKey: {
  //     name:'unit_id',
  //     allowNull: false,
  //     //defaultValue: "None",
  //     primaryKey: true
  //   //}
  // });

  // Braintagger
  const tagme_ltc = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc');
  const tagme_ltc_trials = require('../../sql/src/models/cognitive_centivizer_research/studies/ltc/tagme_ltc_trials');
  const braintagger_ltc_tablet = require("../src/models/cognitive_centivizer_research/studies/ltc/braintagger_ltc_tablets.js");
  const braintagger_ltc = require("../src/models/cognitive_centivizer_research/studies/ltc/braintagger_ltcs.js");

  braintagger_ltc.hasMany(braintagger_ltc_tablet, { foreignKey: 'name' });
  braintagger_ltc_tablet.belongsTo(braintagger_ltc, { foreignKey: 'name' });
  tagme_ltc_trials.belongsTo(tagme_ltc, { foreignKey: 'cognitiveCentivizerId' });

  const tagme_ham = require('../../sql/src/models/cognitive_centivizer_research/studies/ham/tagme_ham');
  const tagme_ham_trials = require('../../sql/src/models/cognitive_centivizer_research/studies/ham/tagme_ham_trials');
  tagme_ham_trials.belongsTo(tagme_ham, {foreignKey: 'cognitiveCentivizerId'});

  const hamUsers = require("../../sql/src/models/cognitive_centivizer_research/hamUsers");
  tagme_ham.belongsTo(hamUsers, { foreignKey: 'userId' })

  //battleShip
  const equipmentType = require("../src/models/battleShip/equipmentType")
  const equipment = require("../src/models/battleShip/equipment")
  equipment.belongsTo(equipmentType, { foreignKey: 'type' })
}



