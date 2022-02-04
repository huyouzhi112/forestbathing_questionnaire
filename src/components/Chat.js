import React, { Component, useState, useEffect } from "react";
import "./style.css";
import "react-chat-elements/dist/main.css";
import { TouchableOpacity, StyleSheet, View, TextInput, Text } from 'react-native'

// @ts-ignore

import { MessageList } from "react-chat-elements";

import { Navbar } from "react-chat-elements";
import { ChatList } from "react-chat-elements";
import { Avatar } from "react-chat-elements";
import ImageUploader from "react-images-upload";
import {
  AiOutlineSmile,
  AiFillCamera,
  AiFillVideoCamera,
  AiFillAudio,
  AiOutlineCheck,
  AiOutlineSend,
  AiFillCaretRight
} from "react-icons/ai";

import {
  FaSmile,
  FaMicrophone,
  FaCamera,
  FaPhotoVideo
} from "react-icons/fa";

import { Image } from "react-native";
import { SendMessage, loadChatHistory } from "../api-calls/data-api-calls"
import ChatNavigation from "./ChatNavigation"

export class Chat extends Component {
  constructor(props) {
    window.addEventListener("beforeunload", (ev) => {
      ev.preventDefault();
      return (ev.returnValue = this.onUnload());
    });

    super(props);

    this.state = {
      audioData: null,
      pictures: [],
      inputMsg: "",
      msgSent: "",
      msgListComponentData: [],
      userName: this.props.match.params.name,
      isNameEntered: false,
      onlineUsers: [],
      subscriber: "",
      recordBg: "white",
      recipientUnitId: "102",
      chatHistory: [],
      online: false,
      lastOnline: new Date(),
      resident: { id: 'alicec95-3e07-45b3-8a6e-1ae9eef82308', type: 'resident', name: 'Brenda Nejati', image: '/asset/resident.png' },
    };
    this.onDrop = this.onDrop.bind(this);
  }

  async componentDidMount() {
    // fetch data from database
    try {
      const unitId = "102"
      const userId = 'alicec95-3e07-45b3-8a6e-1ae9eef82308'
      const chatHistory = await loadChatHistory(unitId, userId)
      this.setState({ chatHistory: chatHistory })
    } catch (error) {
      console.log(error);
    }
  }

  renderChatHistory(chatHistory) {
    console.log("render: ", chatHistory)
    const dataSource = chatHistory.map(data => {
      if (!data.type) return
      if (data.type === 'Text') {
        return {
          position: 'right',
          type: 'text',
          text: data.message,
          date: data.sendAt
        }
      } else if (data.type === 'Photo') {
        return {
          position: 'right',
          type: 'photo',
          text: data.title,
          date: data.sendAt,
          data: {
            uri: data.mediaSource,
          }
        }
      } else if (data.type === 'Video') {
        return {
          position: 'right',
          type: 'video',
          text: data.title,
          date: data.sendAt,
          data: {
            videoURL: data.mediaSource,
            status: {
              click: false,
              loading: 100,
              download: true
            }
          }
        }
      }
      else if (data.type === 'Sound') {
        return {
          position: 'right',
          type: 'audio',
          text: data.title,
          date: data.sendAt,
          data: {
            audioURL: data.mediaSource,
            status: {
              click: false,
              loading: 100,
              download: true
            }
          }
        }
      }
    })

    return (
      <MessageList
        className='message-list'
        lockable={true}
        toBottomHeight={'100%'}
        dataSource={dataSource}></MessageList>
    )
  }

  onImageUpdate(pictureFiles, pictureDataURLs) {
    console.log("onImageUpdate");
    this.setState({
      pictures: pictureFiles,
    });
    this.setState({
      msgListComponentData: [
        ...this.state.msgListComponentData,
        {
          position: "right",
          type: "photo",
          text: pictureFiles,
          data: {
            uri: pictureDataURLs,
          },
        },
      ],
    });
  }
  onDrop(pictureFiles, pictureDataURLs) {
    console.log("ondrop");
    this.setState({
      pictures: pictureFiles,
    });
  }

