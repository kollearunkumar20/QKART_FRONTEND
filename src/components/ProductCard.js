import { AddShoppingCartOutlined } from "@mui/icons-material";
import {
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Rating,
  Typography,
} from "@mui/material";
import React from "react";
import { useSnackbar } from "notistack";
import "./ProductCard.css";

const ProductCard = ({ product, handleAddToCart, isItemInCart }) => {
  const { enqueueSnackbar } = useSnackbar();
  const inCart = isItemInCart(product._id);

  const handleClick = () => {
    if (inCart) {
      enqueueSnackbar("item already in cart. Update it from cart.", {
        variant: "info",
      });
    } else {
      handleAddToCart(product);
      enqueueSnackbar("Item added to cart!", { variant: "success" });
    }
  };

  return (
    <Card className="card">
      <CardMedia
        component="img"
        height="200"
        image={product.image || "/placeholder.png"}
        alt={product.name}
        sx={{ objectFit: "contain" }}
      />
      <CardContent>
        <Typography variant="body1" gutterBottom>
          {product.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          ${product.cost}
        </Typography>
        <Rating
          name="read-only"
          value={product.rating}
          readOnly
          size="small"
          sx={{ marginTop: 1 }}
        />
      </CardContent>
      <CardActions>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          startIcon={<AddShoppingCartOutlined />}
          onClick={handleClick}
        >
          Add to Cart
        </Button>
      </CardActions>
    </Card>
  );
};

export default ProductCard;
