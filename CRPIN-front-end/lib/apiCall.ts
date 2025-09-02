import axios from "axios";
import axiosInstance from "./axios";
import toast from "react-hot-toast";
interface LoginData {
  email: string;
  password: string;
}

interface ResetPasswordData {
  token: string;
  email: string;
  newPassword: string;
  confirmPassword: string;
}

interface LoginResponse {
  token?: string; // Adjust based on your API response
  user?: { id: string; email: string }; // Example fields
  message: string;
}

interface ResetPasswordResponse {
  message: string; // Adjust based on your API response
}

interface ForgotPasswordResponse {
  message: string; // Adjust based on your API response
}
export const authApi = () => {
  return {
    // Login function
    login: async (data: LoginData): Promise<LoginResponse> => {
      try {
        const { email, password } = data;
        const response = await axiosInstance.post(
          "/auth/login",
          {
            email,
            password,
          },
          { withCredentials: true }
        );
        console.log("b");
        return response.data;
      } catch (error: any) {
        throw new Error(error.response?.data?.message || "Login failed");
      }
    },
    fetchDecodedToken: async (): Promise<any> => {
      try {
        const response = await axiosInstance.get("/decode/");
        return response.data.admin.id;
      } catch (error: any) {
        if (error.message.includes("401")) {
          console.log("Session expired, redirecting to login");
        }
        throw new Error(error.response?.data?.message || "Login failed");
      }
    },

    // Reset password function
    resetPassword: async (
      data: ResetPasswordData
    ): Promise<ResetPasswordResponse> => {
      try {
        const { token, email, newPassword, confirmPassword } = data;

        const response = await axiosInstance.post(
          "/auth/reset-password",
          { newPassword, confirmPassword },
          { params: { token, email } } // Use params for query parameters
        );
        return response.data;
      } catch (error: any) {
        console.error("Error resetting password:", error.message);
        throw new Error(
          error.response?.data?.message || "Password reset failed"
        );
      }
    },

    // Forgot password function
    forgotPassword: async (email: string): Promise<ForgotPasswordResponse> => {
      try {
        const response = await axiosInstance.post("/auth/forgot-password", {
          email,
        });
        return response.data;
      } catch (error: any) {
        console.error("Error sending forgot password request:", error.message);
        throw new Error(
          error.response?.data?.message || "Forgot password request failed"
        );
      }
    },

    logout: async (): Promise<any> => {
      try {
        const response = await axiosInstance.post("/auth/logout");
        return response;
      } catch (error: any) {
        throw new Error(error?.response?.data?.message) || "logout failed";
      }
    },
  };
};

//for Contact

export const contactApi = () => {
  return {
    postContactMessage: async (data: any): Promise<any> => {
      try {
        const response = await axiosInstance.post("/contactMessage/", data);

        return response.data;
      } catch (error: any) {
        console.error("Error posting contact message:", error.message);
        throw (
          new Error(error?.response?.data?.message) ||
          "Failed To Post Contact Message"
        );
      }
    },


    fetchContactMessage: async (page: number, status: string,limit:number) => {
      try {
        const response = await axiosInstance.get("/contactMessage", {
          params: {
            page,
            status,
            limit
          },
        });
        return response.data;
      } catch (error: any) {
        throw (
          new Error(error?.response?.data?.message) ||
          "Contact Message Fetch Failed"
        );
      }
    },

    fetchContactMessageById: async (id: any): Promise<any> => {
      try {
        const response = await axiosInstance.get(`/contactMessage/${id}`);
        return response.data;
      } catch (error: any) {
        throw (
          new Error(error?.response?.data?.message) ||
          "Contact Message Fetch By Id Failed"
        );
      }
    },
    deleteContactMessageById: async (id: any): Promise<any> => {
      try {
        const response = await axiosInstance.delete(`/contactMessage/${id}`);
        return response.data;
      } catch (error: any) {
        throw (
          new Error(error?.response?.data?.message) ||
          "Contact Message Deletion Failed"
        );
      }
    },
    updateContactMessage: async (id: any,status:any): Promise<any> => {
      try {
        const response = await axiosInstance.patch(`/contactMessage/${id}`,{status});
        return response.data;
      } catch (error: any) {
        throw new Error(error?.response?.data?.message) ||
          "Contact Message Deletion Failed"
      
      }
    },

    deleteContactMessage: async (selected: any): Promise<any> => {
      try {
        const response = await axiosInstance.delete(
          "/contactMessage/selected",
          { data: selected }
        );

        return response.data;
      } catch (error: any) {
        throw (
          new Error(error?.response?.data?.message) ||
          "Contact Message Deletion Failed"
        );
      }
    },
    resolveContactMessage: async (selected: any): Promise<any> => {
      try {
        const response = await axiosInstance.patch(
          "/contactMessage/resolve",
          selected
        );

        return response.data;
      } catch (error: any) {
        throw (
          new Error(error?.response?.data?.message) ||
          "Contact Message Deletion Failed"
        );
      }
    },
  };
};

