import React from "react";
import { Box, Button, TextField } from "@mui/material";

const AddNewAddressView = ({ newAddress, handleChange, handleAdd, handleCancel }) => {
  return (
    <Box display="flex" flexDirection="column" gap="1rem" padding="1rem" border="1px solid #ccc">
      <TextField
        placeholder="Enter your complete address"
        value={newAddress}
        onChange={(e) => handleChange(e.target.value)}
        multiline
        rows={3}
      />
      <Box display="flex" justifyContent="flex-end" gap="1rem">
        <Button variant="outlined" color="secondary" onClick={handleCancel}>
          Cancel
        </Button>
        <Button variant="contained" color="primary" onClick={handleAdd}>
          Add
        </Button>
      </Box>
    </Box>
  );
};

export default AddNewAddressView;
