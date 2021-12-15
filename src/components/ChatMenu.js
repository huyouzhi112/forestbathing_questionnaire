import React, { Component } from "react";
import "./style.css";
import { Button } from "react-chat-elements";
import { Link } from "react-router-dom";
import { Redirect } from "react-router-dom";

export class ChatMenu extends Component {
  constructor(props) {
    window.addEventListener("beforeunload", (ev) => {
      ev.preventDefault();
      return (ev.returnValue = this.onUnload());
    });

    super(props);

    this.state = {
      residents: ["resident", "resident2"],
      selectedResident: null,
    };
  }

  directToOnlyResident = () => {
    if (this.state.residents.length == 1) {
      console.log(123);
      return <Redirect to={"/Chat/" + this.state.residents[0]} />;
    }
  };

  handleChange = (e) => {
    this.setState({ selectedResident: e.target.value });
  };

  getResidents() {
    let residents = this.state.residents;
    let residentOptions = residents.map((x) => <option>{x}</option>);
    residentOptions.unshift(<option></option>);
    return (
      <select value={this.state.selectedResident} onChange={this.handleChange}>
        {residentOptions}
      </select>
    );
  }

  render() {
    let chatLink = "/ChatMenu";
    if (this.state.selectedResident !== null) {
      chatLink = "/Chat/" + this.state.selectedResident;
    }
    return (
      <div>
        {this.directToOnlyResident()}
        Please choose the resident to chat with: <br></br>
        {this.getResidents()}
        <Link to={chatLink}>
          <Button text={"Go!"} />
        </Link>
      </div>
    );
  }
}

export default ChatMenu;