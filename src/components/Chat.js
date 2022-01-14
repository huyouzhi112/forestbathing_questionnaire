import React, { Component } from "react";
import "./style.css";
import "react-chat-elements/dist/main.css";
// @ts-ignore
// import { ReactMediaRecorder } from "react-media-recorder";
import AudioReactRecorder, { RecordState } from "audio-react-recorder";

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
} from "react-icons/ai";

import {
  FaSmile,
  FaMicrophone,
  FaCamera,
  FaPhotoVideo
} from "react-icons/fa";

import { Image } from "react-native";
import { loadChatHistory } from "../api-calls/data-api-calls"

function renderVideo(
  recordBg,
  { status, startRecording, stopRecording, mediaBlob }
) {
  return (
    <div className="fileupload-container">
      <button
        onClick={this.state.isRecording ? stopRecording : startRecording}
        type="button"
        className="fileupload-button"
        style={{ background: recordBg }}
      >
        <AiFillAudio />
      </button>
    </div>
  );
}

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
      msgListComponentData: [],
      userName: this.props.match.params.name,
      isNameEntered: false,
      onlineUsers: [],
      subscriber: "",
      recordBg: "white",
      isRecording: false,
      recipientUnitId: "102",
      chatHistory: [],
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
    // let dataSource = [{
    //   position: 'right',
    //   type: 'text',
    //   text: 'Lorem ipsum',
    //   data: new Date(),
    // }]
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
              //TODO:
              uri: data.mediaSource,
              status: {
                click: false,
                loading: 100,
                download: true
              }
            }
          }
        }
      })
 
    console.log("data source:", dataSource)
    console.log("uri: ", dataSource)
    return (
      <MessageList
          className='message-list'
          lockable={true}
          toBottomHeight={'100%'}
          dataSource={dataSource}></MessageList>
    )
  }


  onChange = (imageList, addUpdateIndex) => {
    console.log("onchange");
    // data for submit
    // console.log(imageList, addUpdateIndex);
  };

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
  onInputChange = (e) => {
    console.log("on image change");
    this.setState({
      inputMsg: e.target.value,
    });
  };

  fetchMessages = () => {
    console.log("fetch message");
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
    let BACKEND_URL = "http://localhost:8001/api/progressiveWebApp/";
    let data = {
      message: JSON.parse(localStorage.getItem("currentMsgs"))[
        JSON.parse(localStorage.getItem("currentMsgs")).length - 1
      ],
      userEmail: localStorage.getItem("email"),
      userId: localStorage.getItem("_id"),
      userFirstName: localStorage.getItem("first_name"),
      userLastName: localStorage.getItem("last_name"),
      user_type: 'EPAU',
      date: new Date(),
      recipientUserId: this.props.match.params.residentId,
      recipientUnitId: this.state.recipientUnitId
    };
    data = JSON.stringify(data);
    console.log(data);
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
    console.log("handleUploadImage")

    const file = picture;
    if (!file) {
      return;
    }

    const url = '/user/' + this.props.match.params.userId + '/chat/' + this.props.match.params.residentId + '/sendMediaImage'
    console.log(url)

    this.props.history.push({
      pathname: url,
      state: { data: file }
    })
  }

  // handle upload video
  handleUploadVideo = (e) => {
    console.log("handleUploadVideo");

    const file = e.target.files[0];
    console.log(e.target)
    if (!file) {
      return;
    }
    const url = '/user/' + this.props.match.params.userId + '/chat/' + this.props.match.params.residentId + '/sendMediaVideo'
    console.log(url)
    this.props.history.push({
      pathname: url,
      state: { data: file }
    })

    // // preview
    // let src,
    //   preview,
    //   type = file.type;

    // src = URL.createObjectURL(file);
    // preview = <video src={src} autoPlay loop controls />;
    // this.setState({
    //   msgListComponentData: [
    //     ...this.state.msgListComponentData,
    //     {
    //       position: "right",
    //       type: "video",
    //       text: 1,
    //       data: {
    //         videoURL: src,

    //         status: {
    //           click: false,
    //           loading: 100,
    //           download: true,
    //         },
    //       },
    //     },
    //   ],
    // });

  }

  // handle upload audio
  handleUploadAudio = () => {
    const url = '/user/' + this.props.match.params.userId + '/chat/' + this.props.match.params.residentId + '/recordAudio'
    console.log(url)
    this.props.history.push(url)
  }

  start = () => {
    try {
      this.setState({
        recordState: RecordState.START,
        recordBg: "red",
        isRecording: true,
      });
    } catch (error) {
      console.log(error)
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
      recordBg: "white",
      isRecording: false,
    });
  };

  //audioData contains blob and blobUrl
  onStop = (audioData) => {
    console.log("audioData", audioData);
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
            <Navbar
              left={
                <Avatar
                  src={"./avatar.png"}
                  size="large"
                  type="circle flexible"
                />
              }
              center={<b style={{ fontSize: "2em" }}>2RaceWithMe Chat</b>}
            />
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
            <Image
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "50%",
              }}
              source={{ uri: "/asset/user.png" }}
            />
            <div
              style={{
                width: "60px",
                height: "60px",
                padding: "12px",
                marginLeft: "5px",
              }}
            >
              {" "}
              <b style={{ fontSize: "1.25em" }}>Resident</b>
            </div>
          </div>

          <div
            style={{
              height: "calc(100vh - 240px)",
              overflow: "auto",
            }}
          >
            {/* <div className="container col-md-4 col-sm-12 col-xs-12 p-2">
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
            </div> */}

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
            <div className="row">
              <table className="col-md-12 ml-2 mr-2">
                <tbody>
                  <tr>
                    <td>
                      <div className="fileupload-container">
                        <button
                          type="button"
                          className="fileupload-button"
                          onClick={() => { console.log("click face button") }}
                        >
                          <AiOutlineSmile size={30} color={'#2B8D8D'} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="col-md-12 p-2">
                        <textarea
                          className="form-control"
                          id="exampleFormControlTextarea1"
                          placeholder="Type your message here"
                          rows="1"
                          onChange={this.onInputChange}
                          value={this.state.inputMsg}
                          style={{
                            border: "2px solid #2B8D8D",
                            resize: "none",
                            borderRadius: "20px",
                          }}
                        ></textarea>
                      </div>
                    </td>
                    <td>
                      <div className="fileupload-container">
                        <button
                          onClick={
                            // this.state.isRecording ? this.stop : this.start;
                            this.handleUploadAudio
                          }
                          type="button"
                          className="fileupload-button "
                          style={{ background: recordBg }}
                        >
                          <FaMicrophone size={25} color={"#2B8D8D"} />
                        </button>
                      </div>
                    </td>
                    <td>
                      {" "}
                      <ImageUploader
                        // onChange={this.handleUploadImage}
                        onChange={async (pictureFiles) => {
                          this.handleUploadImage(pictureFiles[0])
                        }}
                        singleImage={true}
                        withLabel={false}
                        withIcon={false}
                        buttonText={<FaCamera size={25} color={"#2B8D8D"} />}
                        className="fileupload-container"
                        fileContainerStyle={{ all: "initial" }}
                        labelStyles={{ all: "initial" }}
                        errorStyle={{ all: "initial" }}
                        buttonStyles={{ all: "initial" }}
                        buttonClassName="fileupload-button"
                      />
                    </td>
                    <td>
                      <div className="fileupload-container">
                        <button
                          onClick={() => {
                            this.upload.click();
                          }}
                          type="button"
                          className="fileupload-button "
                        >
                          <FaPhotoVideo size={25} color={"#2B8D8D"} />
                        </button>
                      </div>
                    </td>
                    {/* <td>
                    <AudioReactRecorder
                      canvasWidth={0}
                      canvasHeight={0}
                      state={recordState}
                      onStop={this.onStop}
                    />
                  </td> */}
                    {/* <td>
                    <div className="fileupload-container">
                      <button
                        type="button"
                        className="fileupload-button"
                        onClick={this.onSendClickPublish}
                        style={{
                          marginRight: "15px",
                          // background: "green",
                          padding: "5px",
                        }}
                      >
                        <AiOutlineSend size={30} color={'#2B8D8D'} />
                      </button>
                    </div>
                  </td> */}
                  </tr>
                </tbody>
              </table>
            </div>
            {preview}
          </div>
        </div>
      </div>
    );
  }
}

export default Chat;