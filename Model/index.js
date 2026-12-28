const User = require("./User.Model");
const Address = require("./Address.Model");
const Product = require("./Product.Model");
const ProductVariant = require("./ProductVariant.Model");
const ProductImage = require("./ProductImage.Model");
const ProductVideo = require("./ProductVideo.Model");
const Category = require("./Category.Model");
const Brand = require("./Brand.Model");
const Collection = require("./Collection.Model");
const Inventory = require("./Inventory.Model");
const Cart = require("./Cart.Model");
const CartItem = require("./CartItem.Model");
const Wishlist = require("./Wishlist.Model");
const Coupon = require("./Coupon.Model");
const Order = require("./Order.Model");
const OrderItem = require("./OrderItem.Model");
const Payment = require("./Payment.Model");
const Shipping = require("./Shipping.Model");
const Review = require("./Review.Model");
const Return = require("./Return.Model");
const Notification = require("./Notification.Model");
const PasswordResetOTP = require("./PasswordResetOTP.Model");
const StoreContent = require("./StoreContent.Model");
// ================================
// USER RELATIONS
// ================================

User.hasMany(Address, {
  foreignKey: "userId",
  as: "addresses",
});

Address.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

User.hasOne(Cart, {
  foreignKey: "userId",
  as: "cart",
});

Cart.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

User.hasMany(Wishlist, {
  foreignKey: "userId",
  as: "wishlists",
});

Wishlist.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

User.hasMany(Order, {
  foreignKey: "userId",
  as: "orders",
});

Order.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

User.hasMany(Review, {
  foreignKey: "userId",
  as: "reviews",
});

Review.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

User.hasMany(Notification, {
  foreignKey: "userId",
  as: "notifications",
});

Notification.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

User.hasMany(Return, {
  foreignKey: "userId",
  as: "returns",
});

Return.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

User.hasMany(PasswordResetOTP, {
  foreignKey: "userId",
  as: "passwordResetOTPs",
});

PasswordResetOTP.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

// ================================
// SUPPLIER RELATIONS
// ================================

User.hasMany(Product, {
  foreignKey: "supplierId",
  as: "supplierProducts",
});

Product.belongsTo(User, {
  foreignKey: "supplierId",
  as: "supplier",
});

User.hasMany(OrderItem, {
  foreignKey: "supplierId",
  as: "supplierOrderItems",
});

OrderItem.belongsTo(User, {
  foreignKey: "supplierId",
  as: "supplier",
});

// Inventory supplier relation removed
// Supplier information can be accessed through Product.

// ================================
// ADDRESS RELATIONS
// ================================

Address.hasMany(Order, {
  foreignKey: "addressId",
});

Order.belongsTo(Address, {
  foreignKey: "addressId",
});

// ================================
// CATEGORY RELATIONS
// ================================

Category.hasMany(Product, {
  foreignKey: "categoryId",
});

Product.belongsTo(Category, {
  foreignKey: "categoryId",
});

Category.hasMany(Category, {
  foreignKey: "parentId",
  as: "subCategories",
});

Category.belongsTo(Category, {
  foreignKey: "parentId",
  as: "parentCategory",
});

// ================================
// BRAND RELATIONS
// ================================

Brand.hasMany(Product, {
  foreignKey: "brandId",
});

Product.belongsTo(Brand, {
  foreignKey: "brandId",
});

// ================================
// COLLECTION RELATIONS
// ================================

Collection.hasMany(Product, {
  foreignKey: "collectionId",
});

Product.belongsTo(Collection, {
  foreignKey: "collectionId",
});



Product.hasMany(ProductVariant, {
  foreignKey: "productId",
});

ProductVariant.belongsTo(Product, {
  foreignKey: "productId",
});

Product.hasMany(ProductImage, {
  foreignKey: "productId",
});

ProductImage.belongsTo(Product, {
  foreignKey: "productId",
});

ProductVariant.hasMany(ProductImage, {
  foreignKey: "variantId",
});

ProductImage.belongsTo(ProductVariant, {
  foreignKey: "variantId",
});


Product.hasMany(Inventory, {
  foreignKey: "productId",
});

Inventory.belongsTo(Product, {
  foreignKey: "productId",
});

ProductVariant.hasMany(Inventory, {
  foreignKey: "variantId",
});

Inventory.belongsTo(ProductVariant, {
  foreignKey: "variantId",
});

Product.hasMany(ProductVideo, {
  foreignKey: "productId",
});

ProductVideo.belongsTo(Product, {
  foreignKey: "productId",
});

ProductVariant.hasMany(ProductVideo, {
  foreignKey: "variantId",
});

ProductVideo.belongsTo(ProductVariant, {
  foreignKey: "variantId",
});


Cart.hasMany(CartItem, {
  foreignKey: "cartId",
});

CartItem.belongsTo(Cart, {
  foreignKey: "cartId",
});

Product.hasMany(CartItem, {
  foreignKey: "productId",
});

CartItem.belongsTo(Product, {
  foreignKey: "productId",
});

ProductVariant.hasMany(CartItem, {
  foreignKey: "variantId",
});

CartItem.belongsTo(ProductVariant, {
  foreignKey: "variantId",
});


Product.hasMany(Wishlist, {
  foreignKey: "productId",
});

Wishlist.belongsTo(Product, {
  foreignKey: "productId",
});

Coupon.hasMany(Order, {
  foreignKey: "couponId",
});

Order.belongsTo(Coupon, {
  foreignKey: "couponId",
});

Order.hasMany(OrderItem, {
  foreignKey: "orderId",
});

OrderItem.belongsTo(Order, {
  foreignKey: "orderId",
});

Product.hasMany(OrderItem, {
  foreignKey: "productId",
});

OrderItem.belongsTo(Product, {
  foreignKey: "productId",
});

ProductVariant.hasMany(OrderItem, {
  foreignKey: "variantId",
});

OrderItem.belongsTo(ProductVariant, {
  foreignKey: "variantId",
});


Order.hasMany(Payment, {
  foreignKey: "orderId",
});

Payment.belongsTo(Order, {
  foreignKey: "orderId",
});

Order.hasMany(Shipping, {
  foreignKey: "orderId",
});

Shipping.belongsTo(Order, {
  foreignKey: "orderId",
});

Product.hasMany(Review, {
  foreignKey: "productId",
});

Review.belongsTo(Product, {
  foreignKey: "productId",
});

Order.hasMany(Return, {
  foreignKey: "orderId",
});

Return.belongsTo(Order, {
  foreignKey: "orderId",
});

OrderItem.hasMany(Return, {
  foreignKey: "orderItemId",
});

Return.belongsTo(OrderItem, {
  foreignKey: "orderItemId",
});


module.exports = {
  User,
  Address,
  Product,
  ProductVariant,
  ProductImage,
  ProductVideo,
  Category,
  Brand,
  Collection,
  Inventory,
  Cart,
  CartItem,
  Wishlist,
  Coupon,
  Order,
  OrderItem,
  Payment,
  Shipping,
  Review,
  Return,
  Notification,
  PasswordResetOTP,
  StoreContent,
};