//for TeamMembers

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: Pagination;
  error?: string;
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  categories: { name: string }[];
  shortBio?: string;
  fullBio?: string;
  email?: string;
  contactNumber?: string;
  twitterUrl?: string;
  linkedInUrl?: string;
  location?: string;
  expertise?: string[];
  educations?: { degree: string; institution: string; year: string }[];
  publications?: { title: string; journal: string; year: string }[];
  projects?: { name: string; location: string; year: string }[];
  photoUrl?: string;
}

interface Pagination {
  totalData: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

//api for teamMember
export const teamMemberApi = () => {
  return {
    createTeamMember: async (data: any): Promise<ApiResponse<TeamMember>> => {
      try {
        const response = await axiosInstance.post("/teamMember/", data);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.message || "Failed to create Team Member"
        );
      }
    },
    fetchTeamMember: async (page:any,limit:any,categoryFilter:any): Promise<ApiResponse<TeamMember[]>> => {
      try {
        const response = await axiosInstance.get("/teamMember",{params:{page,limit,categoryFilter}});
        console.log(response.data);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.error || "Failed to fetch Team Members"
        );
      }
    },
    deleteTeamMember: async (id: string): Promise<ApiResponse<null>> => {
      try {
        const response = await axiosInstance.delete(`/teamMember/${id}`);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.error || "Failed to delete Team Member"
        );
      }
    },
    fetchSingleTeamMember: async (
      id: string
    ): Promise<ApiResponse<TeamMember>> => {
      try {
        const response = await axiosInstance.get(`/teamMember/${id}`);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.error || "Failed to fetch Team Member"
        );
      }
    },

    // Update team member
    updateTeamMember: async ({
      id,
      data,
    }: {
      id: string;
      data: any;
    }): Promise<ApiResponse<TeamMember>> => {
      try {
        const response = await axiosInstance.patch(`/teamMember/${id}`, data);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.error || "Failed to update Team Member"
        );
      }
    },
  };
};

// api for partner
export const partnerApi = () => {
  return {
    createPartner: async (data: any): Promise<any> => {
      try {
        console.log("data", data);
        const response = await axiosInstance.post("/partner/", data);
        console.log(response);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.message || "Failed to create partner"
        );
      }
    },

    fetchPartner: async (): Promise<any> => {
      try {
        const response = await axiosInstance.get("/partner/");
        return response.data;
      } catch (error: any) {
        if (error.message.includes("400")) {
          toast.error(error.response.data.message);
        }
        throw new Error(
          error.response?.data?.message || "partner fetch failed"
        );
      }
    },
    fetchPartnerById: async (id: any): Promise<any> => {
      try {
        const response = await axiosInstance.get("/partner/", { params: id });
        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.message || "partner fetch failed"
        );
      }
    },
    deletePartner: async (id: string): Promise<any> => {
      try {
        const response = await axiosInstance.delete(`/partner/${id}`);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.message || "Partner Deletion Failed"
        );
      }
    },
    updatePartner: async (id: string, data: any): Promise<any> => {
      try {
        const response = await axiosInstance.patch(`/partner/${id}`, data);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.message || "Partner Update Failed"
        );
      }
    },
    updatePartnerOrder: async ({
      partnerId,
      newOrder,
    }: {
      partnerId: string;
      newOrder: number;
    }) => {
      const response = await axiosInstance.put(`/partner/order`, {
        partnerId,
        newOrder,
      });
      return response.data;
    },
  };
};

