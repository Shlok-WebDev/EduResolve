import React, { useState } from "react";

export default function Textform(props) {
  const handleupclick = () => {
    // console.log("Uppercase was clicked" + text);
    let newtext = text.toUpperCase();
    setText(newtext);
    props.showAlert("Converted to Uppercase!", "success");
  };

  const handledownclick = () => {
    // console.log("Lowercase was clicked" + text);
    let newtext = text.toLowerCase();
    setText(newtext);
    props.showAlert("Converted to Lowercase!", "success");
  };

  const handleonchange = (event) => {
    setText(event.target.value);
  };

  const handleCopy = () => {
    var text = document.getElementById("mybox");
    text.select();
    navigator.clipboard.writeText(text.value);
    props.showAlert("Copied to clipboard!", "success");
  };

  const handleExtraSpaces = () => {
    let newText = text.split(/[ ]+/);
    setText(newText.join(" "));
    props.showAlert("Extra spaces removed!", "success");
  }
  const [text, setText] = useState("");
  // setText('new text');
  return (
    <>
      <div className="container">
        <h1>{props.heading}</h1>
        <div className="mb-3">
          <textarea
            className="form-control"
            value={text}
            onChange={handleonchange}
            id="mybox"
            rows="8"
          ></textarea>
        </div>
        <button
          className="btn btn-primary  mx-2"
          type="button"
          onClick={handleupclick}
        >
          Convert to Uppercase
        </button>
        <button
          className="btn btn-secondary mx-2"
          type="button"
          onClick={handledownclick}
        >
          Convert to Lowercase
        </button>
        <button
          className="btn btn-secondary mx-2"
          type="button"
          onClick={handleCopy}
        >
          Copy Text
        </button>
        <button
          className="btn btn-secondary mx-2"
          type="button"
          onClick={handleExtraSpaces}
        >
          Remove Extra Spaces
        </button>
      </div>
      <div className="container my-3">
        <h2>Your Text Summary</h2>
        <p>
          {text.split(" ").length} words and {text.length} characters
        </p>
        <p>{0.008 * text.split(" ").length} minutes to read</p>
        <h2>Preview</h2>
        <p>
          {text.length > 0
            ? text
            : "Enter text in the textbox above to preview it here."}
        </p>
      </div>
    </>
  );
}
