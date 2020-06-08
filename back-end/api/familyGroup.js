"use strict";

const express = require('express');
const router = express.Router();

const checkAuth = require('../middleware/check-auth');
const RequestValidation = require('../request-schemas/family_groups/family_groups');
const { Joi, celebrate } = require('celebrate');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin');
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation');
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident');
const GroupSQL = require('../sql/src/models/long_term_care_models/group');
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts');
const StaffSQL = require('../sql/src/models/long_term_care_models/staff');

const EPSQL = require('../sql/src/models/external_player');
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user');
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user');
const FamilyGroupSQL = require('../sql/src/models/family_group');
const FamilyGroupRequestSQL = require('../sql/src/models/family_group_request');
const FamilyGroupJunctionSQLs = require('../sql/src/models/family_group_junctions');

const errors_list = require('../controllers/errors');
const { Op } = require('sequelize');

function hasDuplicates(array) {
    let valuesSoFar = Object.create(null);
    for (let i = 0; i < array.length; ++i) {
        let value = array[i];
        if (value in valuesSoFar) {
            return true;
        }
        valuesSoFar[value] = true;
    }
    return false;
}

router.route('/')   // Get all family groups
    
    .get(checkAuth, async function (req, res) {
        if (req.userData.user_type === 'System') {
            try {
                const family_groups = await FamilyGroupSQL.find();
                if (!family_groups) {return errors_list.family_groups_not_found(res);}

                return res.status(200).json({
                    success: true,
                    familyGroups: family_groups,
                });

            } catch (error) {
               return errors_list.general(res, error);
            }

        } else {
            return errors_list.unauthorized(res);
        }
    }) 
    
router.post('/create', checkAuth, 

    celebrate({
        params: Joi.object().keys({
            body: RequestValidation.family_groups_POST_schema,
        }),
    }),

    async function(req, res){
        console.log(req.body);
        if(hasDuplicates(req.body.EP_ids) || hasDuplicates(req.body.resident_ids) || hasDuplicates(req.body.EPAU_ids)|| hasDuplicates(req.body.ENPAU_ids)){
            return errors_list.duplicate_ids(res);
        }

        try{
            let family_group_manager_id;
            if(req.userData.user_type === 'Systems'){   //Centivizer admins have permission
                if(!req.body.managerId){                //check that a manager ID was provided
                    return errors_list.need_manager_id(res);
                }
                family_group_manager_id = managerId;

            } else if (req.userData.user_type === 'EPAU') {
                family_group_manager_id = req.userData.userID;
            
            } else {
                return errors_list.unauthorized(res);
            }

            // Check the manager exists
            const family_group_manager = await EPAUSQL.findByPk(family_group_manager_id);
            if(!family_group_manager){
                return errors_list.EPAU_not_found(res, family_group_manager_id);
            }

            // Create family group
            const new_family_group = await FamilyGroupSQL.create({
                name: req.body.group_name,
                description: req.body.description || '',
                managerId: family_group_manager_id,
            });

            // Send requests to listed members
            

            return res.status(201).json({
                success: true,
                message: "Family Group Created Successfully",
                name: new_family_group.name,
            })

        } catch (error) {
            return errors_list.general(res,error);
        }

        
    }
);
    