//api for Job

export const jobApi = () => {
  return {
    createJob: async (data: any): Promise<ApiResponse<any>> => {
      try {
        const response = await axiosInstance.post("/job/", data);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.message || "Failed to create Job"
        );
      }
    },
    fetchJobs: async (
      page: number,
      limit: number
    ): Promise<ApiResponse<any>> => {
      try {
        const response = await axiosInstance.get("/job", {
          params: { page, limit },
        });
        return response.data;
      } catch (error: any) {
        throw new Error(error?.response?.data?.error || "Failed to fetch Jobs");
      }
    },
    fetchOpenJobs: async () => {
      try {
        const response = await axiosInstance.get(`/job/open`);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.error || "Failed to fetch open Jobs"
        );
      }
    },
    fetchJobById: async (id: string) => {
      try {
        const response = await axiosInstance.get(`/job/${id}`);
        return response.data;
      } catch (error: any) {
        throw new Error(error?.response?.data?.error || "Failed to fetch Job");
      }
    },
    deleteJob: async (id: string) => {
      try {
        const response = await axiosInstance.delete(`/job/${id}`);
        return response.data;
      } catch (error: any) {
        throw new Error(error?.response?.data?.error || "Failed to delete Job");
      }
    },

    updateJob: async ({ id, data }: { id: string; data: any }) => {
      try {
        const response = await axiosInstance.patch(`/job/${id}`, data);
        return response.data;
      } catch (error: any) {
        throw new Error(error?.response?.data?.error || "Failed to update Job");
      }
    },
  };
};

//api for job application
export const jobApplicationApi = () => {
  return {
    createJobApplication: async ({
      jobId,
      data,
    }: {
      jobId: string;
      data: FormData;
    }) => {
      try {
        const response = await axiosInstance.post(
          `/jobApplication/${jobId}`,
          data
        );
        return response.data;
      } catch (error: any) {
        console.log(error);
        throw new Error(
          error?.response?.data?.error || "Failed to create Job Application"
        );
      }
    },
    fetchJobApplications: async () => {
      try {
        const response = await axiosInstance.get("/jobApplication/");
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.error || "Failed to fetch Job Application"
        );
      }
    },
    fetchSingleJobApplication: async (id: string) => {
      try {
        const response = await axiosInstance.get(`/jobApplication/${id}`);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.error ||
            "Failed to fetch Single Job Application"
        );
      }
    },
    updateJobApplication: async ({ id, data }: { id: string; data: any }) => {
      console.log(id, data);
      try {
        const response = await axiosInstance.patch(`/jobApplication/${id}`, {
          status: data,
        });
        return response.data;
      } catch (error: any) {
        console.log(error);
        throw new Error(
          error?.response?.data?.message || "Failed to update Job Application"
        );
      }
    },
  };
};

//api for volunteer

  export  const volunteerOppApi=()=>{
      return{
        createVolunteerOpp:async(data:any)=>{
          try{
            const response=await axiosInstance.post('/volunteerOpp',data);
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to create Volunteer');
          }
        },
        fetchVolunteersOpp:async(page:number,limit:number)=>{
          try{
            const response=await axiosInstance.get('/volunteerOpp',{params:{page,limit}});
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to fetch Volunteers');
          }
        },
        fetchOpenVolunteersOpp:async()=>{
            try{
              const response=await axiosInstance.get('/volunteerOpp/open');
            return response.data;
            }catch(error:any){
              throw new Error(error?.response?.data?.message || 'Failed to fetch Volunteers');
            }
        },
        fetchVolunteerAppByOppId:async(id:string)=>{
          try{
            const response=await axiosInstance.get(`/volunteerOpp/fetch/${id}`);
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to fetch Volunteer');
          }
        },
        fetchVolunteerOppById:async(id:string)=>{
          try{
            const response=await axiosInstance.get(`/volunteerOpp/${id}`);
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to fetch Volunteer');
          } 
        },
        updateVolunteerOpp:async({id,data}:{id:string,data:any})=>{
          try{
            const response=await axiosInstance.patch(`/volunteerOpp/update/${id}`,data);
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to update Volunteer');
          }
        },
        deleteVolunteerOpp:async(id:{id:string})=>{
          try{
            console.log("query",id)
            const response=await axiosInstance.delete(`/volunteerOpp/${id}`);
            console.log("ress",response.data)
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to delete Volunteer');
          }
        },
      }
    }
  

