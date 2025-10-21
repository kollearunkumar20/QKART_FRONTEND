import React, { useEffect, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { useLocation, useHistory } from "react-router-dom";
import axios from "axios";
import { useSnackbar } from "notistack";
import Cart, { getTotalCartValue, generateCartItemsFrom } from "./Cart";
import AddNewAddressView from "./AddNewAddressView";
import { config } from "../App";
import "./Checkout.css";

const Checkout = () => {
  const location = useLocation();
  const history = useHistory();
  const { enqueueSnackbar } = useSnackbar();

  // Local state
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState("");
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [walletBalance, setWalletBalance] = useState(
    parseInt(localStorage.getItem("balance")) || 0
  );
  const [cartItems, setCartItems] = useState([]);

  // Fetch products, cart, and address data
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");

      try {
        const [productsRes, cartRes, addressRes] = await Promise.all([
          axios.get(`${config.endpoint}/products`),
          axios.get(`${config.endpoint}/cart`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get(`${config.endpoint}/user/addresses`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const productsData = productsRes.data;
        const cartData = cartRes.data;
        const addressData = addressRes.data;

        // Merge cart items with product details
        const mappedCartItems = generateCartItemsFrom(cartData, productsData);

        setAddresses(addressData);
        setCartItems(mappedCartItems);
      } catch (err) {
        enqueueSnackbar("Could not fetch products. Check the backend.", {
          variant: "error",
        });
      }
    };

    fetchData();
  }, [enqueueSnackbar]);

  const orderTotal = getTotalCartValue(cartItems);

  // Add new address
  const addAddress = async () => {
    const trimmedAddress = newAddress.trim();
    if (!trimmedAddress) return;

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${config.endpoint}/user/addresses`,
        { address: trimmedAddress },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAddresses(res.data);
      setNewAddress("");
      setShowAddAddress(false);
      enqueueSnackbar("Address added successfully!", { variant: "success" });
    } catch {
      enqueueSnackbar("Could not add address. Check the backend.", {
        variant: "error",
      });
    }
  };

  // Delete an existing address
  const deleteAddress = async (addressId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete(
        `${config.endpoint}/user/addresses/${addressId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAddresses(res.data);
      if (selectedAddressId === addressId) setSelectedAddressId(null);
      enqueueSnackbar("Address deleted successfully!", { variant: "success" });
    } catch {
      enqueueSnackbar("Could not delete address. Check the backend.", {
        variant: "error",
      });
    }
  };

  // Validate inputs before placing an order
  const validateRequest = () => {
    if (addresses.length === 0) {
      enqueueSnackbar("Please add a new address before proceeding", {
        variant: "error",
      });
      return false;
    }

    if (!selectedAddressId) {
      enqueueSnackbar("Select one shipping address", {
        variant: "error",
      });
      return false;
    }

    const orderTotal = getTotalCartValue(cartItems);
    const walletBalance = parseInt(localStorage.getItem("balance"));
    if (orderTotal > walletBalance) {
      enqueueSnackbar("You do not have enough balance in wallet", {
        variant: "error",
      });
      return false;
    }

    return true;
  };

  // Perform checkout API call
  const performCheckout = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${config.endpoint}/cart/checkout`,
        { addressId: selectedAddressId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.status === 200) {
        const newBalance = walletBalance - orderTotal;
        setWalletBalance(newBalance);
        localStorage.setItem("balance", newBalance);
        enqueueSnackbar("Order placed successfully!", { variant: "success" });
        history.push("/thanks");
      }
    } catch {
      enqueueSnackbar("Could not place order. Check the backend.", {
        variant: "error",
      });
    }
  };

  const handlePlaceOrder = () => {
    if (validateRequest()) performCheckout();
  };

  return (
    <Box className="checkout-container">
      {/* LEFT SECTION: Shipping & Payment */}
      <Box className="checkout-left">
        {/* Shipping Address */}
        <Typography variant="h5" fontWeight="600" mb={1}>
          Shipping
        </Typography>
        <Typography color="textSecondary" mb={2}>
          Select or add a shipping address for delivery.
        </Typography>

        {/* Address List */}
        {addresses.length > 0 ? (
          addresses.map((addr) => (
            <Box
              key={addr._id}
              className={`address-box ${
                selectedAddressId === addr._id ? "selected" : "not-selected"
              }`}
              onClick={() => setSelectedAddressId(addr._id)}
            >
              <Typography>{addr.address}</Typography>
              <Button
                size="small"
                color="error"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteAddress(addr._id);
                }}
              >
                Delete
              </Button>
            </Box>
          ))
        ) : (
          <Typography color="textSecondary" mb={2}>
            No addresses added yet.
          </Typography>
        )}

        {/* Add New Address View */}
        {showAddAddress ? (
          <AddNewAddressView
            newAddress={newAddress}
            handleChange={setNewAddress}
            handleAdd={addAddress}
            handleCancel={() => setShowAddAddress(false)}
          />
        ) : (
          <Button
            variant="contained"
            color="success"
            onClick={() => setShowAddAddress(true)}
            className="add-address-btn"
          >
            Add new address
          </Button>
        )}

        {/* Payment Section */}
        <Typography variant="h5" mt={4} fontWeight="600" mb={1}>
          Payment
        </Typography>
        <Typography color="textSecondary" mb={1}>
          Payment Method
        </Typography>
        <Typography>
          Wallet
          <br />
          Pay ${orderTotal} of available ${walletBalance}
        </Typography>

        <Button
          variant="contained"
          color="success"
          sx={{ mt: 2 }}
          disabled={orderTotal === 0 || addresses.length === 0}
          onClick={handlePlaceOrder}
        >
          PLACE ORDER
        </Button>
      </Box>

      {/* RIGHT SECTION: Order Summary */}
      <Box className="checkout-right">
        <Cart items={cartItems} isReadOnly={true} />
      </Box>
    </Box>
  );
};

export default Checkout;