  async handleSendMessage(message) {
    this.setState({
      msgListComponentData: [
        ...this.state.msgListComponentData,
        {
          position: "right",
          type: "text",
          text: this.state.inputMsg,
          date: new Date(),
        },
      ],
      inputMsg: "",
    });
  };

  sendLocalData() {
    let data = {
      message: message,
      userEmail: localStorage.getItem("email"),
      userId: localStorage.getItem("_id"),

      // TODO: update hardcode data
      username: "yecyec",

      userFirstName: localStorage.getItem("first_name"),
      userLastName: localStorage.getItem("last_name"),
      user_type: 'EPAU',
      date: new Date(),

      // TODO: update hardcode data
      recipientUsername: "alice",

      recipientUserId: this.props.match.params.residentId,
      recipientUnitId: this.state.recipientUnitId
    };
    data = JSON.stringify(data);
    console.log(data);
    fetch(process.env.BACKEND_URL + '/api/progressiveWebApp/', {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: data,
    })
      .then((res) => {
        if (res.ok) {
          // console.log(`sent data ${data}`);
        }
      })
      .catch((err) => {
        // console.log(err);
        // console.log("bad connection");
      });
  }

  // upload = () => {

  //     const url = 'http://localhost:3000/api/upload';
  //     const form = new FormData();

  //     form.append('file', data);

  //     fetch(url, {
  //         method: 'POST',
  //         body: form
  //     }).then(res => {
  //         // console.log(res)
  //     })
  // }

  // handle upload image
  handleUploadImage = (picture) => {
    const file = picture;
    if (!file) {
      return;
    }
    const url = `/user/${this.props.match.params.userId}/chat/${this.props.match.params.residentId}/sendMediaImage`
    this.props.history.push({
      pathname: url,
      state: { data: file }
    })
  }

  // handle upload video
  handleUploadVideo = (e) => {
    const file = e.target.files[0];
    console.log(e.target)
    if (!file) {
      return;
    }
    const url = `/user/${this.props.match.params.userId}/chat/${this.props.match.params.residentId}/sendMediaVideo`
    this.props.history.push({
      pathname: url,
      state: { data: file }
    })
  }

  // handle upload audio
  handleUploadAudio = () => {
    const url = `/user/${this.props.match.params.userId}/chat/${this.props.match.params.residentId}/recordAudio`
    this.props.history.push(url)
  }


  render() {
    const { recordBg } = this.state;
    return (
      <div>
        <input
          type="file"
          accept="video/*"
          onChange={this.handleUploadVideo}
          ref={(ref) => (this.upload = ref)}
          style={{ display: "none" }}
        />

        <div
          style={{
            position: "relative",
            height: "100vh",
          }}
        >
          <div
            style={{
              height: "70px",
            }}
          >
            <ChatNavigation></ChatNavigation>
          </div>


          <div
            className="fileupload-container"
            style={{
              height: "70px",
              background: "#D2EAEA",
              padding: "5px",
              justifyContent: "left",
            }}
          >
            <TouchableOpacity
                    onPress={()=>{
                      console.log("click resident image")
                      
                      let url = `/user/${this.props.match.params.userId}/residentProfile`
                      this.props.history.push(url)
                    }}
                > 
              <Image
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                }}
                source={{ uri: "/asset/resident.png" }}
              />
            </TouchableOpacity>

            {this.state.online &&
              <View
                style={{
                  width: "13px",
                  height: "13px",
                  borderRadius: "50%",
                  backgroundColor: "green",
                  position: "absolute",
                  bottom: "10%",
                  left: "50px",
                }}
              ></View>}

