import axios from "axios"
import { getApiUrl } from "./api-config"

const api = axios.create({
  baseURL: getApiUrl(),
})

export default api