router.route('/:family_group_name')

    //Get family group
    .get(checkAuth,

        celebrate({
            params: Joi.object().keys({
                family_group_name: Joi.string().required().min(3).max(30),
            }),
        }),
        
        async function (req, res) {
            console.log(req.userData);

            try{
                const family_group = await FamilyGroupSQL.findByPk(req.params.family_group_name,
                    {
                        attributes: { exclude: ['createdAt', 'updatedAt'] },
                        include: [
                            { model: EPAUSQL, as: 'Manager', attributes: ['id', 'first_name', 'last_name'] },
                        ]
                    });
    
                if (!family_group) {errors_list.family_group_with_name_not_found(res, req.params.family_group_name);}
    
                if (req.userData.user_type === 'Systems') {
                    //centivizer admin have permission
                } else if (req.userData.user_type === 'EPAU') {
                    const epaus = await family_group.getEPAUs();

                    //check that the EPAU is in this group
                    let verified = false;
                    epaus.forEach((r) => {
                        if (r.id == req.userData.userID) {
                            verified = true;
                        }
                    });
                    if (!verified) {return errors_list.not_in_family_group(res);}
                    
                } else if (req.userData.user_type === 'ENPAU') {
                    const enpaus = await family_group.getENPAUs();

                    //check that the ENPAU is in this group
                    let verified = false;
                    enpaus.forEach((r) => {
                        if (r.id == req.userData.userID) {
                            verified = true;
                        }
                    });
                    if (!verified) {return errors_list.not_in_family_group(res);}
                    
                } else {
                    return errors_list.unauthorized(res);
                }

                return res.status(200).json({
                    success: true,
                    familyGroup: family_group
                });
            
            } catch (error) {
                return errors_list.general(res, error);
            }
        }    
    )

    //update family group description, name cannot be edited
    .put(checkAuth,
        
        celebrate({
            params: Joi.object().keys({
                family_group_name: Joi.string().min(3).max(30).required(),
            }),
            body: RequestValidation.family_groups_PUT_name_schema,
        }), 
    
        async function (req, res) {
            try{
                const family_group = await FamilyGroupSQL.findByPk(req.params.family_group_name)
                if (!family_group) {return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);}

                if (req.userData.user_type === 'Systems') {     //Centivizer admin have permission to edit
                    
                } else if (req.userData.user_type === 'EPAU') { //check that they are the manager
                    if(family_group.managerId != req.userData.userID) return errors_list.unauthorized(res);
                        
                } else {    //unauthorized
                    return errors_list.unauthorized(res);
                }

                await family_group.update(req.body);
                return res.status(200).json({
                    success: true,
                    message: req.params.family_group_name + " was updated",
                });
                
            } catch (error) {
                return errors_list.general(res, error);
            }
        }
    )

    //not used
    .delete(async function (req, res) {
        const group = await GroupSQL.findByPk(req.params.groupID)
        if (!group) {
            return res.status(404).json({
                success: false,
                error: 'Unable to fetch group ID: ' + req.params.groupID
            });
        }

        //Remove group from affiliation's list of groups
        const affiliation = await group.getAffiliation()
        if (!affiliation) {
            return res.status(404).json({
                success: false,
                error: "group not apart of an affiliation"
            });
        }
        if (req.userData.user_type === 'Systems') {
            try {
            } catch (error) {
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else if (req.userData.user_type === 'Admins') {
            // Remove group
            try {
                // Verify if group belonds to admin's affiliation
                const admin = await AdminSQL.findByPk(req.userData.userID);
                if (!admin) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find your account"
                    });
                }
                if (admin.affiliationId != affiliation.id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }

            } catch (error) {
                console.log(error);
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        }  else if (req.userData.user_type === 'Staffs') {
            // Remove group
            try {
                // Verify if group belonds to admin's affiliation
                const staff = await StaffSQL.findByPk(req.userData.userID);
                if (!staff) {
                    return res.status(404).json({
                        success: false,
                        error: "Could not find your account"
                    });
                }
                if (staff.affiliationId != affiliation.id) {
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized'
                    });
                }
                if(!affiliation.permission_staff_delete_group){
                    return res.status(401).json({
                        success: false,
                        error: 'Unauthorized to Delete'
                    });
                }
            } catch (error) {
                console.log(error);
                return res.status(500).json({
                    success: false,
                    error: error.message
                });
            }
        } else {
            return res.status(401).json({
                success: false,
                error: 'Unauthorized'
            });
        }
        try {
            await group.destroy()
            // Update group's group lists
            return res.status(200).json({
                success: true,
                message: group.id + " was deleted and Affiliation's group list updated successfuly"
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    });

async function checkNotExists(ids, SQL){
    let result = await SQL.findAndCountAll({
        where: {
            id: ids,
        }
    });
    if(result.count !== ids.length){return true;}
    return false;
}

async function checkAlreadyInvitedByManager(family_group_name, ids){
    let result = await FamilyGroupRequestSQL.findAll({
        where: {
            [Op.and]: [
                {familyGroupName: family_group_name},
                {outsiderId: ids},
                {fromManager: true},
                {fromOutsider: false},
                {status: 'pending'},
            ]
        }
    });
    return result.length > 0;
}

async function checkAlreadyRequestedToJoin(family_group_name, requesterID){
    let result = await FamilyGroupRequestSQL.findAll({
        where: {
            [Op.and]: [
                {familyGroupName: family_group_name},
                {outsiderId: requesterID},
                {fromManager: false},
                {fromOutsider: true},
                {status: 'pending'},
            ]
        }
    });
    return result.length > 0;
}

//check that no id in the first array is contained by an item in the second array
function noneContained(ids, container){
    let found = false;
    ids.forEach( (id) => {
        container.forEach( (item) => {
            if(id === item.id){
                found = true;
            }
        })
    });
    return !found;
}

//FAMILY GROUP MUST HAVE EP, RESIDENT, EPAU, ENPAU ALL EAGER LOADED
async function errorAlreadyInGroup(outsiderType, outsiderId, family_group){
    //check the outsider exists and add them to family group
    if(outsiderType === 'EP'){
        if(!noneContained( [outsiderId], family_group.EPs)){
            return errors_list.already_joined(res, 'EP');
        }

    } else if(outsiderType === 'Resident'){
        if(!noneContained( [outsiderId], family_group.residents)){
            return errors_list.already_joined(res, 'resident');
        }

    } else if(outsiderType === 'EPAU'){
        if(!noneContained( [outsiderId], family_group.EPAUs)){
            return errors_list.already_joined(res, 'EPAU');
        }

    } else if(outsiderType === 'ENPAU'){
        if(!noneContained( [outsiderID], family_group.ENPAUs)){
            return errors_list.already_joined(res, 'ENPAU');
        }

    } else {
        return errors_list.unknown_outsider_type(res);
    }
}

router.post('/:family_group_name/request-from-manager', //checkAuth,
    
    celebrate({
        params: Joi.object().keys({
            family_group_name: Joi.string().required().min(3).max(30),
        }),
        body: RequestValidation.family_groups_manager_request_schema,
    }), 

    async function (req, res){
        try{
            //check if there are duplicate ids listed
            if(hasDuplicates(req.body.EP_ids) || hasDuplicates(req.body.resident_ids) || hasDuplicates(req.body.EPAU_ids)|| hasDuplicates(req.body.ENPAU_ids)){
                return errors_list.duplicate_ids(res);
            }

            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                req.params.family_group_name,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            ); 
            if(!family_group){
                return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);
            }

            if(req.userData.userID != family_group.managerId){  // check identity
                return errors_list.unauthorized(res);
            }

            //create the request
            let new_requests = [];
            let result, not_found, already_invited;
            
            //send requests to EPAUs overlooking the listed EPs
            not_found = await checkNotExists(req.body.EP_ids, EPSQL);
            if(not_found){return errors_list.one_or_more_not_found(res, 'EP');}
            
            //check that no EP has been already invited to join the group
            already_invited = await checkAlreadyInvitedByManager(req.params.family_group_name, req.body.EP_ids);
            if(already_invited){return errors_list.already_invited(res, 'EP');}

            //check that no EP is already in the group
            if(!noneContained(req.body.EP_ids, family_group.EPs)){
                return errors_list.already_joined(res, 'EP');
            }

            //create the new requests to be stored in database
            req.body.EP_ids.forEach( (id) => {
                new_requests.push({
                    outsiderType: 'EP',
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.params.family_group_name,
                });
            });
            
            //send requests to EPAUs overlooking the listed residents

            //make sure that all listed residents exist
            not_found = await checkNotExists(req.body.resident_ids, ResidentSQL);
            if(not_found){return errors_list.one_or_more_not_found(res, 'resident');}
            
            //check that no resident has been already invited to join the group
            already_invited = await checkAlreadyInvitedByManager(req.params.family_group_name, req.body.resident_ids);
            if(already_invited){return errors_list.already_invited(res, 'resident');}

            //check that no resident is already in the group
            if(!noneContained(req.body.resident_ids, family_group.residents)){
                return errors_list.already_joined(res, 'resident');
            }

            //create the requests to be stored later
            req.body.resident_ids.forEach( (id) => {
                new_requests.push({
                    outsiderType: 'Resident',
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.params.family_group_name,
                });
            });
            
            //send requests to listed EPAUs

            //check that all the listed EPAUs exist in database
            not_found = await checkNotExists(req.body.EPAU_ids, EPAUSQL);
            if(not_found){return errors_list.one_or_more_not_found(res, 'EPAU');}
            
            //check that no EPAU has been already invited to join the group
            already_invited = await checkAlreadyInvitedByManager(req.params.family_group_name, req.body.EPAU_ids);
            if(already_invited){return errors_list.already_invited(res, 'EPAU');}

            //check that no EPAU is already in the group
            if(!noneContained(req.body.EPAU_ids, family_group.EPAUs)){
                return errors_list.already_joined(res, 'EPAU');
            }

            //create requests to be stored in database
            req.body.EPAU_ids.forEach( (id) => {
                new_requests.push({
                    outsiderType: 'EPAU',
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.params.family_group_name,
                });
            }); 
            
            //send requests to listed ENPAUs

            //check that all listed ENPAUs exist in database
            not_found = await checkNotExists(req.body.ENPAU_ids, ENPAUSQL);
            if(not_found){return errors_list.one_or_more_not_found(res, 'ENPAU');}
            
            //check that no ENPAU has been already invited to join the group
            already_invited = await checkAlreadyInvitedByManager(req.params.family_group_name, req.body.ENPAU_ids);
            if(already_invited){return errors_list.already_invited(res, 'ENPAU');}

            //check that no ENPAU is already in the family group
            if(!noneContained(req.body.ENPAU_ids, family_group.ENPAUs)){
                return errors_list.already_joined(res, 'ENPAU');
            }

            //create requests to be stored in database
            req.body.ENPAU_ids.forEach( (id) => {
                new_requests.push({
                    outsiderType: 'ENPAU',
                    outsiderId: id,
                    fromManager: true,
                    fromOutsider: false,
                    status: 'pending',
                    familyGroupName: req.params.family_group_name,
                });
            });
            
            // Success! everyone was found
            FamilyGroupRequestSQL.bulkCreate(new_requests);

            return res.status(200).json({
                success: true,
                message: "The listed members were invited to join the family group",
            });

        } catch (error) {
            return errors_list.general(res, error);
        }
    }
)

