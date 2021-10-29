import React, { Component } from "react";
import "./style.css";
import "react-chat-elements/dist/main.css";
// @ts-ignore
import AudioReactRecorder, { RecordState } from "audio-react-recorder";

import { MessageList } from "react-chat-elements";

import { Navbar } from "react-chat-elements";
import { ChatList } from "react-chat-elements";
import { Avatar } from "react-chat-elements";
import ImageUploader from "react-images-upload";
import {
  AiFillCamera,
  AiFillVideoCamera,
  AiFillAudio,
  AiOutlineCheck,
} from "react-icons/ai";

export class Chat extends Component {
  constructor(props) {
    window.addEventListener("beforeunload", (ev) => {
      ev.preventDefault();
      return (ev.returnValue = this.onUnload());
    });

    super(props);

    this.state = {
      recordState: null,
      audioData: null,
      pictures: [],
      inputMsg: "",
      msgSent: "",
      receivedMsgBody: "aaa",
      receivedMsgTime: "12",
      receivedMsgSender: "asd",
      msgListComponentData: [
        {
          position: "right",
          type: "text",
          text: "Lorem ipsum dolor sit amet, consectetur adipisicing elit",
          date: new Date(),
        },
        {
          position: "right",
          type: "photo",
          text: "react.svg",
          data: {
            uri: "./logo.webp_",
          },
        },
      ],
      userName: this.props.match.params.name,
      isNameEntered: false,
      onlineUsers: [],
      subscriber: "",
      recordBg: "black",
      isRecording: false,
    };
    this.onDrop = this.onDrop.bind(this);
  }
  onChange = (imageList, addUpdateIndex) => {
    // data for submit
    // console.log(imageList, addUpdateIndex);
  };

  onImageUpdate(pictureFiles, pictureDataURLs) {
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
    this.setState({
      pictures: pictureFiles,
    });
  }
  onInputChange = (e) => {
    this.setState({
      inputMsg: e.target.value,
    });
    this.fetchMessages();
  };

  fetchMessages = () => {
    fetch("/api/messages")
      .then((res) => res.json())
      .then((data) => {
        let userEmail = localStorage.getItem("email");
        let userMessages = data.filter((x) => x.userEmail == userEmail);
        let messageList = [];
        for (let i = 0; i < userMessages.length; i++) {
          let message = {
            position: "right",
            type: "text",
            text: userMessages[i].message,
            date: new Date(userMessages[i].date),
          };
          messageList.push(message);
        }
        this.setState({
          msgListComponentData: messageList,
        });
      });
  };

