import React, { useState, useEffect } from "react";
import { Box, Stack, TextField, Button, CircularProgress } from "@mui/material";
import { Link, useHistory } from "react-router-dom";
import { useSnackbar } from "notistack";
import axios from "axios";
import { config } from "../App";
import Header from "./Header";
import Footer from "./Footer";
import "./Login.css";

const Login = () => {
  const { enqueueSnackbar } = useSnackbar();
  const history = useHistory();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) history.push("/");
  }, [history]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateInput = (data) => {
    if (!data.username) {
      enqueueSnackbar("Username is a required field", { variant: "warning" });
      return false;
    }
    if (!data.password) {
      enqueueSnackbar("Password is a required field", { variant: "warning" });
      return false;
    }
    return true;
  };

  const persistLogin = (token, username, balance) => {
    localStorage.setItem("token", token);
    localStorage.setItem("username", username);
    localStorage.setItem("balance", balance);
  };

  const login = async () => {
    if (!validateInput(formData)) return;
    setLoading(true);
    try {
      const response = await axios.post(`${config.endpoint}/auth/login`, formData);
      if (response.status === 201 && response.data.success) {
        const { token, username, balance } = response.data;
        persistLogin(token, username, balance);
        enqueueSnackbar("Logged in successfully", { variant: "success" });
        history.push("/");
      }
    } catch (error) {
      if (error.response && error.response.status === 400) {
        enqueueSnackbar(error.response.data.message, { variant: "error" });
      } else {
        enqueueSnackbar(
          "Something went wrong. Check that the backend is running, reachable and returns valid JSON.",
          { variant: "error" }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box display="flex" flexDirection="column" justifyContent="space-between" minHeight="100vh">
      <Header hasHiddenAuthButtons />
      <Box className="content">
        <Stack spacing={2} className="form">
          <h2 className="title">Login</h2>

          <TextField
            label="Username"
            name="username"
            placeholder="Enter Username"
            variant="outlined"
            fullWidth
            value={formData.username}
            onChange={handleInputChange}
          />

          <TextField
            label="Password"
            name="password"
            type="password"
            placeholder="Enter Password"
            variant="outlined"
            fullWidth
            value={formData.password}
            onChange={handleInputChange}
          />

          <Button variant="contained" color="primary" onClick={login} disabled={loading}>
            {loading ? <CircularProgress size={24} color="inherit" /> : "LOGIN TO QKART"}
          </Button>

          <p className="secondary-action">
            Don’t have an account?{" "}
            <Link className="link" to="/register">
              Register now
            </Link>
          </p>
        </Stack>
      </Box>
      <Footer />
    </Box>
  );
};

export default Login;