//will also check if the entity instance exists in database
async function errorInHandlingPermission(outsiderType, outsiderId, userID, res){
    if(outsiderType === 'EP'){
        //fetch the EP
        const ep = await EPSQL.findByPk(outsiderId);
        if(!ep) { return errors_list.EP_not_found(res, outsiderId); }

        //check the accepter is their controller
        if(ep.EPControllerId !== userID){  console.log('You are not controller');
            return errors_list.unauthorized(res);
        }

        //return no error

    } else if(outsiderType === 'Resident'){
        //fetch the resident
        const resident = await ResidentSQL.findByPk(outsiderId);
        if(!resident) { return errors_list.resident_not_found(res, outsiderId); }

        //check the accepter is their controller
        if(resident.ResidentControllerId !== userID){  console.log('You are not controller');
            return errors_list.unauthorized(res);
        }

    } else if(outsiderType === 'EPAU'){
        //fetch the EPAU
        const epau = await EPAUSQL.findByPk(outsiderId);
        if(!epau) { return errors_list.EPAU_not_found(res, outsiderId); }

        //check the accepter is the person themself
        if(outsiderId !== userID){  console.log('You are not the person');
            return errors_list.unauthorized(res);
        }

    } else if(outsiderType === 'ENPAU'){
        //fetch the ENPAU
        const enpau = await ENPAUSQL.findByPk(outsiderId);
        if(!enpau) { return errors_list.ENPAU_not_found(res, outsiderId); }

        //check the accepter is the person themself
        if(outsiderId !== userID){  console.log('You are not the person');
            return errors_list.unauthorized(res);
        }

    } else {
        return errors_list.unknown_outsider_type(res);
    }
}

