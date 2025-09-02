import { settingsApi } from "@/lib/apiCall";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const settings=settingsApi();
export const useSettingsHooks=()=>{
    const queryClient = useQueryClient();
    return{
        useCreateSettings:()=>{
            return useMutation({
                mutationFn:settings.createSettings,
                onSuccess:(data)=>{
                    queryClient.invalidateQueries({ queryKey: ['settings'] })
                },
                onError:(error)=>{
                    console.log("createSettings error",error);
                }
            })
        },
        useFetchSettings:()=>{
            return useQuery({
                queryKey:['settings'],
                queryFn:()=>settings.fetchSettings(),
            })
        }
    }
}