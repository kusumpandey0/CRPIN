import { volunteerOppApi } from "@/lib/apiCall";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"


const volunteerOpp=volunteerOppApi();
export const useVolunteerOppHooks=()=>{
    const queryClient=useQueryClient();
    return{
        useCreateVolunteerOpp:()=>{
            return useMutation({
                mutationFn:volunteerOpp.createVolunteerOpp,
                onSuccess:(data)=>{
                    queryClient.invalidateQueries({ queryKey: ['volunteersOpp'] });
            queryClient.invalidateQueries({ queryKey: ['openVolunteers'] });
                },

                onError:(error)=>{
                    console.log("createVolunteer error",error);
                }
            })
        },
        useFetchVolunteerOpp:(page:number,limit:number)=>{
            return useQuery({
                queryKey:['volunteersOpp',page,limit],
                queryFn:()=>volunteerOpp.fetchVolunteersOpp(page,limit)
            },
        )
        },
        useFetchVolunteerAppByOppId:(id:string)=>{
            return useQuery({
                queryKey:['volunteerAppByOppId',id],
                queryFn:()=>volunteerOpp.fetchVolunteerAppByOppId(id)
            })
        },
        useFetchOpenVolunteerOpp:()=>{
            return useQuery({
                queryKey:['openVolunteersOpp'],
                queryFn:volunteerOpp.fetchOpenVolunteersOpp
            })
        },
        useFetchVolunteerOppById:(id:string)=>{
            return useQuery({
                queryKey:['volunteersOpp',id],
                queryFn:()=>volunteerOpp.fetchVolunteerOppById(id)
            })
        },
        useUpdateVolunteerOpp:()=>{
            return useMutation({
                mutationFn:volunteerOpp.updateVolunteerOpp,
                onSuccess:()=>{
                    queryClient.invalidateQueries({ queryKey: ['volunteersOpp'] });
                queryClient.invalidateQueries({ queryKey: ['openVolunteersOpp'] });
                },
                onError:(error)=>{
                    console.log("updateVolunteer error",error);
                }
            })
        },
        useDeleteVolunteerOpp:()=>{
            return useMutation({
                mutationFn:volunteerOpp.deleteVolunteerOpp,
                onSuccess:()=>{
                    queryClient.invalidateQueries({queryKey:["volunteersOpp"]});
                },

                onError:(error)=>{
                    console.log(error.message)
                }
            })
        }
    }
}