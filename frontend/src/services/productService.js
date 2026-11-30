import api from "./api";

/* ==============================
   PUBLIC PRODUCTS
================================ */

/**
 * Home page products
 */
export const getProducts = async () => {
  const response = await api.get("/products");
  return response.data;
};

/**
 * Products belonging to one Mama Mboga
 */
export const getShopProducts = async (mamaMbogaId) => {
  const response = await api.get(
    `/products/shop/${mamaMbogaId}`
  );

  return response.data;
};

/**
 * Single product
 */
export const getProductById = async (id) => {
  const response = await api.get(
    `/products/${id}`
  );

  return response.data;
};

/* ==============================
   MAMA MBOGA PRODUCTS
================================ */

/**
 * My uploaded products
 */
export const getMyProducts = async () => {
  const token = localStorage.getItem("token");

  const response = await api.get(
    "/products/my-products",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

/**
 * Create product
 */
export const createProduct = async (
  productData
) => {
  const token = localStorage.getItem("token");

  const response = await api.post(
    "/products",
    productData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

/**
 * Update product
 */
export const updateProduct = async (
  id,
  productData
) => {
  const token = localStorage.getItem("token");

  const response = await api.put(
    `/products/${id}`,
    productData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

/**
 * Delete product
 */
export const deleteProduct = async (
  id
) => {
  const token = localStorage.getItem("token");

  const response = await api.delete(
    `/products/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

/**
 * Restock product
 */
export const restockProduct = async (
  id,
  quantity
) => {
  const token = localStorage.getItem("token");

  const response = await api.put(
    `/products/${id}/restock`,
    { quantity },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};