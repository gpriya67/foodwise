import { axiosInstance } from "./config.api";


export const sendAiMessage = async (messages, context) => {
  const response = await axiosInstance.post("/ai/chat", { messages, context });
  return response.data;
};

export const getAiStatus = async () => {
  const response = await axiosInstance.get("/ai/status");
  return response.data;
};


export const updateAiSettings = async (model) => {
  const response = await axiosInstance.put("/ai/settings", { model });
  return response.data;
};