import React, { useState, useContext, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./style.css";
import { TouchableOpacity, StyleSheet, View, TextInput, SafeAreaView, Text, Image } from 'react-native'
// import ChatNavigation from "./ChatNavigation"
import { AiOutlineSearch, AiOutlinePlus } from "react-icons/ai";
import {SocketContext, OnlinesContext} from '../socket.js';
import { getResidents } from "../api-calls/data-api-calls"
export default function ChatMenu({...props}) {
  const [searchText, setSearchText] = useState("")
  let { userId } = useParams()
  let socket = useContext(SocketContext)
  const onlines = useContext(OnlinesContext);

  useEffect(() => {
    console.log(onlines)
  }, [onlines])

  const directToChat = (recipient) => {
    if (recipient.id) {
      const url = `/video-conferencing-call/user/${userId}/chat/${recipient.id}`
      let isOnline = onlines.filter((element) => element.id == recipient.id).length > 0? true : false;
      console.log("user isonline", isOnline);
      props.history.push(
        {
          pathname: url,
          state: {
            recipient: recipient,
          }
        })
    }
  };

  const renderChatList = () => {
    let chatList = props.chatList.map((chatListItem) => {
      if (chatListItem.type === 'resident') {
        return (<TouchableOpacity
          style={styles.resident_container}
          onPress={() => { directToChat(chatListItem) }}
          key={chatListItem.id}
        >
          <Image style={styles.photo} source={{ uri: chatListItem.image }} />
          <Text style={{ fontSize: 20, marginTop: 7, marginLeft: '5vw', fontWeight:700 }}>{chatListItem.first_name} {chatListItem.last_name}</Text>
        </TouchableOpacity>)
      }
      if (chatListItem.type === 'unit') {
        return (<TouchableOpacity
        style={styles.resident_container}
        onPress={()=>{directToChat(chatListItem)}}
        key={chatListItem.id}
      >
        <Image style={styles.photo} source={{ uri: chatListItem.image}}/>
        <Text style={{fontSize: 20, marginLeft: '5vw', fontWeight:700}}>{chatListItem.id}</Text>
      </TouchableOpacity>)
      }
    });
    return (
      <View style={styles.chatList_container}>
        {chatList}
      </View>
    );
  }

  return (
    <View style={styles.chatMenu_container}>
      {/* <ChatNavigation></ChatNavigation> */}
      <View style={styles.searchBar_container}>
        <View style={styles.inputContainer}>
          <View
            style={styles.inputIcon}
          >
            <AiOutlineSearch size={30} color={'#737373'} ></AiOutlineSearch>
          </View>
          <View style={styles.inputView}>
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={false}
              style={styles.inputText}
              placeholder="Search Contacts"
              placeholderTextColor="#737373"
              onChangeText={(val) => { setSearchText(val) }}
              value={searchText}
            />
          </View>
          <TouchableOpacity
            style={styles.plusIcon}
            onPress={() => { console.log('plus button'); console.log(socket.onlines) }}
          >
            <AiOutlinePlus size={30} color={'#2B8D8D'}></AiOutlinePlus>
          </TouchableOpacity>
        </View>
      </View>
      {renderChatList()}
    </View>
  );
}

const styles = StyleSheet.create({
  chatMenu_container: {
    width: '100%',
    height: 'calc(100vh - 92px)',
    backgroundColor: "#F6F6F6",
    alignItems: "center",
    justifyContent: 'flex-start'
  },
  searchBar_container: {
    width: '100%',
    flexDirection: 'row'
  },
  chatList_container: {
    width: '80%',
    top: '6vh',
  },

  inputContainer: {
    display: "flex",
    flexDirection: "row",
    flexGrow: 1,
    top: '3vh',
  },
  inputIcon: {
    width: '10%',
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#2B8D8D",
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: '5vw',
  },
  inputView: {
    width: '70%',
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#2B8D8D",
    height: 30,
    justifyContent: "center",
  },
  inputText: {
    marginLeft: "2vw",
    color: "#2F2E2E",
    outlineStyle: 'none'
  },
  plusIcon: {
    marginLeft: '2%',
  },
  resident_container: {
    width: '100%',
    height: '8vh',
    flexDirection: 'row',
    alignItems: 'center'
  },
  photo: {
    width: "10vw",
    height: "10vw",
    maxWidth: "50px",
    maxHeight: "50px",
    borderRadius: "50%",
},
})
