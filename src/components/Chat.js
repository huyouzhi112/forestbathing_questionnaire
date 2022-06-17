import React, { Component } from "react";
import "./style.css";
import "./Chat.css"
import { TouchableOpacity, StyleSheet, View, TextInput, Image } from 'react-native'
import MessageList from "./MessageList/MessageList.js";
import ImageUploader from "react-images-upload";
import { AiOutlineSmile, AiFillCaretRight } from "react-icons/ai";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FaMicrophone, FaCamera, FaPhotoVideo, FaVideo } from "react-icons/fa";
import { SendMessage, loadChatHistory } from "../api-calls/data-api-calls"
import {SocketContext, OnlinesContext, socket} from '../socket.js';

export class Chat extends Component {
  static contextType = OnlinesContext;
  constructor(props) {
    window.addEventListener("beforeunload", (ev) => {
      ev.preventDefault();
      return (ev.returnValue = this.onUnload());
    });

    super(props);

    this.state = {
      recipientType: this.props.location.state.recipient.type,
      recipientUnitId: this.props.location.state.recipient.type === "unit" ? this.props.location.state.recipient.id : null,
      recipientUserId: this.props.location.state.recipient.type === "resident" ? this.props.location.state.recipient.id : null,
      recipient: this.props.location.state.recipient,
      chatHistory: [],
      inputMsg: "",
      lastOnline: new Date(),
    };
    this.messagesEndRef = React.createRef()
  }

