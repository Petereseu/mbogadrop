import api from "./api";

export const getMamaMbogas = async (location) => {
  const response = await api.get(
    `/mama-mbogas/${encodeURIComponent(location)}`
  );

  return response.data;
};
