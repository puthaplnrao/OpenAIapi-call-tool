import React, { useState } from "react";
import axios from "axios";

const API_OPTIONS = {
  register: {
    name: "Register",
    url: process.env.REACT_APP_S2S_REGISTRATION_API_URL,
    auth: true,
    payload: {
      data: {
        companyname: "TESTING",
        firstname: "Narasimha",
        lastname: "P",
        email: "nara@gmail.com",
        password: "123",
        mobile: "123456789",
      },
    },
  },
  login: {
    name: "Login",
    url: process.env.REACT_APP_S2S_LOGIN_API_URL,
    auth: true,
    payload: { data: { email: "nara@gmail.com", password: "123" } },
  },
  UpdatePassword: {
    name: "Update Password",
    url: process.env.REACT_APP_S2S_UPDATE_PASSWORD_API_URL,
    auth: true,
    payload: { data: { oldPassword: "123", newPassword: "456" } },
  },
  "test-encryption": {
    name: "Test Encryption",
    url: process.env.REACT_APP_S2S_ENCRYPTION_TEST_API_URL,
    auth: true,
    payload: { data: { email: "nara@gmail.com", password: "123" } },
  },
};

function App() {
  const [token, setToken] = useState("");
  const [jsonInput, setJsonInput] = useState(
    `{\n  "data": { "email": "nara@gmail.com", "password": "123" }\n}`
  );
  const [rawUpdate, setRawUpdate] = useState(
    `{"companyname":"TESTING","firstname":"Narasimha","lastname":"P","email":"nara@gmail.com","password":"123","mobile":"123456789"}`
  );
  const [encryptedData, setEncryptedData] = useState(null);
  const [error, setError] = useState("");
  const [selectedApi, setSelectedApi] = useState("register");
  const [generatedCurl, setGeneratedCurl] = useState("");
  const [generatedCurlTesting, setGeneratedCurlTesting] = useState("");

  const replaceSampleWith = async () => {
    try {
      const parsedMain = JSON.parse(jsonInput);
      const parsedUpdate = JSON.parse(rawUpdate);
      parsedMain.data = parsedUpdate;
      // setJsonInput(JSON.stringify(parsedMain, null, 2));
      setJsonInput(JSON.stringify(parsedMain));
      setError("");
    } catch (err) {
      setError("Invalid JSON in raw update or main input.");
    }
  };

  const generateToken = async () => {
    // alert();

    try {
      const API = process.env.REACT_APP_S2S_TOKEN_API_URL;
      const grant_type = process.env.REACT_APP_S2S_CLIENT_GRANT_TYPE;
      const client_id = process.env.REACT_APP_S2S_CLIENT_ID;
      const client_secret = process.env.REACT_APP_S2S_CLIENT_SECRET;
      const params = new URLSearchParams();
      params.append("grant_type", grant_type);
      params.append("client_id", client_id);
      params.append("client_secret", client_secret);
      const response = await axios.post(API, params);
      setToken(response.data.access_token);
      setError("");
    } catch (err) {
      setError("Failed to generate token.");
    }
  };

  const generateCurlCommand = async (url, encryptedPayload, token) => {
    await generateToken();
    await replaceSampleWith();
    const fortesting = process.env.REACT_APP_S2S_TESTING_HEADER;
    const curl = `curl -X POST ${url} -H "Content-Type: application/json" -H "Authorization: Bearer ${token}" -d '{"data":"${encryptedPayload}"}'`;
    setGeneratedCurl(curl);
    const jsonInputwithstringify = JSON.stringify(jsonInput); //JSON.stringify(jsonInput);
    console.log(jsonInputwithstringify);
    const curlTesting = `curl -X POST ${url} -H "Content-Type: application/json" -H "api-text: ${fortesting}"  -H "Authorization: Bearer ${token}" -d ${jsonInputwithstringify}`;
    setGeneratedCurlTesting(curlTesting);
  };

  const callApi = async () => {
    try {
      const parsedJson = JSON.parse(jsonInput);
      const api = API_OPTIONS[selectedApi];

      const headers = {
        "Content-Type": "application/json",
      };

      if (api.auth && token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await axios.post(
        process.env.REACT_APP_S2S_ENCRYPTION_TEST_API_URL,
        parsedJson,
        { headers }
      );

      const enc = response.data.encrypted || "";
      setEncryptedData(enc);

      generateCurlCommand(api.url, enc, token);
      setError("");
    } catch (err) {
      setError("Invalid JSON or API error.");
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>API Tester with Encryption</h1>

      <button onClick={generateToken} style={{ padding: "0.5rem 1rem" }}>
        Generate Token
      </button>
      {token && (
        <p>
          <strong>Access Token:</strong> {token}
        </p>
      )}

      <h3>Select API</h3>
      <select
        value={selectedApi}
        onChange={(e) => {
          console.log(e.target.value);
          const tmmp_payload = API_OPTIONS[e.target.value];
          console.log("tmmp_payload : ", tmmp_payload);
          setSelectedApi(e.target.value);
        }}
        style={{ padding: "0.5rem", marginBottom: "1rem" }}
      >
        {Object.entries(API_OPTIONS).map(([key, val]) => (
          <option key={key} value={key}>
            {val.name}
          </option>
        ))}
      </select>

      <h3>Request Payload (JSON)</h3>
      <textarea
        value={jsonInput}
        onChange={(e) => setJsonInput(e.target.value)}
        rows={10}
        cols={80}
        style={{ width: "100%", padding: "1rem", fontFamily: "monospace" }}
        readOnly
      />

      <h3>Raw Update for "sample" (JSON)</h3>
      <textarea
        value={rawUpdate}
        onChange={(e) => setRawUpdate(e.target.value)}
        rows={5}
        cols={80}
        style={{ width: "100%", padding: "1rem", fontFamily: "monospace" }}
      />

      <button
        onClick={replaceSampleWith}
        style={{ marginTop: "1rem", padding: "0.5rem 1rem" }}
      >
        Replace Sample in Payload
      </button>

      <br />
      <button
        onClick={callApi}
        style={{ marginTop: "1rem", padding: "0.5rem 1rem" }}
      >
        Call API & Generate Curl
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {encryptedData && (
        <div style={{ marginTop: "2rem" }}>
          <h3>Encrypted Data:</h3>
          <textarea
            value={encryptedData}
            rows={5}
            cols={80}
            style={{ width: "100%", padding: "1rem", fontFamily: "monospace" }}
            readOnly
          />

          <h3>Generated Curl Command:</h3>
          <textarea
            value={generatedCurl}
            rows={4}
            cols={80}
            style={{ width: "100%", padding: "1rem", fontFamily: "monospace" }}
            readOnly
          />

          <h3>Generated Curl Command (Testing):</h3>
          <textarea
            value={generatedCurlTesting}
            rows={4}
            cols={80}
            style={{ width: "100%", padding: "1rem", fontFamily: "monospace" }}
            readOnly
          />
        </div>
      )}
    </div>
  );
}

export default App;
