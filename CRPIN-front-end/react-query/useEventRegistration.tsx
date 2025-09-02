import { eventRegistrationApi } from "@/lib/apiCall";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";


const eventRegistration=eventRegistrationApi()

export const useEventRegistrationHooks=()=>{
    const queryClient = useQueryClient();
    return {
        useCreateEventRegistration:()=>{
            return useMutation({mutationFn:eventRegistration.createEventRegistration,
                onSuccess:(data)=>{
                console.log("createEventRegistration success",data);
            }})
        },
        useFetchEventRegistrations:(page:number,limit:number)=>{
            return useQuery({
                queryKey:['eventRegistrations'],
                queryFn:()=>eventRegistration.fetchEventRegistrations(page,limit)
            })
        },
        useFetchSingleEventRegistration:(id:string)=>{
            return useQuery({
                queryKey:['eventRegistration',id],
                queryFn:()=>eventRegistration.fetchSingleEventRegistration(id)
            })
        },
        useUpdateEventRegistration:()=>{
            return useMutation({mutationFn:eventRegistration.updateEventRegistration,
                onSuccess:(data)=>{
                        queryClient.invalidateQueries({ queryKey: ['eventRegistrations'] });
            }})
        },
        useDeleteEventRegistration:()=>{
            return useMutation({mutationFn:eventRegistration.deleteEventRegistration,
                onSuccess:(data)=>{
                        queryClient.invalidateQueries({ queryKey: ['eventRegistrations'] });
            }})
        }
    }
}