
"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Plus,
  Save,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  Edit,
  Upload,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { partnerHooks } from "@/react-query/usePartner";
import toast from "react-hot-toast";
import { useToast } from "@/components/ui/use-toast";
import { ImageFileSchema, PartnerFormData, partnerSchema } from "@/validator/partnerValidator";
import { z } from "zod";

interface Partner {
  _id: string;
  organizationName: string;
  logoURL: string;
  websiteURL?: string;
  order: number;
}

export default function PartnersAdminPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [originalPartner, setOriginalPartner] = useState<Partner | null>(null);
  const [editingPartner, setEditingPartner] = useState<{
    _id:string;
    organizationName: string;
    logoURL: File | null;
    websiteURL: string;
    isEdit:boolean;
  }>({
    _id:"",
    organizationName: "",
    logoURL: null,
    websiteURL: "",
    isEdit:true
  });
  const [newPartner, setNewPartner] = useState<{
    organizationName: string;
    logoURL: File | null;
    websiteURL: string;
    isEdit:boolean;
  }>({
    organizationName: "",
    logoURL: null,
    websiteURL: "",
    isEdit:false
  });
  const [partnerToDelete, setPartnerToDelete] = useState<Partner | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const partnerHook = partnerHooks();
  const { data: allPartners, isFetching: fetchingAllPartners } =
    partnerHook.useFetchPartner();
  const { mutate: postPartner } = partnerHook.usePostPartner();
  const { mutate: editPartner } = partnerHook.useUpdatePartner();
  const { mutate: deletePartner } = partnerHook.useDeletePartner();
  const { mutate: updatePartnerOrder } = partnerHook.useUpdatePartnerOrder();
  const defaultPartners = allPartners?.data;
  const router = useRouter();
  const { toast: Toast } = useToast();

  const editLogoInputRef = useRef<HTMLInputElement>(null);
  const addLogoInputRef = useRef<HTMLInputElement>(null);
 const [errors, setErrors] = useState<
    Partial<
      Record<
        | keyof PartnerFormData,
        string
      >
    >
  >({});
  useEffect(() => {
    if (defaultPartners) {
      setPartners(defaultPartners);
    }
  }, [defaultPartners]);

  useEffect(() => {
    let newPreview: string | null = null;

    if (editingPartner) {
      if (editingPartner.logoURL instanceof File) {
        newPreview = URL.createObjectURL(editingPartner.logoURL);
      } else if (typeof editingPartner.logoURL === "string") {
        newPreview = editingPartner.logoURL;
      }
    }
    if (newPartner && newPartner.logoURL instanceof File) {
      newPreview = URL.createObjectURL(newPartner.logoURL);
    }

    setLogoPreview(newPreview);

    return () => {
      if (newPreview && newPreview.startsWith("blob:")) {
        URL.revokeObjectURL(newPreview);
      }
    };
  }, [editingPartner, newPartner]);

  if (fetchingAllPartners) {
    return <div>Loading...</div>;
  }

  const handleAddPartner = () => {
    try{
      partnerSchema.parse(newPartner)
      const formData = new FormData();
    formData.append("organizationName", newPartner.organizationName);
    formData.append("websiteURL", newPartner.websiteURL || "");
    if(newPartner.logoURL)
   { formData.append("partner", newPartner.logoURL);}
    postPartner(formData, {
      onSuccess: (data: any) => {
        toast.success(data.message);
        const updatedPartners = [
          ...partners,
          {
            _id: data.data._id,
            organizationName: data.data.organizationName,
            logoURL: data.data.logoURL,
            websiteURL: data.data.websiteURL || "",
            order: data.data.order,
          },
        ];
        setPartners(updatedPartners);
        setNewPartner({ organizationName: "", logoURL: null, websiteURL: "",isEdit:false });
        setLogoPreview(null);
        setShowAddForm(false);
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message);
      },
    });}
    catch(error){
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors({
          organizationName: fieldErrors.organizationName?.[0],
             logoURL: fieldErrors.logoURL?.[0],
                websiteURL: fieldErrors.websiteURL?.[0],
        });
        console.log(error)
        toast.error("Please correct the form errors before submitting.");
      } else {
        toast.error("An unexpected error occurred");
      }
    }
  };

  const handleDeletePartner = (_id: string) => {
    deletePartner(_id, {
      onSuccess: (data) => {
        toast.success(data.message || "Partner deleted successfully!");
        setPartnerToDelete(null);
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message);
      },
    });
  };

  const handleMoveUp = (_id: string) => {
    const index = partners.findIndex((partner) => partner._id === _id);
    if (index <= 0) return;

    const updatedPartners = [...partners];
    const newOrder = updatedPartners[index - 1].order;

    updatePartnerOrder(
      { partnerId: _id, newOrder },
      {
        onSuccess: (data: any) => {
          toast.success("Partner order updated successfully!");
          setPartners(data.data);
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to update order");
        },
      }
    );
  };

  const handleMoveDown = (_id: string) => {
    const index = partners.findIndex((partner) => partner._id === _id);
    if (index >= partners.length - 1) return;

    const updatedPartners = [...partners];
    const newOrder = updatedPartners[index + 1].order;

    updatePartnerOrder(
      { partnerId: _id, newOrder },
      {
        onSuccess: (data: any) => {
          toast.success("Partner order updated successfully!");
          setPartners(data.partners);
        },
        onError: (error: any) => {
          toast.error(error?.response?.data?.message || "Failed to update order");
        },
      }
    );
  };

  const handleEditPartner = (partner:any) => {
    setOriginalPartner(partner);
 setEditingPartner({
      ...partner,
      logoURL: partner.logoURL, // Initially a string (URL)
      websiteURL: partner.websiteURL || "",
      isEdit: true, // Explicitly set isEdit to true
    });
    setShowEditForm(true);
  };


  const handleSaveEdit = () => {
   try{
    partnerSchema.parse(editingPartner);
     const formData = new FormData();
    if (editingPartner.organizationName !== originalPartner?.organizationName) {
      formData.append("organizationName", editingPartner.organizationName);
    }
    const currentWebsiteURL = editingPartner.websiteURL || "";
    const originalWebsiteURL = originalPartner?.websiteURL || "";
    if (currentWebsiteURL !== originalWebsiteURL) {
      formData.append("websiteURL", currentWebsiteURL);
    }
    if (editingPartner.logoURL instanceof File) {
      formData.append("partner", editingPartner.logoURL);
    } else if (editingPartner.logoURL && editingPartner.logoURL!== originalPartner?.logoURL) {
      formData.append("logoURL", editingPartner?.logoURL);
    }

    if (!Array.from(formData.entries()).length) {
      Toast({
        title: "No changes",
        description: "No changes were made to the partner.",
        variant: "default",
      });
    setEditingPartner({ _id:"",organizationName: "", logoURL: null, websiteURL: "",isEdit:true });
      setLogoPreview(null);
      setShowEditForm(false);
      return;
    }

    editPartner(
      { id: editingPartner._id, formData },
      {
        onSuccess: (data: any) => {
          toast.success(data.message || "Partner updated successfully!");
          const updatedPartners = partners.map((partner) =>
            partner._id === editingPartner._id
              ? {
                  ...partner,
                  organizationName: data.data?.organizationName,
                  logoURL:
                    data.data?.logoURL || editingPartner.logoURL,
                  websiteURL: data.data?.websiteURL || "",
                }
              : partner
          );
          setPartners(updatedPartners);
        setEditingPartner({_id:"", organizationName: "", logoURL: null, websiteURL: "",isEdit:true });
          setOriginalPartner(null);
          setLogoPreview(null);
          setShowEditForm(false);
        },
        onError: (error: any) => {
          toast.error(
            error?.response?.data?.message || "Failed to update partner."
          );
        },
      }
    );}
     catch(error){
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors({
          organizationName: fieldErrors.organizationName?.[0],
             logoURL: fieldErrors.logoURL?.[0],
                websiteURL: fieldErrors.websiteURL?.[0],
        });
        console.log(error)
        toast.error("Please correct the form errors before submitting.");
      } else {
        toast.error("An unexpected error occurred");
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingPartner({ _id:"",organizationName: "", logoURL: null, websiteURL: "",isEdit:true });
    setLogoPreview(null);
    setShowEditForm(false);
  };

  const handleCancelAdd = () => {
    setNewPartner({ organizationName: "", logoURL: null, websiteURL: "",isEdit:false });
    setLogoPreview(null);
    setShowAddForm(false);
  };

  return (
    <div className="container py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Partners Management</h1>
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add New Partner
        </Button>
      </div>

      {/* Add Partner Dialog */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Partner</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium">
                Organization Name *
              </label>
              <Input
                id="organizationName"
                placeholder="e.g., World Health Organization"
                value={newPartner.organizationName}
                onChange={(e) =>
                  setNewPartner({
                    ...newPartner,
                    organizationName: e.target.value,
                  })
                }
                className={`rounded-full ${errors.organizationName ? "border-red-500" : ""}`}
                      aria-describedby={
                        errors.organizationName ? "organizationName-error" : undefined
                      }
              />
               {errors.organizationName && (
                      <p id="organizationName-error" className="text-sm text-red-500">
                        {errors.organizationName}
                      </p>
                    )}
            </div>
            <div className="grid gap-2">
              <label htmlFor="logoURL" className="text-sm font-medium">
                Logo *
              </label>
              <Input
                type="file"
                ref={addLogoInputRef}
                id="logoURL"
                name="partner"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  ImageFileSchema.parse(file)
                  if (file) {
                    setNewPartner({ ...newPartner, logoURL: file });
                  }
                }}
                 className={`hidden ${errors.logoURL ? "border-red-500" : ""}`}
                      aria-describedby={
                        errors.logoURL ? "logoURL-error" : undefined
                      }
              />
              
              <Button
                variant="outline"
                size="sm"
                className="w-auto px-3"
                onClick={() => addLogoInputRef.current?.click()}
              >
                <Upload className="mr-2 h-4 w-4" /> Upload Logo
              </Button>
            </div>
             {errors.logoURL && (
                      <p id="logoURL-error" className="text-sm text-red-500">
                        {errors.logoURL}
                      </p>
                    )}
            {logoPreview && (
              <div className="mt-2">
                <label className="text-sm font-medium mb-2">Logo Preview</label>
                <div className="relative h-20 w-full border rounded-md overflow-hidden">
                  <Image
                    src={logoPreview}
                    alt="Logo Preview"
                    fill
                    className="object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/placeholder.svg?height=80&width=200";
                    }}
                  />
                </div>
              </div>
            )}
            <div className="grid gap-2">
              <label htmlFor="websiteUrl" className="text-sm font-medium">
                Website URL (Optional)
              </label>
              <Input
                id="websiteUrl"
                placeholder="e.g., https://www.who.int"
                value={newPartner.websiteURL || ""}
                onChange={(e) =>
                  setNewPartner({ ...newPartner, websiteURL: e.target.value })
                }
                  className={`rounded-full ${errors.websiteURL ? "border-red-500" : ""}`}
                      aria-describedby={
                        errors.websiteURL ? "websiteURL-error" : undefined
                      }
              />
              {errors.websiteURL && (
                      <p id="websiteURL-error" className="text-sm text-red-500">
                        {errors.websiteURL}
                      </p>
                    )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelAdd}>
              Cancel
            </Button>
            <Button onClick={handleAddPartner}>
              <Plus className="mr-2 h-4 w-4" /> Add Partner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Partner Dialog */}
      {editingPartner && (
        <Dialog open={showEditForm} onOpenChange={setShowEditForm}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Partner</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <label htmlFor="edit-name" className="text-sm font-medium">
                  Organization Name *
                </label>
                <Input
                  id="edit-name"
                  placeholder="e.g., World Health Organization"
                  value={editingPartner.organizationName}
                  onChange={(e) =>
                    setEditingPartner({
                      ...editingPartner,
                      organizationName: e.target.value,
                    })
                  }
                className={`rounded-full ${errors.organizationName ? "border-red-500" : ""}`}
                      aria-describedby={
                        errors.organizationName ? "organizationName-error" : undefined
                      }
              />
               {errors.organizationName && (
                      <p id="organizationName-error" className="text-sm text-red-500">
                        {errors.organizationName}
                      </p>
                    )}
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Logo *</label>
                <input
                  type="file"
                  ref={editLogoInputRef}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    ImageFileSchema.parse(file)
                    if (file) {
                      setEditingPartner({ ...editingPartner, logoURL: file });
                    }
                  }}
                    className={`hidden ${errors.logoURL ? "border-red-500" : ""}`}
                      aria-describedby={
                        errors.logoURL ? "logoURL-error" : undefined
                      }
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="w-auto px-3"
                  onClick={() => editLogoInputRef.current?.click()}
                >
                  <Upload className="mr-2 h-4 w-4" /> Upload New Logo
                </Button>
              </div>
                 {errors.logoURL && (
                      <p id="logoURL-error" className="text-sm text-red-500">
                        {errors.logoURL}
                      </p>
                    )}
              {logoPreview && (
                <div className="mt-2">
                  <label className="text-sm font-medium mb-2">
                    Logo Preview
                  </label>
                  <div className="relative h-20 w-full border rounded-md overflow-hidden">
                    <Image
                      src={logoPreview}
                      alt="Logo Preview"
                      fill
                      className="object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/placeholder.svg?height=80&width=200";
                      }}
                    />
                  </div>
                </div>
              )}
              <div className="grid gap-2">
                <label
                  htmlFor="edit-websiteUrl"
                  className="text-sm font-medium"
                >
                  Website URL (Optional)
                </label>
                <Input
                  id="edit-websiteUrl"
                  placeholder="e.g., https://www.who.int"
                  value={editingPartner.websiteURL || ""}
                  onChange={(e) =>
                    setEditingPartner({
                      ...editingPartner,
                      websiteURL: e.target.value,
                    })
                  }
                className={`rounded-full ${errors.websiteURL ? "border-red-500" : ""}`}
                      aria-describedby={
                        errors.websiteURL ? "websiteURL-error" : undefined
                      }
              />
              {errors.websiteURL && (
                      <p id="websiteURL-error" className="text-sm text-red-500">
                        {errors.websiteURL}
                      </p>
                    )}
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleCancelEdit}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit}>
                <Save className="mr-2 h-4 w-4" /> Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Partner List */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {partners?.map((partner) => (
          <Card key={partner._id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex justify-between items-start">
                <span>{partner.organizationName}</span>
                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleMoveUp(partner._id)}
                    disabled={partner.order === 1}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleMoveDown(partner._id)}
                    disabled={partner.order === partners.length}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center space-y-4">
                <div className="relative h-20 w-full">
                  <Image
                    src={partner.logoURL || "/placeholder.svg"}
                    alt={partner.organizationName}
                    fill
                    className="object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/placeholder.svg?height=80&width=200";
                    }}
                  />
                </div>
                <div className="flex justify-between w-full mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditPartner(partner)}
                  >
                    <Edit className="mr-2 h-4 w-4" /> Edit
                  </Button>
                  {partner.websiteURL && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(partner.websiteURL, "_blank")}
                    >
                      <ExternalLink className="mr-2 h-4 w-4" /> Visit
                    </Button>
                  )}
                  <Dialog
                    open={partnerToDelete?._id === partner._id}
                    onOpenChange={(open) =>
                      setPartnerToDelete(open ? partner : null)
                    }
                  >
                    <DialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete Partner</DialogTitle>
                        <DialogDescription>
                          Are you sure you want to delete this partner? This action
                          cannot be undone.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="py-4">
                        <p>
                          You are about to delete{" "}
                          <strong>{partnerToDelete?.organizationName}</strong>.
                        </p>
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setPartnerToDelete(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleDeletePartner(partner._id)}
                        >
                          Delete
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {partners?.length === 0 && (
        <div className="text-center py-10">
          <p className="text-gray-500">
            No partners found. Add your first partner using the button above.
          </p>
        </div>
      )}

      <div className="mt-8 bg-gray-50 p-4 rounded-lg">
        <h2 className="text-lg font-medium mb-2">How to manage partners</h2>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          <li>
            Click <strong>Add New Partner</strong> to add a new organization
          </li>
          <li>
            Use the <strong>up/down arrows</strong> to change the display order
          </li>
          <li>
            Click <strong>Edit</strong> to modify a partner’s details
          </li>
          <li>
            Click <strong>Delete</strong> to remove a partner
          </li>
          <li>
            For logo uploads, use PNG, JPEG, or JPG files
          </li>
        </ul>
        <p className="mt-2 text-sm text-gray-500">
          Note: Changes are saved to the database and persist across sessions.
        </p>
      </div>
    </div>
  );
}