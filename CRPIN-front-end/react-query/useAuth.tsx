import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../lib/apiCall";

const auth = authApi();
export const authHooks = ()=>{
  const queryClient = useQueryClient();

  return{
  useForgotPassword: () => {
    return useMutation({
      mutationFn: auth.forgotPassword,
      onSuccess: (data) => {
        console.log("ResetPassword Success", data);
        queryClient.invalidateQueries({ queryKey: ["admin"] });
      },
      onError: (error) => {
        console.error("ResetPassword error:", error.message);
      },
    });
  },

  useResetPassword: () => {
  
    return useMutation({
      mutationFn: auth.resetPassword,
      onSuccess: (data) => {
        console.log("reset success", data);
        queryClient.invalidateQueries({ queryKey: ["admin"] });
      },
      onError: (error) => {
        console.log("ResetPassword error:", error.message);
      },
    });
  },

  useLogin: () => {

    return useMutation({
      mutationFn: auth.login,
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ["token"] });
      },
      onError: (error) => {
        console.log("ResetPassword error:", error);
      },
    });
  },

  useTokenDecodeAuto: () => {
    return useQuery({
      queryKey: ["token"],
      queryFn: auth.fetchDecodedToken,
      retry: false,
    });
  },

  useLogout: () => {
    return useMutation({
      mutationFn: auth.logout,
      onSuccess: (data) => {
        queryClient.clear();
        queryClient.invalidateQueries({ queryKey: ["token"] });
      },
    });
  },
}}