  async componentDidMount() {
    // fetch data from database
    try {
      const chatHistory = await loadChatHistory(this.state.recipientUnitId, this.state.recipientUserId)
      this.setState({ chatHistory: chatHistory })
    } catch (error) {
      console.log(error);
    }
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.chatHistory !== this.state.chatHistory) {
      setTimeout(this.scrollToBottom, 300)
    }
  }

  scrollToBottom = () => {
    this.messagesEnd.scrollIntoView({ behavior: 'smooth' })
  }

  renderChatHistory(chatHistory) {
    const dataSource = chatHistory.map(data => {
      if (!data.type) return
      if (data.type === 'Text') {
        return {
          position: 'right',
          type: 'text',
          text: data.message,
          date: data.sendAt,
          status: data.isNew ? 'sent' : 'read'
        }
      } else if (data.type === 'Photo') {
        return {
          position: 'right',
          type: 'photo',
          text: data.title,
          date: data.sendAt,
          data: {
            uri: data.mediaSource,
          },
          status: data.isNew ? 'sent' : 'read'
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
          },
          status: data.isNew ? 'sent' : 'read'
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
          },
          status: data.isNew ? 'sent' : 'read'
        }
      }
    })
    const dataSourceByDate = dataSource.reduce((dataSourceByDate, data) => {
      let strYear = data.date.getFullYear().toString()
      let strMonth = data.date.getMonth().toString()
      let strDay = data.date.getDate().toString()
      const date = strYear + '-' + strMonth + '-' + strDay
      if (!dataSourceByDate[date]) {
        dataSourceByDate[date] = [];
      }
      dataSourceByDate[date].push(data);
      return dataSourceByDate;
    }, {});

    const groupDataSource = Object.keys(dataSourceByDate).map((date) => {
      return {
        date,
        data: dataSourceByDate[date]
      };
    });
    
    return groupDataSource
  }

  async handleSendMessage(message) {
    let data = {
      userEmail: localStorage.getItem("email"),
      userFirstName: localStorage.getItem("first_name"),
      userLastName: localStorage.getItem("last_name"),
      userType: localStorage.getItem("user_type"),
      recipientUserId: this.state.recipientUserId,
      recipientUnitId: this.state.recipientUnitId,
      message: message,
      date: new Date(),
    };

    let res = await SendMessage(data)
    if (res && res.success) {
      socket.emit("chat message", {
        message,
        recipientUserId: data.recipientUserId,
        recipientUnitId: data.recipientUnitId
      });
      this.setState({
        chatHistory: [...this.state.chatHistory, {
          id: "dummyid",
          message: data.message,
          sendAt: data.date,
          sendFrom: `${data.userFirstName} ${data.userLastName}`,
          type: "Text"
        }], 
        inputMsg: ""
      })
    } else {
      alert("send message fail")
    }
    this.scrollToBottom()
  }

  // handle upload image
  handleUploadImage = (picture) => {
    const file = picture;
    if (!file) {
      return;
    }
    const url = `/user/${this.props.match.params.userId}/chat/${this.props.match.params.recipientId}/sendMediaImage`
    this.props.history.push({
      pathname: url,
      state: {
        data: file,
        recipientType: this.state.recipientType,
        recipientUnitId: this.state.recipientUnitId,
        recipientUserId: this.state.recipientUserId
      }
    })
    this.scrollToBottom()
  }

  // handle upload video
  handleUploadVideo = (e) => {
    const file = e.target.files[0];
    if (!file) {
      return;
    }
    const url = `/user/${this.props.match.params.userId}/chat/${this.props.match.params.recipientId}/sendMediaVideo`
    this.props.history.push({
      pathname: url,
      state: {
        data: file,
        recipientType: this.state.recipientType,
        recipientUnitId: this.state.recipientUnitId,
        recipientUserId: this.state.recipientUserId
      }
    })
    this.scrollToBottom()
  }

  // handle upload audio
  handleUploadAudio = () => {
    const url = `/user/${this.props.match.params.userId}/chat/${this.props.match.params.recipientId}/recordAudio`
    this.props.history.push({
      pathname: url,
      state: {
        recipientType: this.state.recipientType,
        recipientUnitId: this.state.recipientUnitId,
        recipientUserId: this.state.recipientUserId
      }
    })
    this.scrollToBottom()
  }


  render() {
    let isOnline = this.context.filter((element) => element.id == this.state.recipient.id).length > 0;
    return (
      <div className="chat-wrapper">
        <input
          className="video-input-box"
          type="file"
          accept="video/*"
          onChange={this.handleUploadVideo}
          ref={(ref) => (this.upload = ref)}
        />

        <div className="chat-wrapper-inner">
          <div className="status-wrapper"
            style={{
              justifyContent: isOnline ? "space-between" : "start",
            }}
          >
            <TouchableOpacity
              onPress={() => {
                let url = (this.state.recipient.type && this.state.recipient.type === "unit") ?
                  `/dashboard/${this.state.recipient.id}/residentProfile`
                  :
                  `/dashboard/${this.props.match.params.userId}/residentProfile`
                this.props.history.push({
                  pathname: url,
                  state: {
                    recipient: this.state.recipient,
                    recipientId: this.props.match.params.recipientId,
                  }
                })
              }}
              style={{ left: "3%" }}
            >
              <Image
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                }}
                source={{ uri: "/asset/resident.png" }}
              />
              <div className="status-circle" style={{ backgroundColor: isOnline ? "#04CA47" : "grey" }}></div>
            </TouchableOpacity>

            <div className="text-info-wrapper">
              {
                (this.state.recipient.type && this.state.recipient.type === "unit") ? <b style={{ fontSize: "1.25em" }}>{this.state.recipient.id}</b> : null
              }
              {
                (this.state.recipient.type && this.state.recipient.type === "resident") ? <b style={{ fontSize: "1.25em" }}>{this.state.recipient.first_name} {this.state.recipient.last_name}</b> : null
              }
              {isOnline && <b style={{ color: "green", position: "relative", bottom: "15%" }}>Online</b>}
            </div>
            {isOnline &&
              <div
                className="buttons-wrapper">
                <TouchableOpacity
                  onPress={() => {
                    console.log("click video calling icon")
                    this.props.history.push({ pathname: `/${localStorage.getItem('_id')}/chat/${this.props.match.params.recipientId}/videoCall` })
                  }}
                  style={{ right: "2vw" }}
                >
                  <FaVideo size={35} color={"#237171"}></FaVideo>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    console.log("click three dot icon")
                  }}
                >
                  <BsThreeDotsVertical size={35} color={"#237171"}></BsThreeDotsVertical>
                </TouchableOpacity>
              </div>}
          </div>

          <div className="messages-wrapper">
            <div className="container p-2 chat-bg col-md-12 col-sm-12 col-xs-12">
              <MessageList
                className='message-list'
                lockable={true}
                toBottomHeight={'100%'}
                dataSource={this.renderChatHistory(this.state.chatHistory)}
              >
              </MessageList>
            </div>
            <div style={{ float: "left", clear: "both" }}
              ref={(el) => { this.messagesEnd = el; }}>
            </div>
          </div>

          <div className="bottom-bar-wrapper">
            <div className="bottom-bar-wrapper-inner">
              <table>
                <tbody>
                  <tr>
                    <td className="icon-wrapper">
                      <button
                        type="button"
                        className="fileupload-button"
                        onClick={() => {
                          console.log("click emoji icon")
                        }}
                        aria-label="emoji-button"
                      >
                        <AiOutlineSmile size={30} color={'#237171'} />
                      </button>
                    </td>
                    <td className="input-text-wrapper">
                      <View style={styles.inputContainer}>
                        <View style={styles.inputView}>
                          <TextInput
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoComplete={false}
                            style={styles.inputText}
                            placeholder="Type your message"
                            placeholderTextColor="#737373"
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
                          onPress={() => { this.handleSendMessage(this.state.inputMsg) }}
                        >
                          <AiFillCaretRight size={30} color={'white'}></AiFillCaretRight>
                        </TouchableOpacity>
                      </View>
                    </td>
                    <td className="icon-wrapper">
                      <button
                        onClick={ this.handleUploadAudio }
                        type="button"
                        className="fileupload-button"
                        aria-label="record-button"
                      >
                        <FaMicrophone size={25} color={"#237171"} />
                      </button>
                    </td>
                    <td className="icon-wrapper">
                      {" "}
                      <ImageUploader
                        onChange={async (pictureFiles) => {
                          this.handleUploadImage(pictureFiles[0])
                        }}
                        singleImage={true}
                        withLabel={false}
                        withIcon={false}
                        buttonText={<FaCamera size={25} color={"#237171"} />}
                        fileContainerStyle={{ all: "initial", display: "flex", alignItems: "center", justifyContent: "center" }}
                        labelStyles={{ all: "initial" }}
                        errorStyle={{ all: "initial" }}
                        buttonStyles={{ all: "initial" }}
                        buttonClassName="fileupload-button"
                      />
                    </td>
                    <td className="icon-wrapper">
                      <button
                        onClick={() => { this.upload.click() }}
                        type="button"
                        className="fileupload-button"
                        aria-label="file-upload-button"
                      >
                        <FaPhotoVideo size={25} color={"#237171"} />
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
    borderColor: "#237171",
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
    borderColor: "#237171",
    backgroundColor: "#237171",
    height: 30,
    alignItems: "center",
  },
})
export default Chat;