router.put('/:requestId/accept-request-from-manager', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function(req, res){

        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                req.params.family_group_name,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            ); 
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from the manager
            if( !(request.fromManager) ){ return errors_list.request_not_from_manager(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //permission checking
            let error = await errorInHandlingPermission(request.outsiderType, request.outsiderId, req.userData.userID, res);
            if(error){ return error; }

            //check if the person is already in the group somehow
            error = await errorAlreadyInGroup(request.outsiderType, request.outsiderId, family_group);
            if(error){ return error; }
            
            //add person to family group
            if(request.outsiderType === 'EP'){
                await FamilyGroupJunctionSQLs.FamilyGroupEP.create({
                    familyGroupName: request.familyGroupName,
                    EPId: request.outsiderId,
                })

            } else if(request.outsiderType === 'Resident'){
                await FamilyGroupJunctionSQLs.FamilyGroupResident.create({
                    familyGroupName: request.familyGroupName,
                    residentId: request.outsiderId,
                });

            } else if(request.outsiderType === 'EPAU'){
                await FamilyGroupJunctionSQLs.FamilyGroupEPAU.create({
                    familyGroupName: request.familyGroupName,
                    EPAUId: request.outsiderId,
                });

            } else if(request.outsiderType === 'ENPAU'){
                await FamilyGroupJunctionSQLs.FamilyGroupENPAU.create({
                    familyGroupName: request.familyGroupName,
                    ENPAUId: request.outsiderId,
                });

            } else {
                return errors_list.unknown_outsider_type(res);
            }

            //change request status and return success
            await request.update({
                status: 'accepted',
            });

            return res.status(200).json({
                success: true,
                message: "The person is now a part of the family group",
            });
    
        } catch (error){
            return errors_list.general(res, error);
        }
    }
);

router.put('/:requestId/reject-request-from-manager', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function(req, res){
        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                req.params.family_group_name,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            );
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from the manager
            if( !(request.fromManager) ){ return errors_list.request_not_from_manager(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //permission checking
            let error = await errorInHandlingPermission(request.outsiderType, request.outsiderId, req.userData.userID, res);
            if(error){ return error; }
            
            //check if the person is already in the group somehow
            error = await errorAlreadyInGroup(request.outsiderType, request.outsiderId, family_group);
            if(error){ return error; }

            //change request status and return success
            await request.update({
                status: 'rejected',
            });

            return res.status(200).json({
                success: true,
                message: "The request has been declined",
            });
    
        } catch (error){
            return errors_list.general(res, error);
        }
    }
);

