import { Navigate } from "react-router-dom";
import { AdminLayout } from "../layouts/admin-layout";

import { createBrowserRouter } from "react-router-dom";
import { StorefrontLayout } from "../layouts/storefront-layout";

import { HomePage } from "../../features/home/pages/home-page";
import { LoginPage } from "../../features/auth/pages/login-page";
import { RegisterPage } from "../../features/auth/pages/register-page";
import { ForgotPasswordPage } from "../../features/auth/pages/forgot-password.page";
import { ResetPasswordPage } from "../../features/auth/pages/reset-password.page";
import { ChangePasswordPage } from "../../features/auth/pages/change-password.page";

import { ProfilePage } from "../../features/customer/pages/profile-page";
import { AddressesPage } from "../../features/customer/pages/address-page";

import { AdminCategoriesPage } from "../../features/categories/pages/admin-categories-page";
import { CategoryBrowsePage } from "../../features/categories/pages/category-browse-page";
import { CategoryDetailPage } from "../../features/categories/pages/category-detail-page";

import { AdminProductsPage } from "../../features/products/pages/admin-products-page";
import AdminCreateProductPage from "../../features/products/pages/admin-create-product-page";
import AdminEditProductPage from "../../features/products/pages/admin-edit-product-page";
import AdminProductVariantsPage from "../../features/products/pages/admin-product-variants-page";
import AdminProductImagesPage from "../../features/products/pages/admin-product-images-page";
import { ProductCatalogPage } from "../../features/products/pages/product-catalog-page";
import { ProductDetailPage } from "../../features/products/pages/product-detail-page";

import { AdminInventoryPage } from "../../features/inventory/pages/admin-inventory-page";
import { CartPage } from "../../features/cart/pages/cart-page";
import { WishlistPage } from "../../features/wishlist/pages/wishlist-page";
import { AdminArtisansPage } from "../../features/artisans/pages/admin-artisans-page";

import { GuestOnly, RequireAuth } from "./route-guards";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <StorefrontLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "categories", element: <CategoryBrowsePage /> },
      { path: "categories/:slug", element: <CategoryDetailPage /> },
      { path: "products", element: <ProductCatalogPage /> },
      { path: "products/:slug", element: <ProductDetailPage /> },

      {
        path: "profile",
        element: (
          <RequireAuth allowedRoles={["CUSTOMER"]}>
            <ProfilePage />
          </RequireAuth>
        ),
      },
      {
        path: "addresses",
        element: (
          <RequireAuth allowedRoles={["CUSTOMER"]}>
            <AddressesPage />
          </RequireAuth>
        ),
      },
      {
        path: "cart",
        element: (
          <RequireAuth allowedRoles={["CUSTOMER"]}>
            <CartPage />
          </RequireAuth>
        ),
      },
      {
        path: "wishlist",
        element: (
          <RequireAuth allowedRoles={["CUSTOMER"]}>
            <WishlistPage />
          </RequireAuth>
        ),
      },
    ],
  },

  {
    path: "/login",
    element: (
      <GuestOnly>
        <LoginPage />
      </GuestOnly>
    ),
  },
  {
    path: "/register",
    element: (
      <GuestOnly>
        <RegisterPage />
      </GuestOnly>
    ),
  },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/reset-password", element: <ResetPasswordPage /> },
  {
    path: "/change-password",
    element: (
      <RequireAuth>
        <ChangePasswordPage />
      </RequireAuth>
    ),
  },

  {
    path: "/admin/categories",
    element: (
      <RequireAuth allowedRoles={["ADMIN", "STAFF"]}>
        <AdminCategoriesPage />
      </RequireAuth>
    ),
  },
  {
    path: "/admin/products",
    element: (
      <RequireAuth allowedRoles={["ADMIN", "STAFF"]}>
        <AdminProductsPage />
      </RequireAuth>
    ),
  },
  {
    path: "/admin/products/new",
    element: (
      <RequireAuth allowedRoles={["ADMIN", "STAFF"]}>
        <AdminCreateProductPage />
      </RequireAuth>
    ),
  },
  {
    path: "/admin/products/:productId/edit",
    element: (
      <RequireAuth allowedRoles={["ADMIN", "STAFF"]}>
        <AdminEditProductPage />
      </RequireAuth>
    ),
  },
  {
    path: "/admin/products/:productId/variants",
    element: (
      <RequireAuth allowedRoles={["ADMIN", "STAFF"]}>
        <AdminProductVariantsPage />
      </RequireAuth>
    ),
  },
  {
    path: "/admin/products/:productId/images",
    element: (
      <RequireAuth allowedRoles={["ADMIN", "STAFF"]}>
        <AdminProductImagesPage />
      </RequireAuth>
    ),
  },
  {
    path: "/admin/inventory",
    element: (
      <RequireAuth allowedRoles={["ADMIN", "STAFF"]}>
        <AdminInventoryPage />
      </RequireAuth>
    ),
  },
  {
    path: "/admin/artisans",
    element: (
      <RequireAuth allowedRoles={["ADMIN", "STAFF"]}>
        <AdminArtisansPage />
      </RequireAuth>
    ),
  },
  {
    path: "/admin",
    element: (
      <RequireAuth allowedRoles={["ADMIN", "STAFF"]}>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="products" replace />,
      },
      {
        path: "categories",
        element: <AdminCategoriesPage />,
      },
      {
        path: "products",
        element: <AdminProductsPage />,
      },
      {
        path: "products/new",
        element: <AdminCreateProductPage />,
      },
      {
        path: "products/:productId/edit",
        element: <AdminEditProductPage />,
      },
      {
        path: "products/:productId/variants",
        element: <AdminProductVariantsPage />,
      },
      {
        path: "products/:productId/images",
        element: <AdminProductImagesPage />,
      },
      {
        path: "inventory",
        element: <AdminInventoryPage />,
      },
      {
        path: "artisans",
        element: <AdminArtisansPage />,
      },
    ],
  },
]);
