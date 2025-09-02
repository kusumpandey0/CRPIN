import { publicationApi } from "@/lib/apiCall"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

const publication=publicationApi();

export const usePublicationHooks=()=>{
    const queryClient=useQueryClient();
    return{
        useCreatePublication:()=>{
            return useMutation({
                mutationFn:publication.createPublication,
                onSuccess:(data)=>{ 
                    queryClient.invalidateQueries({ queryKey: ['publications'] });
                }
            })
        },
            useFetchPublications:(page:number,limit:number)=>{
           return useQuery({
            queryKey:['publications',page,limit],
            queryFn:()=>publication.fetchPublications(page,limit)
            })
    },
    useFetchPublicationById:(id:string)=>{
        return useQuery({
            queryKey:['publication',id],
            queryFn:()=>publication.fetchPublicationById(id)
        })
        
    },
        useDeletePublication:()=>{
            return useMutation({
                mutationFn:publication.deletePublication,
                onSuccess:(data)=>{ 
                    queryClient.invalidateQueries({ queryKey: ['publications'] });
                }
            })
        },
        useUpdatePublication:()=>{
            return useMutation({
                mutationFn:publication.updatePublication,
                onSuccess:(data)=>{ 
                    queryClient.invalidateQueries({ queryKey: ['publications'] });
                    queryClient.invalidateQueries({ queryKey: ['publication'] });
                }
            })
        }
    }
    
}