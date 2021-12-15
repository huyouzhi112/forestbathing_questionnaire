import React, { Component } from "react";
import "./style.css";
import "react-chat-elements/dist/main.css";
// @ts-ignore
// import { ReactMediaRecorder } from "react-media-recorder";
import AudioReactRecorder, { RecordState } from "audio-react-recorder";

import { uploadFile } from "../api-calls/data-api-call";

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
  AiOutlineSend,
} from "react-icons/ai";

import { Image } from "react-native";

function renderVideo(
  recordBg,
  { status, startRecording, stopRecording, mediaBlob }
) {
  return (
    <div class="fileupload-container">
      <button
        onClick={this.state.isRecording ? stopRecording : startRecording}
        type="button"
        class="fileupload-button"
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
    };
    this.onDrop = this.onDrop.bind(this);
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

  // image uploading
  changePath = async (e) => {
    console.log("change file");

    const file = e.target.files[0];
    if (!file) {
      return;
    }
    // uploading to s3 bucket

    let user_id = localStorage.getItem("_id");

    // upload video
    console.log("submit video to s3 bucket");
    try {
      const upload_time = Date.now().toString();
      const filename =
        file.name.split(".")[0] +
        "_" +
        upload_time +
        "." +
        file.name.split(".")[1];
      console.log(filename);
      console.log(file);
      const filepath =
        "2racewithmePWA/public/" +
        file.type.split("/")[0] +
        "s/" +
        user_id +
        "/";
      const res = await uploadFile(file.type, filename, filepath, file);
      console.log(res);
      if (res) {
        alert("upload file success!");
      } else {
        alert("upload file fail, please upload again!");
      }
    } catch (e) {
      console.log(e);
    }

    // preview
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
          onChange={this.changePath}
          ref={(ref) => (this.upload = ref)}
          style={{ display: "none" }}
        />

        <div
          // className="container pt-2 pb-2 col-md-7"
          style={{
            // border: "2px solid #808080",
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
            class="fileupload-container"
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
              source={{ uri: "/asset/resident.jpeg" }}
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
              // border: "2px solid #808080",
              height: "calc(100vh - 240px)",
              overflow: "auto",
            }}
          >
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

            <div className="container p-2 chat-bg col-md-8 col-sm-12 col-xs-12">
              <MessageList
                className="message-list"
                lockable={true}
                toBottomHeight={"100%"}
                dataSource={this.state.msgListComponentData}
              />
            </div>
          </div>

          <div
            // className="container p-1"
            style={{
              height: "auto",
              width: "100vw",
              // border: "2px solid #808080",
              position: "fixed",
              bottom: 0,
            }}
          >
            <div className="row">
              <table className="col-md-12 p-2">
                <tr>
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
                          border: "1px solid black",
                          width: "calc(100vw - 225px)",
                          resize: "none",
                          marginLeft: "15px",
                          borderRadius: "20px",
                        }}
                      ></textarea>
                    </div>
                  </td>
                  <td>
                    {" "}
                    <ImageUploader
                      onChange={async (pictureFiles, pictureDataURLs) => {
                        /* upload image to s3 bucket */
                        console.log("upload images to s3 bucket");
                        if (pictureFiles.length <= 0) {
                          alert("please upload image before submit");
                          return;
                        }
                        console.log(pictureFiles);
                        let user_id = localStorage.getItem("_id");

                        // upload images by loop over all pictures
                        let res = null;
                        try {
                          const picture = pictureFiles[0];

                          console.log("picture", picture);

                          const upload_time = Date.now().toString();
                          const filename =
                            picture.name.split(".")[0] +
                            "_" +
                            upload_time +
                            "." +
                            picture.name.split(".")[1];
                          console.log("filename:", filename);
                          res = await uploadFile(
                            picture.type,
                            filename,
                            "2racewithmePWA/public/images/" + user_id + "/",
                            picture
                          );

                          console.log("res", res);
                        } catch (e) {
                          console.log(e);
                        }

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
                      buttonText={<AiFillCamera size={40} color={"#2B8D8D"} />}
                      className="fileupload-container"
                      fileContainerStyle={{ all: "initial" }}
                      labelStyles={{ all: "initial" }}
                      errorStyle={{ all: "initial" }}
                      buttonStyles={{ all: "initial" }}
                      buttonClassName="fileupload-button"
                    />
                  </td>
                  <td>
                    <div class="fileupload-container">
                      <button
                        onClick={() => {
                          this.upload.click();
                        }}
                        type="button"
                        class="fileupload-button "
                      >
                        <AiFillVideoCamera size={40} color={"#2B8D8D"} />
                      </button>
                    </div>
                  </td>
                  <td>
                    <div class="fileupload-container">
                      <button
                        onClick={
                          this.state.isRecording ? this.stop : this.start
                        }
                        type="button"
                        class="fileupload-button "
                        style={{ background: recordBg }}
                      >
                        <AiFillAudio size={40} color={"#2B8D8D"} />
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
                  <td>
                    <div class="fileupload-container">
                      <button
                        type="button"
                        class="fileupload-button"
                        onClick={this.onSendClickPublish}
                        style={{
                          marginRight: "15px",
                          background: "green",
                          padding: "5px",
                        }}
                      >
                        <AiOutlineSend size={35} color={"white"} />
                      </button>
                    </div>
                  </td>
                </tr>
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