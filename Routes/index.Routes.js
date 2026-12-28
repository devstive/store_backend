const express = require("express");
const router = express.Router();

// Import Routes
const AddressRoutes = require("./Address.Routes");
const AuthRoutes = require("./Auth.Routes");
const BrandRoutes = require("./Brand.Routes");
const CartRoutes = require("./Cart.Routes");
const CartItemRoutes = require("./CartItem.Routes")
const CategoryRoutes = require("./Category.Routes");
const CheckoutRoutes = require("./Checkout.Routes");
const CollectionRoutes = require("./Collection.Routes");
const CouponRoutes = require("./Coupon.Routes");
const InventoryRoutes = require("./Inventory.Routes");
const NotificationRoutes = require("./Notification.Routes");
const OrderRoutes = require("./Order.Routes");
const OrderItemRoutes = require("./OrderItem.Routes");
const PaymentRoutes = require("./Payment.Routes");
const ProductRoutes = require("./Product.Routes");
const ReturnRoutes = require("./Return.Routes");
const ReviewRoutes = require("./Review.Routes");
const ShippingRoutes = require("./Shipping.Routes");
const UserRoutes = require("./User.Routes");
const VariantRoutes = require("./Variant.Routes");
const WishlistRoutes = require("./Wishlist.Routes");
const adminRoutes = require("./Admin.Routes");
const StoreContentRoutes = require("./StoreContent.Routes");
const supplierRoutes = require("./Supplier.Routes")
// Connect Routes
router.use("/addresses", AddressRoutes);
router.use("/auth", AuthRoutes);
router.use("/brands", BrandRoutes);
router.use("/carts", CartRoutes);
router.use("/cart-items", CartItemRoutes);
router.use("/categories", CategoryRoutes);
router.use("/checkout", CheckoutRoutes);
router.use("/collections", CollectionRoutes);
router.use("/coupons", CouponRoutes);
router.use("/inventory", InventoryRoutes);
router.use("/notifications", NotificationRoutes);
router.use("/orders", OrderRoutes);
router.use("/order-items", OrderItemRoutes);
router.use("/payments", PaymentRoutes);
router.use("/products", ProductRoutes);
router.use("/returns", ReturnRoutes);
router.use("/reviews", ReviewRoutes);
router.use("/shipping", ShippingRoutes);
router.use("/users", UserRoutes);
router.use("/variants", VariantRoutes);
router.use("/wishlists", WishlistRoutes);
router.use("/admin", adminRoutes);
router.use("/store-content", StoreContentRoutes);
router.use("/supplier", supplierRoutes);
module.exports = router;
