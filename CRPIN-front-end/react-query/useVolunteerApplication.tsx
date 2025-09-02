import { volunteerApplicationApi } from "@/lib/apiCall";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

const volunteerApplication=volunteerApplicationApi();
export const  useVolunteerAppHooks=()=>{
    const queryClient=useQueryClient();
    return {
        useCreateVolunteerApp:()=>{
                return useMutation({
                    mutationFn:volunteerApplication.createVolunteerApplication,
                    onSuccess:(data)=>{
                        console.log("hello");
                        queryClient.invalidateQueries({ queryKey: ['volunteerApplications'] });
                        console.log('Cached data before invalidation:', queryClient.getQueryData(['volunteersOpp']));
            queryClient.invalidateQueries({ queryKey: ['volunteersOpp'] });
            console.log('Cached data after invalidation:', queryClient.getQueryData(['volunteersOpp']));
                        console.log("createVolunteerApplication success",data);
                    },
                    onError:(error)=>{
                        console.log("createVolunteerApplication error",error);
                    }
                })
        },
        useFetchVolunteerApp:(page:number,limit:number)=>{
            return useQuery({
                queryKey:['volunteerApplications',page,limit],
                queryFn:()=>volunteerApplication.fetchVolunteerApplications(page,limit)
            })
        },


        useUpdateVolunteerApp:()=>{
            return useMutation({
                mutationFn:volunteerApplication.updateVolunteerApplications,
                onSuccess:(data)=>{
                    const {volunteerOppId:id}=data.data;
                    queryClient.invalidateQueries({ queryKey: ['volunteerAppByOppId',id] });
                    queryClient.invalidateQueries({ queryKey: ['volunteersOpp'] });

                },
                onError:(error)=>{
                    console.log("updateVolunteerApplication error",error);
                }
            })
        }
    }
}