            <div
              style={{
                width: "90%",
                height: "60px",
                padding: "12px",
                marginLeft: "5px",
                display: "flex",
                flexDirection: "column"
              }}
            >
              <b style={{ fontSize: "1.25em" }}>{this.state.resident.name}</b>
              {this.state.online ? <b style={{ color: "green", position: "relative", bottom: "15%" }}>Online</b> :
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row"
                  }}
                >
                  <b style={{ fontSize: "0.7em", color: "gray", position: "relative", bottom: "15%" }}>Last online {new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'medium' }).format(this.state.lastOnline)}</b>
                </div>
              }
            </div>
          </div>

          <div
            style={{
              height: "calc(100vh - 240px)",
              overflow: "auto",
            }}
          >

            <div className="container p-2 chat-bg col-md-8 col-sm-12 col-xs-12">
              {
                this.renderChatHistory(this.state.chatHistory)
              }
            </div>
          </div>

          <div
            style={{
              height: "auto",
              width: "100vw",
              position: "fixed",
              bottom: 0,
            }}
          >
            <div style={{ marginLeft: "10px", marginRight: "10px", marginBottom: "12px" }}>
              <table>
                <tbody>
                  <tr>
                    <td style={{ width: "10%" }}>
                      <button
                        type="button"
                        className="fileupload-button"
                        onClick={() => { console.log("click face button") }}
                      >
                        <AiOutlineSmile size={30} color={'#2B8D8D'} />
                      </button>
                    </td>
                    <td style={{ width: "60%" }}>
                      <View style={styles.inputContainer}>
                        <View style={styles.inputView}>
                          <TextInput
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete={false}
                            style={styles.inputText}
                            placeholder="Type your message"
                            placeholderTextColor="#737373"
                            autoCapitalize="none"
                            onChangeText={(val) => {
                              this.setState({
                                inputMsg: val,
                              })
                            }}
                            value={this.state.inputMsg}
                          />
                        </View>
                        <TouchableOpacity
                          style={styles.inputButton}
                          onPress={() => { 
                            this.handleSendMessage(this.state.inputMsg)
                          }}
                        >
                          <AiFillCaretRight size={30} color={'white'}></AiFillCaretRight>
                        </TouchableOpacity>
                      </View>
                    </td>
                    <td style={{ width: "10%" }}>
                      <button
                        onClick={
                          this.handleUploadAudio
                        }
                        type="button"
                        className="fileupload-button "
                        style={{ background: recordBg }}
                      >
                        <FaMicrophone size={25} color={"#2B8D8D"} />
                      </button>
                    </td>
                    <td style={{ width: "10%" }}>
                      {" "}
                      <ImageUploader
                        onChange={async (pictureFiles) => {
                          this.handleUploadImage(pictureFiles[0])
                        }}
                        singleImage={true}
                        withLabel={false}
                        withIcon={false}
                        buttonText={<FaCamera size={25} color={"#2B8D8D"} />}
                        fileContainerStyle={{ all: "initial" }}
                        labelStyles={{ all: "initial" }}
                        errorStyle={{ all: "initial" }}
                        buttonStyles={{ all: "initial" }}
                        buttonClassName="fileupload-button"
                      />
                    </td>
                    <td style={{ width: "10%" }}>
                      <button
                        onClick={() => {
                          this.upload.click();
                        }}
                        type="button"
                        className="fileupload-button "
                      >
                        <FaPhotoVideo size={25} color={"#2B8D8D"} />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const styles = StyleSheet.create({
  inputContainer: {
    display: "flex",
    flexDirection: "row",
    flexGrow: 1
  },
  inputView: {
    width: '85%',
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#2B8D8D",
    height: 30,
    paddingLeft: "2vw",
    marginLeft: "2vw",
    justifyContent: "center",
  },
  inputText: {
    width: '90%',
    color: "#2F2E2E",
    outlineStyle: 'none'
  },
  inputButton: {
    width: '12%',
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
    borderWidth: 2,
    borderColor: "#2B8D8D",
    backgroundColor: "#2B8D8D",
    height: 30,
    alignItems: "center",
  },
})
export default Chat;