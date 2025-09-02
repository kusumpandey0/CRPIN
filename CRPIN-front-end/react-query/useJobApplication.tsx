import { jobApplicationApi } from "@/lib/apiCall";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";


const jobApplication=jobApplicationApi();
export const useJobApplicationHooks=()=>{
    const queryClient=useQueryClient();
    return {
        useCreateJobApplication:()=>{
            return useMutation({
                mutationFn:jobApplication.createJobApplication,
                onSuccess:(data)=>{
                    queryClient.invalidateQueries({ queryKey: ['jobApplications'] })
                },
                onError:(error)=>{
                    console.log("createJobApplication error",error);
                }
            })
        },
        useFetchJobApplications:()=>{
            return useQuery({
                queryKey:['jobApplications'],
                queryFn:()=>jobApplication.fetchJobApplications(),
            })
        },
        useUpdateJobApplications:()=>{
            return useMutation({
                mutationFn:jobApplication.updateJobApplication,
                onSuccess:(data)=>{
                    queryClient.invalidateQueries({ queryKey: ['jobApplications'] })
                },
                onError:(error)=>{
                    console.log("updateJobApplication error",error);
                }
            })
        }
       
    }
}