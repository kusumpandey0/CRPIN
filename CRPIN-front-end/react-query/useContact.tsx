import { contactApi} from '@/lib/apiCall';
import {  useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
const contact=contactApi();


export const contactHooks=()=>{
  const queryClient=useQueryClient();
  return {
    usePostContact:()=> {
      return useMutation({
        mutationFn: contact.postContactMessage,
        onSuccess: (data) => {
          console.log('usePostContact onSuccess',data);
          queryClient.invalidateQueries({ queryKey: ['contactMessage'] });
        },
        onError: (error) => {
          console.log('usePostContact error:', error.message);
        },
      });
    },
    
    
     useFetchContact:(page:number,status:string,limit:number)=> {
      return useQuery({
        queryKey: ['contactMessage',page,status],
        queryFn:()=>contact.fetchContactMessage(page,status,limit)
      });
    }
    ,
    
     useFetchContactById:(id:any)=> {
      return useQuery({
        queryKey: ['contactMessage',id],
        queryFn:async () => await contact.fetchContactMessageById(id)
      });
    },
    
    
     useDeleteContactById:(id:any)=> {
      return useMutation({
        mutationFn: contact.deleteContactMessageById,
        onSuccess: (data) => {
          console.log('useDeleteContact onSuccess',data);
          queryClient.invalidateQueries({ queryKey: ['contactMessage'] });
        },
        onError: (error) => {
          console.log('useDeleteContact error:', error.message);
        },
      });
    },
    useDeleteContact:()=> {
      return useMutation({
        mutationFn: contact.deleteContactMessage,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['contactMessage'] });
        },
        onError: (error) => {
          console.log('useDeleteContact error:', error.message);
        },
      });
    },
    useResolveContact:()=> {
      return useMutation({
        mutationFn: contact.resolveContactMessage,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['contactMessage'] });
        },
        onError: (error) => {
          toast.error(error.message);
          console.log('useResolveContact error:', error.message);
        },
      });
    },
    useContactUpdate:(id:any)=>{
      return useMutation({
       mutationFn: ({ id, status }: { id: string; status:any }) =>
        contact.updateContactMessage(id,status),
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: ['contactMessage'] });
        },
       
      });
    }


    
  }
}
