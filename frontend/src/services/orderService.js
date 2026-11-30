import api from "./api";

export const createOrder = async (
  orderData
) => {
  const token =
    localStorage.getItem("token");

  const response = await api.post(
    "/orders",
    orderData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const getMyOrders =
  async () => {
    const token =
      localStorage.getItem("token");

    const response =
      await api.get(
        "/orders/my-orders",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const getIncomingOrders =
  async () => {
    const token =
      localStorage.getItem("token");

    const response =
      await api.get(
        "/orders/incoming",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const updateOrderStatus =
  async (id, status) => {
    const token =
      localStorage.getItem("token");

    const response =
      await api.put(
        `/orders/${id}/status`,
        {
          order_status: status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const getOrderDetails =
  async (orderId) => {
    const token =
      localStorage.getItem("token");

    const response =
      await api.get(
        `/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };