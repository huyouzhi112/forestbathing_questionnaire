// require('dotenv').config()

// if (process.env.NODE_ENV !== 'production') {

//   const result = dotenv.config()

//   if (result.error) {
//     throw result.error
//   }

//   console.log(result.parsed)
// }

if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}


const app = require("./back-end/app");
const debug = require("debug");
const http = require("http");
let https = require('https');
let path = require('path');
const fs = require('fs')
const normalizePort = val => {
  var port = parseInt(val, 10);

  if (isNaN(port)) {
    // named pipe
    return val;
  }

  if (port >= 0) {
    // port number
    return port;
  }

  return false;
};

const onError = error => {
  if (error.syscall !== "listen") {
    throw error;
  }
  const bind = typeof addr === "string" ? "pipe " + addr : "port " + port;
  switch (error.code) {
    case "EACCES":
      console.error(bind + " requires elevated privileges");
      process.exit(1);
      break;
    case "EADDRINUSE":
      console.error(bind + " is already in use");
      process.exit(1);
      break;
    default:
      throw error;
  }
};

const onListening = () => {
  const addr = server.address();
  const bind = typeof addr === "string" ? "pipe " + addr : "port " + port;
  debug("Listening on " + bind);
  console.log("Listening on " + bind)
};

const port = normalizePort(process.env.PORT || "8000");
app.set("port", port);
//comodo certificate
// let options = {
//   key: fs.readFileSync('STAR_braintagger.com.key.pem')
// , ca: [ fs.readFileSync('STAR_braintagger_com.ca-bundle.pem')]
// , cert: fs.readFileSync('STAR_braintagger_com.crt.pem')
// , requestCert: false
// , rejectUnauthorized: false
// ,passphrase: 'chignell'
// }
const server = http.createServer(app);


const io = require('socket.io')(server, {
  // path: '/test',
  serveClient: false,
  pingInterval: 1000,
  pingTimeout: 2500,
  cookie: false
});
const jwt = require('jsonwebtoken')
//Dummy token for testing logins:
/*process.env.JWT_KEY = {
  "kty": "RSA",
  "e": "AQAB",
  "n": "uIEYzU69yDWnMyFQhYvJ8nhcpojCznXj6dg7JciaCOlMF9Caelpo_XV9PyRLYwUy3ffS4nCpMYGsBG02ZFWVf3-KrD___aTrWDpNbrHnxkxfYDtmUkL40dzQnRT7KJREgpK_Hfp5u3iDKMyXZiO-WAggTJHX5Z91rGxOwj_j6vIkIJOSnHYU3Pgc-CxYkM0lB2INYLTgEmMzJynx2NFdIZXxCdlY9_m67dn7SuYGWp52Td709Ueh5GQTuJxZbQxbX0GXInz5LTGgYEQdKK6rOLjJSU8v-mQ_Q0yE333aygwTW2VEjC9BQ6b3sTpyRKpMZrfvF2b7dkTf-F8PTa-7Nw"
};*/

io.on('check',()=>{
  console.log(socket_clients)
})
io.on("connection", (client) => {
  console.log("new connection",client.id)
  client.on("disconnect", () => {
    console.log("closed connection",client.id)
    if(socket_clients[client.id]&& socket_clients[client.id].friends){
      socket_clients[client.id].friends.forEach((f)=>{
        console.log(f,'emiting')
        io.to(f).emit('friend_logoff',{
          userId:socket_clients[client.id].id, 
          user_type:socket_clients[client.id].user_type,
          first_name:socket_clients[client.id].first_name,
          last_name:socket_clients[client.id].last_name
        })
      })
    }
    delete socket_clients[client.id]
    console.log(socket_clients) 
  })

  //   client.on("an event", payload => doSomething())
  //   client.emit("some event", somePayload)
})
let socket_clients = {

}
require('socketio-auth')(io, {
  authenticate: async function (socket, data, callback) {
    //get credentials sent by the client
    try {
      // Authorize
      const token = data.token.split(" ")[1];
      const decodedToken = jwt.verify(token, process.env.JWT_KEY);
      userData = { userID: decodedToken.userId, user_type: decodedToken.user_type };
      // Send notifications to all their friends that they logged on
      socket.join(userData.userID)
      socket.client.user = userData
      
      // TODO get friend functionality back (Need to use route to get friends)
      // const friends = await friendHelper.getAllFriends({id:userData.userID,user_type:userData.user_type})
      const friends = [];

      // friend_ids = []
      // friends.forEach((f)=>{
      //   friend_ids.push(f.friend.id)
      // }) 

      socket_clients[socket.id] = {
        id:userData.userID,
        // friends: friend_ids,
        first_name: decodedToken.first_name,
        last_name:decodedToken.last_name,
        user_type:decodedToken.user_type
      }     


      // let promises = []
      // friends.forEach((f)=>{
      //   f=f.friend
      //   promises.push(NotificationSQL.create({
      //     userType: f.user_type,             
      //     userId: f.id,

      //     hasLinkedRequest:  false,    
      //     requestType:  '',          
      //     requestId: '',

      //     senderType: userData.user_type,
      //     senderId: userData.userID,
      //     [`${userData.user_type}_sender`]:userData.userID,
      //     [`${f.user_type}_receiver`]:f.id,

      //     hasBeenRead: false, 

      //     message: `Your friend ${decodedToken.first_name} ${decodedToken.last_name} has logged on!`,              

      //     hasRedirect: false,         
      //     redirect: '',
      //   }))
      // })
      // const newNotifications = await Promise.all(promises)
      // newNotifications.forEach((n)=>{
      //   io.to(n.userId).emit('receive_notification',n)
      //   io.to(n.userId).emit('friend_login',decodedToken)
      // })

      // Determine this user's friends that are online
      let onlineFriends = []
      friends.forEach((f)=>{
        if(socket_clients[f.friend.id]){
          onlineFriends.push(f.friend)
        }
      })
      io.to(userData.userID).emit('friends_online',onlineFriends)
      return callback(null, true)


    } catch (e) {
      console.log(e)
      return callback(e)
    }
  },
  // postAuthenticate: async function(socket,data){
  //   try{
  //     console.log("postt",data)

  //   }catch(e){
  //     console.log(e)
  //   }

  // },

});
server.on("error", onError);
server.on("listening", onListening);
server.listen(port);