  onSendClickPublish = () => {
    // Store chat data in localStorage and update after publishing
    let currentMsgs = JSON.parse(localStorage.getItem("currentMsgs"));
    // console.log(currentMsgs);
    if (currentMsgs === null) {
      localStorage.setItem(
        "currentMsgs",
        JSON.stringify([this.state.inputMsg])
      );
    } else {
      currentMsgs.push(this.state.inputMsg);
      localStorage.setItem("currentMsgs", JSON.stringify(currentMsgs));
    }

    this.sendLocalData();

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
    let BACKEND_URL = "http://localhost:3001/api/progressiveWebApp/";
    let data = {
      message: JSON.parse(localStorage.getItem("currentMsgs"))[
        JSON.parse(localStorage.getItem("currentMsgs")).length - 1
      ],
      userEmail: localStorage.getItem("email"),
      // username: JSON.parse(),
      userFirstName: localStorage.getItem("first_name"),
      userLastName: localStorage.getItem("last_name"),
      date: new Date(),
    };
    data = JSON.stringify(data);
    // console.log(data);
    fetch(BACKEND_URL, {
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

  changePath = (e) => {
    const file = e.target.files[0];
    if (!file) {
      return;
    }

    let src,
      preview,
      type = file.type;

    src = URL.createObjectURL(file);
    preview = <video src={src} autoPlay loop controls />;
    this.setState({
      msgListComponentData: [
        ...this.state.msgListComponentData,
        {
          position: "right",
          type: "video",
          text: 1,
          data: {
            videoURL: src,

            status: {
              click: false,
              loading: 100,
              download: true,
            },
          },
        },
      ],
    });
  };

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

  start = () => {
    try {
      this.setState({
        recordState: RecordState.START,
        recordBg: "red",
        isRecording: true,
      });
    } catch (error) {
      // console.log(error);
    }
  };

  pause = () => {
    this.setState({
      recordState: RecordState.PAUSE,
      isRecording: false,
    });
  };

  stop = () => {
    this.setState({
      recordState: RecordState.STOP,
      recordBg: "black",
      isRecording: false,
    });
  };

  //audioData contains blob and blobUrl
  onStop = (audioData) => {
    // console.log("audioData", audioData);
    this.setState({
      msgListComponentData: [
        ...this.state.msgListComponentData,
        {
          position: "right",
          type: "audio",
          data: {
            audioURL: audioData.url,
          },
        },
      ],
    });
  };

  render() {
    const { recordBg } = this.state;
    const { recordState } = this.state;
    const { name, path, preview } = this.state;
    return (
      <div>
        <input
          type="file"
          accept="video/*"
          onChange={this.changePath}
          ref={(ref) => (this.upload = ref)}
          style={{ display: "none" }}
        />

        <div
          className="container pt-2 pb-2 col-md-7"
          style={{
            border: "2px solid #808080",
            borderRadius: "0.5rem",
            marginTop: "1rem",
            position: "relative",
          }}
        >
          <div style={{ marginBottom: "1rem" }}>
            <Navbar
              left={
                <Avatar
                  src={"./avatar.png"}
                  size="large"
                  type="circle flexible"
                />
              }
              center={<div>Your Friend</div>}
            />
          </div>

          <div className="container row p-0 m-0">
            <div className="container col-md-4 col-sm-12 col-xs-12 p-2">
              {this.state.onlineUsers.map((item) => (
                <ChatList
                  className="chat-list"
                  dataSource={[
                    {
                      alt: "User",
                      title: item,
                      subtitle: "Joined the chat",
                      date: new Date(),
                      unread: 0,
                    },
                  ]}
                />
              ))}
            </div>

            <div
              className="container p-2 chat-bg col-md-8 col-sm-12 col-xs-12"
              style={{ height: "60vh", overflow: "auto" }}
            >
              <MessageList
                className="message-list"
                lockable={true}
                toBottomHeight={"100%"}
                dataSource={this.state.msgListComponentData}
              />
            </div>
          </div>

          <div className="container p-1">
            <div className="row">
              <table className="col-md-12 p-2">
                <tr>
                  <td>
                    <div className="col-md-12 p-2">
                      <textarea
                        className="form-control"
                        id="exampleFormControlTextarea1"
                        placeholder="Type your message here"
                        rows="2"
                        onChange={this.onInputChange}
                        value={this.state.inputMsg}
                        style={{
                          border: "1px solid black",
                          width: "inherit",
                          resize: "none",
                        }}
                      ></textarea>
                    </div>
                  </td>
                  <td>
                    {" "}
                    <ImageUploader
                      onChange={(pictureFiles, pictureDataURLs) => {
                        this.setState({
                          msgListComponentData: [
                            ...this.state.msgListComponentData,
                            {
                              position: "right",
                              type: "photo",
                              text: 1,
                              data: {
                                uri: pictureDataURLs,
                              },
                            },
                          ],
                        });
                      }}
                      singleImage={true}
                      withLabel={false}
                      withIcon={false}
                      buttonText={<AiFillCamera />}
                    />
                  </td>
                  <td>
                    <div class="fileContainer">
                      <button
                        onClick={() => {
                          this.upload.click();
                        }}
                        type="button"
                        class="chooseFileButton "
                      >
                        <AiFillVideoCamera />
                      </button>
                    </div>
                  </td>
                  <td>
                    <div class="fileContainer">
                      <button
                        onClick={
                          this.state.isRecording ? this.stop : this.start
                        }
                        type="button"
                        class="chooseFileButton "
                        style={{ background: recordBg }}
                      >
                        <AiFillAudio />
                      </button>
                    </div>
                  </td>
                  <td>
                    <AudioReactRecorder
                      canvasWidth={0}
                      canvasHeight={0}
                      state={recordState}
                      onStop={this.onStop}
                    />
                  </td>
                </tr>
              </table>
            </div>
            <div className="row">
              <div className="col pl-2 pr-2">
                <button
                  className="btn btn-success"
                  onClick={this.onSendClickPublish}
                  style={{ width: "100%", height: "3rem" }}
                >
                  Send
                </button>
              </div>
              {preview}
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default Chat;
