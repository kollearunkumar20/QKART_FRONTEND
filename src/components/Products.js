import { Search } from "@mui/icons-material";
import {
  Box,
  CircularProgress,
  Grid,
  InputAdornment,
  TextField,
} from "@mui/material";
import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { useSnackbar } from "notistack";
import { config } from "../App";
import Header from "./Header";
import Footer from "./Footer";
import ProductCard from "./ProductCard";
import Cart, { generateCartItemsFrom } from "./Cart";
import "./Products.css";

const Products = () => {
  const { enqueueSnackbar } = useSnackbar();

  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const debounceTimeout = useRef(null);

  // Fetch all products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${config.endpoint}/products`);
      setProducts(response.data);
      setFilteredProducts(response.data);
    } catch (e) {
      enqueueSnackbar("Could not fetch products. Check the backend.", {
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch cart if logged in
  const fetchCart = async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${config.endpoint}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const fullCartItems = generateCartItemsFrom(response.data, products);
      setCartItems(fullCartItems);
    } catch (e) {
      enqueueSnackbar("Could not fetch cart. Check the backend.", {
        variant: "error",
      });
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length > 0 && token) fetchCart();
  }, [products, token]);

  // --- Custom debounce search ---
  const debounceSearch = (event) => {
    const value = event.target.value;

    // Clear previous timer
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    // Set new timer
    debounceTimeout.current = setTimeout(() => {
      performSearch(value);
    }, 500); // 500ms debounce
  };

  const performSearch = async (value) => {
    if (!value) {
      setFilteredProducts(products); // show all if empty
      return;
    }
    try {
      const response = await axios.get(
        `${config.endpoint}/products/search?value=${value}`
      );
      setFilteredProducts(response.data);
    } catch (error) {
      setFilteredProducts([]);
    }
  };

  // Handle cart quantity updates
  const handleQuantity = async (productId, qty) => {
    if (!token) {
      enqueueSnackbar("Login to add items to the cart", { variant: "warning" });
      return;
    }
  
    if (qty < 0) qty = 0;
  
    // Optimistic UI update
    setCartItems((prevItems) => {
      const found = prevItems.find((item) => item.productId === productId);
      if (found) {
        if (qty === 0)
          return prevItems.filter((item) => item.productId !== productId);
        return prevItems.map((item) =>
          item.productId === productId ? { ...item, qty } : item
        );
      } else {
        const product = products.find((p) => p._id === productId);
        if (!product) return prevItems;
        return [...prevItems, { ...product, productId: product._id, qty }];
      }
    });
  
    try {
      // ✅ Tests expect POST with qty: 0 instead of DELETE
      await axios.post(
        `${config.endpoint}/cart`,
        { productId, qty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      enqueueSnackbar("Could not update cart", { variant: "error" });
    }
  };
    

  return (
    <div>
      {/* Header */}
      <Header>
        <TextField
          className="search-desktop"
          size="small"
          placeholder="Search for items/categories"
          onChange={debounceSearch}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Search color="primary" />
              </InputAdornment>
            ),
          }}
        />
      </Header>

      {/* Mobile search */}
      <TextField
        className="search-mobile"
        size="small"
        fullWidth
        placeholder="Search for items/categories"
        onChange={debounceSearch}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <Search color="primary" />
            </InputAdornment>
          ),
        }}
      />

      {/* Hero section */}
      <Box className="hero">
        <p className="hero-heading">
          India’s <span className="hero-highlight">FASTEST DELIVERY</span> to
          your doorstep
        </p>
      </Box>

      {/* Main content */}
      <Box className="main-content">
        {/* Product listing */}
        <Box className="product-section">
          {loading ? (
            <Box className="loading">
              <CircularProgress />
              <p>Loading Products...</p>
            </Box>
          ) : filteredProducts.length > 0 ? (
            <Grid container spacing={2}>
              {filteredProducts.map((product) => (
                <Grid item key={product._id} xs={6} sm={4} md={3}>
                  <ProductCard
                    product={product}
                    handleAddToCart={(p) => handleQuantity(p._id, 1)}
                    isItemInCart={(id) =>
                      cartItems.some((item) => item.productId === id)
                    }
                  />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Box className="no-products">No Products Found</Box>
          )}
        </Box>

        {/* Cart */}
        {token && (
          <Box className="cart-section">
            <Cart
              items={cartItems}
              handleQuantity={handleQuantity}
              products={products}
            />
          </Box>
        )}
      </Box>

      <Footer />
    </div>
  );
};

export default Products;