//volunteer Application Api

    export const volunteerApplicationApi=()=>{
      return{
        createVolunteerApplication:async({id,data}:{id:string,data:any})=>{
          try{
            console.log(id,data)
            const response=await axiosInstance.post(`/volunteerApp/${id}`,data);
            return response.data;
          }catch(error:any){
            console.log(error)
            throw new Error(error?.response?.data?.message || 'Failed to create Volunteer Application');
          }
        },
        fetchVolunteerApplications:async(page:number,limit:number)=>{
          try{
            const response=await axiosInstance.get(`/volunteerApp/`,{params:{page,limit}});
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to fetch Volunteer Application');
          }
        },
        updateVolunteerApplications:async({id,status}:{id:string,status:string})=>{
          try{
            const response=await axiosInstance.patch(`/volunteerApp/${id}`,{status});
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to update Volunteer Application');
          }
        }
      }
    }


    //for Event creation

    export const eventApi=()=>{
      return{
        createEvent:async(data:any)=>{
          try{
            const response=await axiosInstance.post('/event',data);
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to create Event');
          }
        },
        fetchEvents:async(page:number,limit:number)=>{
          try{
            const response=await axiosInstance.get('/event',{params:{page,limit}});
            return response.data;
          }catch(error:any){
            throw new Error(error?.response?.data?.message || 'Failed to fetch Events');
          }},
          fetchEventById:async(id:string)=>{
            try{
              const response=await axiosInstance.get(`/event/${id}`);
              return response.data;
            }catch(error:any){
              throw new Error(error?.response?.data?.message || 'Failed to fetch Event');
            }
          },
          updateEventById:async({id,data}:{id:string,data:any})=>{
            try{
              const response=await axiosInstance.patch(`/event/update/${id}`,data);
              return response.data;
            }catch(error:any){
              throw new Error(error?.response?.data?.message || 'Failed to update Event');
            }
          }
        
      }}


      //for event Registration

      export const eventRegistrationApi=()=>{
        return{
          createEventRegistration:async({id,data}:{id:string,data:any})=>{
            try{
              const response=await axiosInstance.post(`/eventRegister/${id}`,data);
              return response.data;
            }catch(error:any){
              throw new Error(error?.response?.data?.message || 'Failed to create Event Registration');
            }
          },
          fetchEventRegistrations:async(page:number,limit:number)=>{
            try{
              const response=await axiosInstance.get('/eventRegister',{params:{page,limit}});
              return response.data;
            }catch(error:any){
              throw new Error(error?.response?.data?.message || 'Failed to fetch Event Registration');
            }
          },
          fetchSingleEventRegistration:async(id:string)=>{
            try{
              const response=await axiosInstance.get(`/eventRegister/${id}`);
              return response.data;
            }catch(error:any){
              throw new Error(error?.response?.data?.message || 'Failed to fetch Single Event Registration');
            }
            
          },
          updateEventRegistration:async({id,status}:{id:number,status:any})=>{
            try{
              const response=await axiosInstance.patch(`/eventRegister/${id}`,{status});
              return response.data;
            }catch(error:any){
              throw new Error(error?.response?.data?.message || 'Failed to update Event Registration');
            }
          },
          deleteEventRegistration:async(id:number)=>{
            try{
              const response=await axiosInstance.delete(`/eventRegister/${id}`);
              return response.data;
            }catch(error:any){
              throw new Error(error?.response?.data?.message || 'Failed to delete Event Registration');
            }
          }
        }
      }


      //apicall for projects
      export const projectApi = () => {
  return {
    fetchAllProjects: async (page:number, limit:number): Promise<any> => {
      try {
   
        const response = await axiosInstance.get("/project/",{params:{page,limit}});
        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.message || "partner fetch failed"
        );
      }
    },
    postProject: async (data: any): Promise<any> => {
      try {
        const response = await axiosInstance.post("/project/", data);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.message || "Failed to post project"
        );
      }
    },
    fetchFeaturedProjects: async (page = 1, limit = 3): Promise<any> => {
      try {
        const response = await axiosInstance.get("/project/featured", {
          params: { page, limit },
        });
        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.message || "partner fetch failed"
        );
      }
    },
    fetchProjectById: async (id: string): Promise<any> => {
      try {
        const response = await axiosInstance.get(`/project/${id}`);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error?.response?.data?.error || "Failed to fetch Team Member"
        );
      }
    },
    updateProject: async (slug: string, data: any): Promise<any> => {
      try {
        const response = await axiosInstance.patch(`/project/${slug}`, data);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.message || "Partner Update Failed"
        );
      }
    },
    deleteProject: async (slug: string): Promise<any> => {
      try {
        console.log(slug);
        const response = await axiosInstance.delete(`/project/${slug}`);
        return response.data;
      } catch (error: any) {
        throw new Error(
          error.response?.data?.message || "Partner Update Failed"
        )
      }}}
}


