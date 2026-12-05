import { toast, type TypeOptions } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const customToast = (message: string, type: TypeOptions = "default"): void => {
    toast(message, { type });
};