router.post('/:family_group_name/request-from-outsider', checkAuth,

    celebrate({
        params: Joi.object().keys({
            family_group_name: Joi.string().required().min(3).max(30),
        }),
        body: RequestValidation.family_groups_outsider_request_schema,
    }),

    async function (req, res){
        try{
            //fetch family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                req.params.family_group_name,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            ); 
            if(!family_group){
                return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);
            }

            //find person
            let outsider;
            if(req.body.outsider_type === 'EP'){
                outsider = await EPSQL.findByPk(req.body.outsider_id);
                if(!outsider){ return errors_list.EP_not_found(res, req.body.outsider_id); }

                //check that the requester is their primary EPAU
                if(req.userData.userID !== outsider.EPControllerId){   console.log('you are not controller\n' + req.userData.userID + '\n' + outsider.EPControllerId);
                    return errors_list.unauthorized(res);
                }

                //also check if they are already in the group
                if(!noneContained( [req.body.outsider_id], family_group.EPs)){
                    return errors_list.already_joined(res, 'EP');
                }
                
            } else if(req.body.outsider_type === 'Resident'){
                outsider = await ResidentSQL.findByPk(req.userData.userID);
                if(!outsider){ return errors_list.resident_not_found(res, req.userData.userID); }

                if(req.userData.userID !== outsider.ResidentControllerId){   console.log('you are not controller');
                    return errors_list.unauthorized(res);
                }

                if(!noneContained( [req.userData.userID], family_group.residents)){
                    return errors_list.already_joined(res, 'resident');
                }
                
            } else if(req.body.outsider_type === 'EPAU'){
                outsider = await EPAUSQL.findByPk(req.userData.userID);
                if(!outsider){
                    return errors_list.EPAU_not_found(res, req.userData.userID);
                }

                //check that the requester is the person themself
                if(req.userData.userID !== req.body.outsider_id){   console.log('you are not them');
                    return errors_list.unauthorized(res);
                }

                if(!noneContained( [req.userData.userID], family_group.EPAUs)){
                    return errors_list.already_joined(res, 'EPAU');
                }
                
            } else if(req.body.outsider_type === 'ENPAU'){
                outsider = await ENPAUSQL.findByPk(req.userData.userID);
                if(!outsider){
                    return errors_list.ENPAU_not_found(res, req.userData.userID);
                }

                //check that the requester is the person themself
                if(req.userData.userID !== req.body.outsider_id){   console.log('you are not them');
                    return errors_list.unauthorized(res);
                }
                
                if(!noneContained( [req.userData.userID], family_group.ENPAUs)){
                    return errors_list.already_joined(res, 'ENPAU');
                }
                
            } else {
                return errors_list.unauthorized(res);
            }
        
            let already_joined = await checkAlreadyRequestedToJoin(req.params.family_group_name, req.body.outsider_id);
            if(already_joined){ return errors_list.already_requested_to_join(res); }

            //create and store the new request
            let new_request = await FamilyGroupRequestSQL.create({
                outsiderType: req.body.outsider_type,
                outsiderId: req.body.outsider_id,
                fromManager: false,
                fromOutsider: true,
                status: 'pending',
                familyGroupName: req.params.family_group_name,
            });

            return res.status(200).json({
                success: true,
                message: "The request has been sent to the family group",
                request_id: new_request.id,
            });

        } catch(error){
            return errors_list.general(res, error);
        }
    }
);

//only family group manager can accept these requests
router.put('/:requestId/accept-request-from-outsider', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function (req, res){
        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                req.params.family_group_name,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            );
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from an outsider
            if( !(request.fromOutsider) ){ return errors_list.request_not_from_outsider(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //check that the user is the family group manager
            if(req.userData.userID !== family_group.managerId){ console.log('you are not the manager');
                return errors_list.unauthorized(res);
            }

            //check if person is already in the group somehow
            let error = await errorAlreadyInGroup(request.outsiderType, request.outsiderId, family_group);

            //check the outsider exists and add them to family group
            if(request.outsiderType === 'EP'){
                const ep = await EPSQL.findByPk(request.outsiderId);
                if(!ep){ return errors_list.EP_not_found(res, request.EPId); }

                await family_group.addEP(ep);

            } else if(request.outsiderType === 'Resident'){
                const resident = await ResidentSQL.findByPk(request.outsiderId);
                if(!resident){ return errors_list.resident_not_found(res, request.outsiderId); }

                await family_group.addResident(resident);

            } else if(request.outsiderType === 'EPAU'){
                const epau = await EPAUSQL.findByPk(request.outsiderId);
                if(!epau){ return errors_list.EPAU_not_found(res, request.outsiderId); }

                await family_group.addEPAU(epau);

            } else if(request.outsiderType === 'ENPAU'){
                const enpau = await ENPAUSQL.findByPk(request.outsiderId);
                if(!enpau){ return errors_list.ENPAU_not_found(res, request.outsiderId); }

                await family_group.addENPAU(enpau);

            } else {
                return errors_list.unknown_outsider_type(res);
            }

            return res.status(200).json({
                success: true,
                message: "The requester is now a part of the family group",
            });

        } catch (error){
            return errors_list.general(res, error);
        }
    }
);

