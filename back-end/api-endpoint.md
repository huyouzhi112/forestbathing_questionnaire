## **All requests must include Request Headers:**

| Header 	| Type 			| Description 										| Required |
| :---------: 	| :----: 		| :-----------: 									| :------: |
| Bearer 	|  	Authorization	| Automatically set once logged in, (must include token within Authorization Header)		| No  |


--------------------------
## Session Routes
### `GET` /api/experiential_centivizer/
Get all sessions in database

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {sessions:sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system or researcher|




[Go to Top](#api-endpoints)

### `POST` /api/experiential_centivizer/
Post a session

**Request body:**

| Parameter 	| Type 			| Description 										| Required |
| :---------: 	| :----: 		| :-----------: 									| :------: |
| user_id 	| String 		| Automatically set once logged in, (must include token within Authorization Header)		| No  |
| dateTime 		| Date 		| Time that the game was played| No       |
| settings | Object 		| Determine by Driving Simulator Team| No  |
| speedEngine 	| Object 		| Determine by Driving Simulator Team| No 	   |
| off_road 	| Object Array 		| Determine by Driving Simulator Team| No  |
| time_stamps 	| Object Array 			| Determine by Driving Simulator Team| No       |
| NPCs 			|  Object Array 		| Determine by Driving Simulator Team| No       |
| speed_report 		|  Object Array 		|Determine by Driving Simulator Team	| No       |
| collisions 	|  Object Array 		| Determine by Driving Simulator Team| No 	   |
| input_aggregate 		| Object 	| Determine by Driving Simulator Team| No	   |
| interactions 	| Object 		| Determine by Driving Simulator Team		| No       |
| todo_info 	| Object 		| Determine by Driving Simulator Team				| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {msg:"Successfully posted session to your account"} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not user, resident, unuathorized|




[Go to Top](#api-endpoints)


### `GET` /api/experiential_centivizer/user/:userID
Get all sessions from a user

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {session:sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system, Linked account linked to user, or User of the session|




[Go to Top](#api-endpoints)

### `GET` /api/experiential_centivizer/resident/:residentID
Get all sessions from a resident

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {session:sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system, Linked account linked to resident, staff in charge group that resident is within, admin in charge of affiliation that resident is within, or Resident of the session|




[Go to Top](#api-endpoints)



### `GET` /api/experiential_centivizer/group/:groupID
Get all sessions from residents within a group

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {err,missing,residentIDS,sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system, staff in charge group, admin in charge of affiliation that group is within|




[Go to Top](#api-endpoints)



### `GET` /api/experiential_centivizer/affiliation/:affiliationID
Get all sessions from residents within an affiliation

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {err,missing,residentIDS,sessions} 	|
| 404 		  | Not found 		| Unable to fetch asset|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized  message if not system, admin in charge of affiliation|

### `GET` /api/experiential_centivizer/:sessionID
Get a specific session

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {err,missing,residentIDS,sessions} 	|
| 404 		  | Not found 		| Unable to fetch the asset:|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system, admin in charge of affiliation of resident, staff in charge of group that resident is within, linked account linked with user or resident, resident or user of the session.|


[Go to Top](#api-endpoints)


-------------------------

## Researcher Routes
### `GET` /api/researchers/
Get all researchers

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {researcher:researchers} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system|




[Go to Top](#api-endpoints)

### `GET` /api/researchers/:researcherID
Get specific researcher

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {researcher:researcher} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system or the researcher being queried|




[Go to Top](#api-endpoints)


### `PUT` /api/researchers/:researcherID
Edit some properties of a researcher account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {researcher:researcher} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system or reseracher being queried|




[Go to Top](#api-endpoints)


### `DELETE` /api/researchers/:researcherID
Delete a researcher account


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {msg: message: 'Researcher ID: ' + researcher._id + ' deleted successfully'} 	|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system|




[Go to Top](#api-endpoints)


### `POST` /api/researchers/signup
Create a new researcher account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| Yes  |
| last_name 		| String 		| Last name| Yes       |
| username 		| String 		| Last name| Yes       |
| password 		| String 		| Last name| Yes       |
| (unique) email 		| String 		| Last name| Yes       |
| description 		| String 		| Last name| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {message: 'Research created successfully', id: researcher._id, username: researcher.username} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system|




[Go to Top](#api-endpoints)


### `POST` /api/researchers/login
Login to researcher account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| Yes       |
| password 		| String 		| Last name| Yes       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if password doesnt match username|




[Go to Top](#api-endpoints)


### `GET` /api/researchers/resident_data/peddler
Get CSV for all session data of each game

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| route to send make a get request to static csv files from server (still need to be authenticated), Will update everyday	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system or researcher|




[Go to Top](#api-endpoints)



## Admin Routes
### `GET` /api/admins/
Get all admins

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system|




[Go to Top](#api-endpoints)

### `GET` /api/admins/:adminID
Get specific admin

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system or the admin being queried|




[Go to Top](#api-endpoints)


### `PUT` /api/admins/:adminID
Edit some properties of an admin account

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| No  |
| last_name 		| String 		| Last name| No       |
| middle_name 		| String 		| Middle name| No       |
| Age 		| Number 		| Age | No       |
| Birthday 		| String 		| Birthday | No       |
| Gender 		| Number 		| Birthday | No       |
| Country 		| Number 		| Birthday | No       |
| Photo 		| String Array 		| Photo paths, not done yet | No       |
| Birthday 		| Number 		| Birthday | No       |
| Birthday 		| Number 		| Birthday | No       |


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {admin:admin} 	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system or reseracher being queried|




[Go to Top](#api-endpoints)


### `DELETE` /api/admins/:adminID
Delete a researcher account


**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {msg: message: 'Researcher ID: ' + researcher._id + ' deleted successfully'} 	|
| 404 		  | Not found 		| Unable to delete asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system|




[Go to Top](#api-endpoints)


### `POST` /api/researchers/signup
Create a new researcher account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| first_name 	| String 		| First name		| Yes  |
| last_name 		| String 		| Last name| Yes       |
| username 		| String 		| Last name| Yes       |
| password 		| String 		| Last name| Yes       |
| (unique) email 		| String 		| Last name| Yes       |
| description 		| String 		| Last name| No       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {message: 'Research created successfully', id: researcher._id, username: researcher.username} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system|




[Go to Top](#api-endpoints)


### `POST` /api/researchers/login
Login to researcher account 

**Request body:**

| Parameter 	| Type 			| Description| Required |
| :---------: 	| :----: 		| :-----------:| :------: |
| username 		| String 		| Last name| Yes       |
| password 		| String 		| Last name| Yes       |

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| JSON {token: token,expiresIn: 3600,userId: user._id}} 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if password doesnt match username|




[Go to Top](#api-endpoints)


### `GET` /api/researchers/resident_data/peddler
Get CSV for all session data of each game

**Response return:**
| Status code | Status 			| Response body 	|
| :---------: | :------: 		| :-------------: 	|
| 200 		  | Success 		| route to send make a get request to static csv files from server (still need to be authenticated), Will update everyday	|
| 404 		  | Not found 		| Unable to fetch asset 	|
| 500 		  | Internal error 	| Error Message from server |
| 401 		  | Authorization Error 	| Unuathorized message if not system or researcher|




[Go to Top](#api-endpoints)


