import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Функция для отправки результатов расчета на сервер
export const saveCalculation = (data) => {
  return API.post("/calculate", data);
};

// Функция для получения списка расчетов
export const getCalculations = () => {
  return API.get("/calculate");
};

// Функция для получения одного расчета
export const getCalculation = (id) => {
  return API.get(`/calculate/${id}`);
};

// Функция для удаления расчета
export const deleteCalculation = (id) => {
  return API.delete(`/calculate/${id}`);
};

// Функция для получения всей фурнитуры с фото
export const getFittings = () => {
  return API.get("/fittings");
};

// Функция для получения одной фурнитуры
export const getFitting = (id) => {
  return API.get(`/fittings/${id}`);
};

export default API;
