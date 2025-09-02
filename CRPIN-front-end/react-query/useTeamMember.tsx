import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { teamMemberApi } from "@/lib/apiCall";
import toast from "react-hot-toast";

const teamMember = teamMemberApi();

// interface TeamMembersResponse{
//     success:boolean,
//     message:string,
//     data:TeamMember[],
//     pagination:Pagination
// }
// interface Pagination {
//     currentPage: number;
//     totalPages: number;
//     totalTeamMembers: number;
//     limit: number;
//     hasNext: boolean;
//     hasPrevious: boolean;
//   }

// interface TeamMember{

// }
// interface TeamMembersQueryParams{
//     page:number,
//     limit:number
// }

export const teamMemberHooks = () => {
  const queryClient = useQueryClient();
  return {
    useCreateTeamMember: () => {
      return useMutation({
        mutationFn: teamMember.createTeamMember,
        onSuccess: (data) => {
          console.log("createTeamMember success", data);
          queryClient.invalidateQueries({ queryKey: ["teamMembers"] });
        },
        onError: (error) => {
          console.log("createTeamMember error", error);
        },
      });
    },

    //for fetching teamMembers data
    useFetchTeamMember: (page:any,limit:any,categoryFilter:any) => {
      return useQuery({
        queryKey: ["teamMembers",page,limit,categoryFilter],
        queryFn:()=> teamMember.fetchTeamMember(page,limit,categoryFilter),
      });
    },

    //for deleting teamMembers
    useDeleteTeamMember: (id: string) => {
      return useMutation({
        mutationFn: teamMember.deleteTeamMember,
        onSuccess: (data) => {
          console.log("deleteTeamMember success", data);
          queryClient.invalidateQueries({ queryKey: ["teamMembers"] });
        },
      });
    },

    //for fetching single teamMembers data
    useFetchSingleTeamMember: (id: string) => {
      return useQuery({
        queryKey: ["teamMember", id],
        queryFn: () => teamMember.fetchSingleTeamMember(id),
      });
    },

    //for updating teamMember
    useUpdateTeamMember: () => {
      return useMutation({
        mutationFn: teamMember.updateTeamMember,
        onSuccess: (data) => {
          console.log("updateTeamMember success", data);
          queryClient.invalidateQueries({ queryKey: ["teamMembers"] });
        },
      });
    },
  };
};
