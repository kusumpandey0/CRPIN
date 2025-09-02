import { jobApi } from "@/lib/apiCall"
import {  useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

const job=jobApi();
export  const jobHooks=()=>{
    const queryClient=useQueryClient();
    return {
        useCreateJob:()=>{
            return useMutation({
                mutationFn:job.createJob,
                onSuccess:(data)=>{
                    queryClient.invalidateQueries({ queryKey: ['jobs'] }),
                     queryClient.invalidateQueries({ queryKey: ['openJobs'] }),
                    console.log("createJob success",data);
                },
                onError:(error)=>{
                    console.log("createJob error",error);
                }
            })
        },
        useFetchJobs:(page:number,limit:number)=>{
            return useQuery({
                queryKey:['jobs',page,limit],
                queryFn:()=>job.fetchJobs(page,limit),
        })
        },
        useFetchOpenJobs:()=>{
            return useQuery({
                queryKey:['openJobs'],
                queryFn:()=>job.fetchOpenJobs(),
            })
        },
        useFetchJob:(id:string)=>{
            return useQuery({
                queryKey:['job',id],
                queryFn:()=>job.fetchJobById(id),
            })
        },
       useDeleteJob:()=> useMutation({
            mutationFn:job.deleteJob,
            onSuccess:(data)=>{
                queryClient.invalidateQueries({ queryKey: ['jobs'] });
            },
            onError:(error)=>{
                console.log("deleteJob error",error);
            }
        }),
        useUpdateJob:()=>useMutation({
            mutationFn:job.updateJob,
            onSuccess:(data)=>{
                queryClient.invalidateQueries({ queryKey: ['jobs'] });
                 queryClient.invalidateQueries({ queryKey: ['openJobs'] });   
                 queryClient.invalidateQueries({ queryKey: ['job'] });
            },
            onError:(error)=>{
                console.log("updateJob error",error);
            }
        })
        
    }
}