//api call for publications

export const publicationApi=()=>{
  return{
    createPublication:async(data:any)=>{
      try{
        const response=await axiosInstance.post('/publication',data);
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to create Publication');
      }
    },
    fetchPublications:async(page:number,limit:number)=>{
      try{
        const response=await axiosInstance.get('/publication',{params:{page,limit}});
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to fetch Publications');
      }
    },
    fetchPublicationById:async(id:string)=>{
      try{
        const response=await axiosInstance.get(`/publication/${id}`);
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to fetch Single Publication');
      }
    },
    deletePublication:async(id:string)=>{
      console.log(id)
      try{
        const response=await axiosInstance.delete(`/publication/${id}`);
        return response.data;
      }catch(error:any){
      
        throw new Error(error?.response?.data?.message || 'Failed to delete Publication');
      }
    },
    updatePublication:async({id,data}:{id:string,data:any})=>{
      try{
        const response=await axiosInstance.patch(`/publication/${id}`,data);
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to update Publication');
      }
    }
  }
}


//api for settings


export const settingsApi=()=>{
  return {
    createSettings:async(data:any)=>{
      try{
        const response=await axiosInstance.post('/websiteSetting',data);
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to create Settings');
      }
    },
    fetchSettings:async()=>{
      try{
        const response=await axiosInstance.get('/websiteSetting');
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to fetch Settings');
      }
    }
  }
}

export const mediaApi=()=>{
  return {
   postMedia:async(data:any)=>{
    try{
    
      const response=await axiosInstance.post('/media',data);
      return response.data
    }
    catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to post media');
      }
   },
   fetchMedias:async(page:any,limit:any)=>{
      try{
        const response=await axiosInstance.get('/media',{params:{page,limit}});
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to fetch Medias');
      }
    },
    fetchMediaById:async(id:string)=>{
       try{
        const response=await axiosInstance.get(`/media/${id}`);
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to fetch media');
      }
    },
    deleteMediaById:async(id:string)=>{
      try{
        const response=await axiosInstance.delete(`/media/${id}`);
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to delete media');
      }
    },
    updateMediaById:async(id:string,data:any)=>{
      try{
        const response=await axiosInstance.put(`/media/${id}`,data);
        return response.data;
      }catch(error:any){
        throw new Error(error?.response?.data?.message || 'Failed to update media');
      }
    }
  }
}