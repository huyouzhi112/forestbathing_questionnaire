import React, { Component } from "react";
import { TouchableOpacity, StyleSheet, View, TextInput, SafeAreaView, Text, Image } from 'react-native'
// import ChatNavigation from "./ChatNavigation"
import { AiOutlineSearch, AiOutlinePlus } from "react-icons/ai";
import { getResidents } from "../api-calls/data-api-calls"

export class ChatMenu extends Component {
  constructor(props) {
    window.addEventListener("beforeunload", (ev) => {
      ev.preventDefault();
      return (ev.returnValue = this.onUnload());
    });

    super(props);

    this.state = {
      // chatList: [],
      searchText: '',
      userId: this.props.match.params.userId,
    };
  }
  
  // async componentDidMount() {
  //   let res = await getResidentsOfEPAU()
  //   if (Object.keys(res).length > 0) {
  //     let chatList = new Array()

  //     // push residents data to chat list
  //     if (res.residentProfiles){
  //       res.residentProfiles.forEach(function(resident) {
  //         chatList.push({
  //           id: resident.id,
  //           type: resident.user_type,
  //           first_name: resident.first_name,
  //           last_name: resident.last_name,
  //           image: '/asset/resident.png'
  //         })
  //       })
  //     }

  //     // push unit data to chat list
  //     if (res.unitDetails) {
  //       res.unitDetails.forEach(function(unit) {
  //         chatList.push({
  //           id: unit.id,
  //           type: 'unit',
  //           image: '/asset/resident.png'
  //         })
  //       })
  //     }
  //     this.setState({ chatList: chatList })
  //   }
  //   console.log("chatList:", this.state.chatList)
  // }

  directToChat(recipient) {
    if (recipient.id) {
      const url = `/user/${this.state.userId}/chat/${recipient.id}`
      this.props.history.push(
        { pathname: url,
          state: { 
            recipient: recipient,
          }
        })
    }
  };

  renderChatList = () => {
    // let chatList = this.state.chatList.map((chatListItem) => {
      let chatList = this.props.chatList.map((chatListItem) => {
      if(chatListItem.type === 'resident') {
        return (<TouchableOpacity
        style={styles.resident_container}
        onPress={()=>{this.directToChat(chatListItem)}}
        key={chatListItem.id}
      >
        <Image style={styles.photo} source={{ uri: chatListItem.image}}/>
        <Text style={{fontSize: 20, marginTop: 7, marginLeft: '5vw'}}>{chatListItem.first_name} {chatListItem.last_name}</Text>
      </TouchableOpacity>)
      }
      if(chatListItem.type === 'unit') {
        return (<TouchableOpacity
        style={styles.resident_container}
        onPress={()=>{this.directToChat(chatListItem)}}
        key={chatListItem.id}
      >
        <Image style={styles.photo} source={{ uri: chatListItem.image}}/>
        <Text style={{fontSize: 20, marginLeft: '5vw'}}>{chatListItem.id}</Text>
      </TouchableOpacity>)
      }
    });
    return (
      <View style={styles.chatList_container}>
        {chatList}
      </View>
    );
  }

  render() {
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
                autoCapitalize="none"
                onChangeText={(val) => { this.setState({ searchText: val }) }}
                value={this.state.searchText}
              />
            </View>
            <TouchableOpacity
              style={styles.plusIcon}
              onPress={() => { console.log('plus button') }}
            >
              <AiOutlinePlus size={30} color={'#2B8D8D'}></AiOutlinePlus>
            </TouchableOpacity>
          </View>
        </View>
        {this.renderChatList()}
      </View>
    );
  }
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

export default ChatMenu;