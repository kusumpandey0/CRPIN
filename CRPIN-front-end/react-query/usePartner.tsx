import { partnerApi } from "@/lib/apiCall";
import { useMutation, useQuery, useQueryClient} from "@tanstack/react-query";

const partner = partnerApi();
export const partnerHooks = () => {
  const queryClient = useQueryClient();
  return {
    usePostPartner: () => {
      return useMutation({
        mutationFn: partner.createPartner,
        onSuccess: (data) => {
          console.log("partner create success", data);
          queryClient.invalidateQueries({ queryKey: ["partner"] });
        },
        onError: (error) => {
         throw new Error( error.message);
        },
      });
    },
    useFetchPartner: () => {
      return useQuery({
        queryKey: ["partner"],
        queryFn: partner.fetchPartner,
        retry: false,
      });
    },  
useFetchPartnerById: (
    id: string,
    options:any
  ) => {
    return useQuery({
        queryKey: ["partner",id],
      queryFn: () => partner.fetchPartnerById(id),
      retry: false,
      enabled: !!id && options.enabled !== false,
      ...options,
    });
  },
    useDeletePartner:()=>{
      return useMutation({
        mutationFn:partner.deletePartner,
        onSuccess: (data) => {
          console.log("partner delete success", data);
          queryClient.invalidateQueries({ queryKey: ["partner"] });
        },
        onError: (error) => {
          throw new Error( error.message);
        },      
      })
    },
    useUpdatePartner:()=>{
      return useMutation({
        mutationFn:({ id, formData }: { id: string; formData: FormData })=>partner.updatePartner(id,formData),
        onSuccess:(data)=>{
            console.log("partner update success", data);
          queryClient.invalidateQueries({ queryKey: ["partner"], });
        },
           onError: (error) => {
          throw new Error( error.message);
        },  
      })
    },
    useUpdatePartnerOrder: () =>
      {return useMutation({
        mutationFn: partner.updatePartnerOrder,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["partner"] });
        },
      })}
      
  };
};
