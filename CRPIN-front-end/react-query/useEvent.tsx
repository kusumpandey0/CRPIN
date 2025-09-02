import { eventApi } from "@/lib/apiCall";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { use } from "react";

const event=eventApi();

export const useEventHooks=()=>{
    const queryClient=useQueryClient();
    return{
        useCreateEvent:()=>{
            return useMutation({
                mutationFn:event.createEvent,
                onSuccess:(data)=>{
                    queryClient.invalidateQueries({ queryKey: ['events'] })
                },
                onError:(error)=>{
                    console.log("createEvent error",error);
                }
            })
        },
        useFetchEvents:(page:number,limit:number)=>{
            return useQuery({
                queryKey:['events',page,limit],
                queryFn:()=>event.fetchEvents(page,limit)
            })
        },

        useFetchEventById:(id:string)=>{
            return useQuery({
                queryKey:['event',id],
                queryFn:()=>event.fetchEventById(id)
            })
        },
        useUpdateEventById:()=>{
            return useMutation({
                mutationFn:event.updateEventById,
                onSuccess:(data,variables)=>{
                    const {id}=variables;
                    queryClient.invalidateQueries({ queryKey: ['event',id] })
                    queryClient.invalidateQueries({ queryKey: ['events'] })
                },
                onError:(error)=>{
                    console.log("updateEvent error",error);
                }
            })
        }
    }
}