//only family group manager can reject these requests
router.put('/:requestId/reject-request-from-outsider', checkAuth,

    celebrate({
        params: Joi.object().keys({
            requestId: Joi.string().guid(),
        }),
    }),

    async function (req, res){
        try{
            //fetch the request 
            const request = await FamilyGroupRequestSQL.findByPk(req.params.requestId);
            if(!request){ return errors_list.request_not_found(res, req.params.requestId); }

            //fetch the family group
            const family_group = await FamilyGroupSQL.findByPk(     //fetch family group
                request.familyGroupName,
                {
                    include: [
                        {model: EPSQL},
                        {model: EPAUSQL},
                        {model: ENPAUSQL},
                        {model: ResidentSQL},
                    ]
                }
            );
            if(!family_group){ return errors_list.family_group_with_name_not_found(res, request.familyGroupName); }

            //check that it is a request from an outsider
            if( !(request.fromOutsider) ){ return errors_list.request_not_from_outsider(res); }

            //check that it is an open request
            if(request.status !== 'pending'){ return errors_list.request_not_open(res);}

            //check that the user is the family group manager
            if(req.userData.userID !== family_group.managerId){ console.log('you are not the manager');
                return errors_list.unauthorized(res);
            }

            //check that the outsider is not already in the family group
            let error = await errorAlreadyInGroup(request.outsiderType, request.outsiderId, family_group);
            if(error){ return error; }

            //reject the request
            await request.update({
                status: 'rejected',
            });

            return res.status(200).json({
                success: true,
                message: "The request has been declined",
            });

        } catch (error){
            return errors_list.general(res, error);
        }
    }
);

router.delete('/:family_group_name/remove-members', checkAuth,

    celebrate({
        params: Joi.object().keys({
            family_group_name: Joi.string().required().min(3).max(30),
        }),
        body: RequestValidation.family_groups_DELETE_remove_members_schema,
    }), 

    async function(req, res) {
        try{

            //check if there are duplicate ids listed
            if(hasDuplicates(req.body.EP_ids) || hasDuplicates(req.body.resident_ids) || hasDuplicates(req.body.EPAU_ids)|| hasDuplicates(req.body.ENPAU_ids)){
                return errors_list.duplicate_ids(res);
            }

            const family_group = await FamilyGroupSQL.findByPk(req.params.family_group_name);   // fetch family group
            if (!family_group) {return errors_list.family_group_with_name_not_found(res, req.params.family_group_name);}

            if (req.userData.user_type === 'Systems') {     //Centivizer admin have permission to remove people
                
            } else if (req.userData.user_type === 'EPAU') { //check that they are the manager
                if(family_group.managerId != req.userData.userID) return errors_list.unauthorized(res);
                    
            } else {    //unauthorized
                return errors_list.unauthorized(res);
            }

            //go through each id in the delete list, check if the id indeed belongs to this group
            let unknown_id, verified, missed, missedId;
            
            //EP_ids list
            let family_group_eps = await family_group.getEPs();
            missed = false;
            req.body.EP_ids.forEach( (id) => {
                verified = false;
                family_group_eps.forEach( (item) => {
                    if(id === item.id){
                        verified = true;
                    }
                })
                if(!verified){
                    missed = true;
                    missedId = id;
                    return;
                }
            });
            if(missed){return errors_list.EP_not_in_family_group(res, missedId);}

            //EPAU_ids list
            //also need to check that the manager is not deleting themself
            let family_group_epaus = await family_group.getEPAUs();
            missed = false;
            let containsSelf = false;
            req.body.EPAU_ids.forEach( (id) => {
                verified = false;
                family_group_epaus.forEach( (item) => {
                    if(id === item.id){
                        verified = true;
                    }
                    if(id == family_group.managerId){   //cannot delete yourself
                        containsSelf = true;
                    }
                });
                if(!verified){
                    missed = true;
                    missedId = id;
                    return;
                }
                if(containsSelf){
                    return;
                }
            });
            if(missed){return errors_list.EPAU_not_in_family_group(res, missedId);}
            if(containsSelf){return errors_list.cannot_remove_self(res);}

            //ENPAU_ids list
            let family_group_enpaus = await family_group.getENPAUs();
            missed = false;
            req.body.ENPAU_ids.forEach( (id) => {
                verified = false;
                family_group_enpaus.forEach( (item) => {
                    if(id === item.id){
                        verified = true;
                    }
                })
                if(!verified){
                    missed = true;
                    missedId = id;
                    return;
                }
            });
            if(missed){return errors_list.ENPAU_not_in_family_group(res, missedId);}

            //resident_ids list
            let family_group_residents = await family_group.getResidents();
            missed = false;
            req.body.resident_ids.forEach( (id) => {
                verified = false;
                family_group_residents.forEach( (item) => {
                    if(id === item.id){
                        verified = true;
                    }
                })
                if(!verified){
                    missed = true;
                    missedId = id;
                    return;
                }
            });
            if(missed){return errors_list.resident_not_in_family_group(res, id);}

            //all verified, can remove above members

            //remove EPs
            await FamilyGroupJunctionSQLs.FamilyGroupEP.destroy({
                where: {
                    [Op.and]: [
                        {familyGroupName: req.params.family_group_name},
                        {EPId: req.body.EP_ids},
                    ]
                }
            });
            
            // //remove EPAUs
            await FamilyGroupJunctionSQLs.FamilyGroupEPAU.destroy({
                where: {
                    [Op.and]: [
                        {familyGroupName: req.params.family_group_name},
                        {EPAUId: req.body.EPAU_ids},
                    ]
                }
            })

            await FamilyGroupJunctionSQLs.FamilyGroupENPAU.destroy({
                where: {
                    [Op.and]: [
                        {familyGroupName: req.params.family_group_name},
                        {ENPAUId: req.body.ENPAU_ids},
                    ]
                }
            });

            await FamilyGroupJunctionSQLs.FamilyGroupResident.destroy({
                where: {
                    [Op.and]: [
                        {familyGroupName: req.params.family_group_name},
                        {residentId: req.body.resident_ids},
                    ]
                }
            });

            // //remove residents
            // req.body.resident_ids.forEach( (id) => {
            //     resident_to_remove = await ResidentSQL.findByPk(id);
            //     if(!resident_to_remove) return errors_list.resident_not_found(res, id);
            //     family_group.removeResident(resident_to_remove);
            // });

            return res.status(200).json({
                success: true,
                message: "The listed members were removed from " + req.params.family_group_name,
            });
            
        } catch (error) {
            console.log(error);
            return errors_list.general(res, error);
        }
    }
)

