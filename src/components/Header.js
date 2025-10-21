import React from "react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Avatar, Button, Stack, Box } from "@mui/material";
import { useHistory, useLocation } from "react-router-dom";
import "./Header.css";

const Header = ({ hasHiddenAuthButtons, children }) => {
  const history = useHistory();
  const location = useLocation();

  const isLoggedIn = !!localStorage.getItem("username");
  const username = localStorage.getItem("username");

  const handleLogout = () => {
    localStorage.clear();
    history.push("/");
  };

  return (
    <Box className="header">
      <Box className="header-title">
        <img src="logo_light.svg" alt="QKart-icon" />
      </Box>

      {children && <Box className="header-children">{children}</Box>}

      {hasHiddenAuthButtons ? (
        <Button
          className="explore-button"
          startIcon={<ArrowBackIcon />}
          variant="text"
          onClick={() => history.push("/")}
        >
          Back to explore
        </Button>
      ) : isLoggedIn ? (
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar alt={username} src="avatar.png" />
          <span>{username}</span>
          <Button variant="text" onClick={handleLogout}>
            LOGOUT
          </Button>
        </Stack>
      ) : (
        <Stack direction="row" spacing={2}>
          <Button variant="text" onClick={() => history.push("/login")}>
            LOGIN
          </Button>
          <Button variant="text" onClick={() => history.push("/register")}>
            REGISTER
          </Button>
        </Stack>
      )}
    </Box>
  );
};

export default Header;
