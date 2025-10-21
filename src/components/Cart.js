import {
  AddOutlined,
  RemoveCircleOutlineOutlined,
  ShoppingCart,
  ShoppingCartOutlined,
} from "@mui/icons-material";
import { Box, Button, Stack, Typography } from "@mui/material";
import React from "react";
import { useHistory } from "react-router-dom";
import "./Cart.css";

// Merge cartData with productsData to return complete cart items
export const generateCartItemsFrom = (cartData = [], productsData = []) => {
  if (!cartData.length) return [];

  return cartData
    .map(({ productId, qty }) => {
      const product = productsData.find((p) => p._id === productId);
      return product ? { ...product, qty, productId } : null;
    })
    .filter(Boolean);
};

// Calculate total cart value
export const getTotalCartValue = (items = []) => {
  return items.reduce((total, item) => total + item.cost * item.qty, 0);
};

// Calculate total item count in the cart
export const getTotalItems = (items = []) => {
  return items.reduce((sum, item) => sum + item.qty, 0);
};

// Component to handle quantity display and updates
const ItemQuantity = ({ value, handleAdd, handleDelete, isReadOnly }) => {
  if (isReadOnly) {
    // Show only quantity label in readonly mode
    return (
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        Qty
      </Typography>
    );
  }

  // Show add/remove buttons in editable mode
  return (
    <Stack direction="row" alignItems="center">
      <Button size="small" onClick={handleAdd} data-testid="AddOutlinedIcon">
        <AddOutlined />
      </Button>
      <Box padding="0.5rem" data-testid="item-qty">
        {value}
      </Box>
      <Button size="small" onClick={handleDelete} data-testid="RemoveOutlinedIcon">
        <RemoveCircleOutlineOutlined />
      </Button>
    </Stack>
  );
};

// Main Cart component
const Cart = ({ items = [], handleQuantity, products = [], isReadOnly = false }) => {
  const history = useHistory();

  // Filter out invalid or empty items
  const activeItems = items.filter((item) => item.qty > 0);

  // Show empty cart view if no items
  if (!activeItems.length) {
    return (
      <Box className="cart empty">
        <ShoppingCartOutlined className="empty-cart-icon" />
        <Box color="#aaa" textAlign="center" mt={1}>
          Cart is empty. Add items to checkout.
        </Box>
      </Box>
    );
  }

  const totalValue = getTotalCartValue(activeItems);
  const totalItems = getTotalItems(activeItems);

  return (
    <Box className="cart filled">
      {activeItems.map((item) => (
        <Box
          key={item.productId}
          display="flex"
          alignItems="flex-start"
          padding="1rem"
          className="cart-row"
        >
          {/* Product image */}
          <Box className="image-container" width="6rem" height="6rem">
            <img
              src={item.image}
              alt={item.name}
              width="100%"
              height="100%"
              style={{ objectFit: "contain" }}
            />
          </Box>

          {/* Product details and quantity controls */}
          <Box
            display="flex"
            flexDirection="column"
            justifyContent="space-between"
            height="6rem"
            paddingX="1rem"
            flex="1"
          >
            <div className="cart-item-name">{item.name}</div>

            <Box display="flex" justifyContent="space-between" alignItems="center">
              <ItemQuantity
                value={item.qty}
                handleAdd={() => handleQuantity(item.productId, item.qty + 1)}
                handleDelete={() => handleQuantity(item.productId, item.qty - 1)}
                isReadOnly={isReadOnly}
              />
              <Box padding="0.5rem" fontWeight="700">
                ${item.cost}
              </Box>
            </Box>
          </Box>
        </Box>
      ))}

      {/* Order summary for readonly mode */}
      {isReadOnly && (
        <Box padding="1rem" mt={1} borderTop="1px solid #ddd">
          <Typography variant="h6" gutterBottom>
            Order Details
          </Typography>

          <Box display="flex" justifyContent="space-between">
            <Typography>Total Items:</Typography>
            <Typography>{totalItems}</Typography>
          </Box>
          <Box display="flex" justifyContent="space-between">
            <Typography>Total Price:</Typography>
            <Typography>${totalValue}</Typography>
          </Box>
        </Box>
      )}

      {/* Show total and checkout only if cart is editable */}
      {!isReadOnly && (
        <>
          <Box
            padding="1rem"
            display="flex"
            justifyContent="space-between"
            fontWeight="700"
            fontSize="1.2rem"
            className="cart-total"
          >
            <Box>Order Total</Box>
            <Box data-testid="cart-total">${totalValue}</Box>
          </Box>

          {/* Checkout button */}
          <Box display="flex" justifyContent="flex-end" padding="1rem">
            <Button
              color="primary"
              variant="contained"
              startIcon={<ShoppingCart />}
              onClick={() => {
                history.push("/checkout", { cartItems: activeItems });
              }}
              data-testid="checkout-button"
            >
              Checkout
            </Button>
          </Box>
        </>
      )}
    </Box>
  );
};

export default Cart;