// router.put('/:groupID/residents/:residentID', celebrate({ params: RequestValidation.groups_PUT_DELETE_ResidentID_Schema }), async function (req, res) {
//     if (req.userData.user_type === 'Admins') {
//         try {
//             const admin = await AdminSQL.findByPk(req.userData.userID)
//             if (!admin) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch your account ID: ' + req.userData.userID
//                 });
//             }
//             const group = await GroupSQL.findByPk(req.params.groupID)
//             if (!group) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch group ID: ' + req.params.groupID
//                 });
//             }
//             const resident = await ResidentSQL.findByPk(req.params.residentID)
//             if (!resident) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch res ID: ' + req.params.residentID
//                 });
//             }
//             if (admin.affiliationId != resident.affiliationId || admin.affiliationId != group.affiliationId) {
//                 return res.status(401).json({
//                     success: false,
//                     error: 'Unauthorized'
//                 });
//             }
//             const group_residents = await group.getResidents()
//             let alreadyWithin = false
//             group_residents.forEach((r) => {
//                 if (r.id == req.params.residentID) {
//                     alreadyWithin = true
//                 }
//             })
//             if (alreadyWithin) {
//                 return res.status(400).json({
//                     success: false,
//                     message: 'This resident is already apart of this group'
//                 });
//             }
//             // Update the resident and the group
//             await resident.addGroups(group)

//             return res.status(200).json({
//                 success: true,
//                 message: "Successfully updated group and resident"
//             });
//         } catch (error) {
//             return res.status(500).json({
//                 success: false,
//                 error: error.message
//             });
//         }
//     } else if (req.userData.user_type === 'Staffs') {
//         try {
//             const staff = await StaffSQL.findByPk(req.userData.userID)
//             if (!staff) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch your account ID: ' + req.userData.userID
//                 });
//             }
//             const group = await GroupSQL.findByPk(req.params.groupID)
//             if (!group) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch group ID: ' + req.params.groupID
//                 });
//             }
//             const resident = await ResidentSQL.findByPk(req.params.residentID)
//             if (!resident) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch res ID: ' + req.params.residentID
//                 });
//             }
//             if (staff.affiliationId != resident.affiliationId || staff.affiliationId != group.affiliationId) {
//                 return res.status(401).json({
//                     success: false,
//                     error: 'Unauthorized'
//                 });
//             }
//             const affiliation = await resident.getAffiliation()
//             if(!affiliation.permission_staff_edit_group){
//                 return res.status(401).json({
//                     success: false,
//                     error: 'Unauthorized to edit'
//                 }); 
//             }
//             const group_residents = await group.getResidents()
//             let alreadyWithin = false
//             group_residents.forEach((r) => {
//                 if (r.id == req.params.residentID) {
//                     alreadyWithin = true
//                 }
//             })
//             if (alreadyWithin) {
//                 return res.status(400).json({
//                     success: false,
//                     message: 'This resident is already apart of this group'
//                 });
//             }
//             // Update the resident and the group
//             await resident.addGroups(group)

