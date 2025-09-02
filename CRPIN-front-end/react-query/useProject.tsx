import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectApi } from "../lib/apiCall";

const project = projectApi();
export const projectHooks = () => {
  const queryClient = useQueryClient();
  return {
    useFetchAllProjects: (page:number,limit:number) => {
      return useQuery({
        queryKey: ["project",page,limit],
        queryFn:()=>project.fetchAllProjects(page,limit),
        retry: false,
      });
    },  
    usePostProject: () => {
      return useMutation({
        mutationFn: project.postProject,
        onSuccess: (data) => {
          console.log("partner create success", data);
          queryClient.invalidateQueries({ queryKey: ["project"] });
        },
        onError: (error) => {
          throw new Error(error.message);
        },
      });
    },
    useFetchFeaturedProjects: (page: any) => {
      return useQuery({
        queryKey: ["project", "featured"],
        queryFn: () => project.fetchFeaturedProjects(page),
        retry: false,
      });
    },
    useFetchProjectById: (id: any) => {
      return useQuery({
        queryKey: ["project", id],
        queryFn: () => project.fetchProjectById(id),
        retry: false,
      });
    },
    useUpdateProject: () => {
      return useMutation({
        mutationFn: ({
          slug,
          multipartFormData,
        }: {
          slug: string;
          multipartFormData: FormData;
        }) => project.updateProject(slug, multipartFormData),
        onSuccess: (data) => {
          console.log("partner update success", data);
          queryClient.invalidateQueries({ queryKey: ["project"] });
        },
        onError: (error) => {
          throw new Error(error.message);
        },
      });
    },
    useDeleteProject:()=>{
      return useMutation({
         mutationFn: (slug: string) => project.deleteProject(slug),
        onSuccess: (data) => {
          console.log("partner delete success", data);
          queryClient.invalidateQueries({ queryKey: ["project"] });
        },
        onError: (error) => {
          throw new Error(error.message);
        },
      })
    }
  };
};
