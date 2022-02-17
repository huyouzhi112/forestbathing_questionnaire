import React, { Component } from "react";
import "./style.css";
import { Button } from "react-chat-elements";
import { Link } from "react-router-dom";
import { Redirect } from "react-router-dom";
import { TouchableOpacity, TouchableWithoutFeedback, StyleSheet, View, TextInput, SafeAreaView, Text, Image } from 'react-native'
// import ChatNavigation from "./ChatNavigation"
import { AiOutlineSearch, AiOutlinePlus } from "react-icons/ai";
import { getResidentsOfEPAU } from "../api-calls/data-api-calls"
import { shouldUseActivityState } from "react-native-screens";

export class ChatMenu extends Component {
  constructor(props) {
    window.addEventListener("beforeunload", (ev) => {
      ev.preventDefault();
      return (ev.returnValue = this.onUnload());
    });

    super(props);

    this.state = {
      residents: [{ id: 'alicec95-3e07-45b3-8a6e-1ae9eef82308', type: 'resident', name: 'Brenda Nejati', image: '/asset/resident.png'}],
      searchText: '',
    };
  }
  
  componentDidMount() {
    // const res = getResidentsOfEPAU()
    // console.log(res)
    // if (Object.keys(res).length > 0) {
      //TODO: display detail
      // const residentProfiles = res.residentProfiles
      // const userId = res.unitDetails.currentUserId
      // const userType = res.unitDetails.currentUserType

      // this.setState({residents: [{ id: userId, type: userType, name: 'Brenda Nejati', image: '/asset/user.png'}]})
    // }
  }

  directToResident(residentId) {
    if (residentId) {
      console.log('directToResident:', residentId)
      const path = `/user/${this.props.match.params.userId}/chat/${residentId}`
      this.props.history.push(path)
    }
  };

  handleChange = (e) => {
    this.setState({ selectedResident: e.target.value });
  };

  getResidents = () => {
    console.log(this.state.residents)
    let residents = this.state.residents;
    let residentsList = residents.map((resident) => 
      <TouchableOpacity
        style={styles.resident_container}
        onPress={()=>{this.directToResident(resident.id)}}
      >
        <Image style={styles.photo} source={{ uri: resident.image}}/>
        <Text style={{fontSize: 20, marginTop: 7, marginLeft: '5vw'}}>{resident.name}</Text>
      </TouchableOpacity>
      );
    return (
      <View style={styles.familyList_container}>
        {residentsList}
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
        {this.getResidents()}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  chatMenu_container: {
    width: '100%',
    height: '100%',
    backgroundColor: "#F6F6F6",
    alignItems: "center",
    justifyContent: 'flex-start'
  },
  searchBar_container: {
    width: '100%',
    flexDirection: 'row'
  },
  familyList_container: {
    width: '100%',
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
  },
  photo: {
    width: "10vw",
    height: "10vw",
    borderRadius: "50%",
    marginLeft: "10%"
},

  // circle_icon_container: {
  //     top: "10vh",
  //     width: "50vw",
  //     height: "50vw",
  //     borderRadius: "50%",
  //     backgroundColor: "white",
  //     alignItems: "center",
  //     justifyContent: "center",
  // }
})

export default ChatMenu;