//             // Update session's group ids
//             // await PeddlerDB.update(
//             //     { user_id: resident._id },
//             //     { $push: { group_ids: group._id } },
//             //     { multi: true }
//             // )
//             // await ExperientialDB.update(
//             //     { user_id: resident._id },
//             //     { $push: { group_ids: group._id } },
//             //     { multi: true }
//             // )
//             // await CognitiveDB.update(
//             //     { user_id: resident._id },
//             //     { $push: { group_ids: group._id } },
//             //     { multi: true }
//             // )
//             return res.status(200).json({
//                 success: true,
//                 message: "Successfully updated group and resident"
//             });
//         } catch (error) {
//             return res.status(500).json({
//                 success: false,
//                 error: error.message
//             });
//         }
//     }  else {
//         return res.status(401).json({
//             success: false,
//             error: 'Unauthorized'
//         });
//     }
// })

// router.put('/:groupID/staffs/:staffID', celebrate({ params: RequestValidation.groups_PUT_DELETE_StaffID_Schema }), async function (req, res) {
//     if (req.userData.user_type === 'Admins') {
//         try {
//             const admin = await AdminSQL.findByPk(req.userData.userID)
//             if (!admin) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch your account ID: ' + req.userData.userID
//                 });
//             }
//             const group = await GroupSQL.findByPk(req.params.groupID)
//             if (!group) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch group ID: ' + req.params.groupID
//                 });
//             }
//             const staff = await StaffSQL.findByPk(req.params.staffID)
//             if (!staff) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch staff ID: ' + req.params.staffID
//                 });
//             }
//             if (admin.affiliationId != staff.affiliationId || admin.affiliationId != group.affiliationId) {
//                 return res.status(401).json({
//                     success: false,
//                     error: 'Unauthorized'
//                 });
//             }
            
//             const group_staffs = await group.getStaffs()
//             let alreadyWithin = false
//             group_staffs.forEach((r) => {
//                 if (r.id == req.params.staffID) {
//                     alreadyWithin = true
//                 }
//             })
//             if (alreadyWithin) {
//                 return res.status(400).json({
//                     success: false,
//                     message: 'This staff is already apart of this group'
//                 });
//             }
//             // Update the staff and the group
//             await staff.addGroups(group)
//             return res.status(200).json({
//                 success: true,
//                 message: "Successfully updated group and resident"
//             });
//         } catch (error) {
//             return res.status(500).json({
//                 success: false,
//                 error: error.message
//             });
//         }
//     } else if (req.userData.user_type === 'Staffs') {
//         try {
//             const you = await StaffSQL.findByPk(req.userData.userID)
//             if (!you) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch your account ID: ' + req.userData.userID
//                 });
//             }
//             const group = await GroupSQL.findByPk(req.params.groupID)
//             if (!group) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch group ID: ' + req.params.groupID
//                 });
//             }
//             const staff = await StaffSQL.findByPk(req.params.staffID)
//             if (!staff) {
//                 return res.status(404).json({
//                     success: false,
//                     error: 'Unable to fetch staff ID: ' + req.params.staffID
//                 });
//             }
//             if (you.affiliationId != staff.affiliationId || you.affiliationId != group.affiliationId) {
//                 return res.status(401).json({
//                     success: false,
//                     error: 'Unauthorized'
//                 });
//             }
//             const affiliation = await you.getAffiliation()
//             if(!affiliation.permission_staff_edit_group){
//                 return res.status(401).json({
//                     success: false,
//                     error: 'Unauthorized to edit'
//                 }); 
//             }
//             const group_staffs = await group.getStaffs()
//             let alreadyWithin = false
//             group_staffs.forEach((r) => {
//                 if (r.id == req.params.staffID) {
//                     alreadyWithin = true
//                 }
//             })
//             if (alreadyWithin) {
//                 return res.status(400).json({
//                     success: false,
//                     message: 'This staff is already apart of this group'
//                 });
//             }
//             // Update the staff and the group
//             await staff.addGroups(group)
//             return res.status(200).json({
//                 success: true,
//                 message: "Successfully updated group and resident"
//             });
//         } catch (error) {
//             return res.status(500).json({
//                 success: false,
//                 error: error.message
//             });
//         }
//     } else {
//         return res.status(401).json({
//             success: false,
//             error: 'Unauthorized'
//         });
//     }
// })

module.exports = router;