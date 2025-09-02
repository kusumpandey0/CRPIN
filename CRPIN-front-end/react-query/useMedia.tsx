import { mediaApi } from "@/lib/apiCall";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
const media = mediaApi();
export const mediaHooks = () => {
  const queryClient = useQueryClient();
  return {
    usePostMedia: () => {
      return useMutation({
        mutationFn: media.postMedia,
        onSuccess: (data) => {
          console.log("media create success", data);
          queryClient.invalidateQueries({ queryKey: ["media"] });
        },
        onError: (error) => {
          throw new Error(error?.message);
        },
      });
    },
    useFetchMedia: (page:any,limit:any) => {
        return useQuery({
        queryKey: ["media",page,limit],
        queryFn:()=>media.fetchMedias(page,limit),
        retry: false,
      });
    },

      useFetchMediaById: (id:string) => {
        return useQuery({
        queryKey: ["media",id],
        queryFn:()=>media.fetchMediaById(id),
        retry: false,
      });
    },
     usedeleteMediaById: () => {
      return useMutation({
        mutationFn: media.deleteMediaById,
        onSuccess: (data) => {
          console.log("media delete success", data);
          queryClient.invalidateQueries({ queryKey: ["media"] });
        },
        onError: (error) => {
          throw new Error(error?.message);
        },
      });
    },
   useUpdateMedia: () => {
      return useMutation({
        mutationFn: ({ id, formData }: { id: string; formData: any }) =>
          media.updateMediaById(id, formData),
        onSuccess: (data) => {
          console.log("Media updated successfully:", data);
          queryClient.invalidateQueries({ queryKey: ["media"] });
        },
        onError: (error) => {
          console.error("Error updating media:", error);
          throw new Error(error?.message || "Failed to update media");
        },
      });
    },
  };
};