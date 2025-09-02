"use client"

import { use, useState } from "react"
import { Save, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useSettingsHooks } from "@/react-query/useSettings"
import toast from "react-hot-toast"

export default function SettingsPage() {
  const [generalSettings, setGeneralSettings] = useState({
    siteName: "CRPIN - Center for Research and Policy Innovation",
    siteDescription: "Dedicated to advancing research and innovation in policy development and implementation.",
    contactEmail: "info@crpin.org",
    contactPhone: "+1 (202) 555-0123",
    address: "123 Research Avenue, Innovation District, Washington, DC 20001",
  })

  const [socialSettings, setSocialSettings] = useState([
    { name: "", link: "" }
  ])

  // For creating the settings 
  const { mutate: createSettings, isPending } = useSettingsHooks().useCreateSettings();

  const handleGeneralSettingsSave = () => {
    const finalData = { ...generalSettings, socialSettings }
    console.log(finalData);
    createSettings(finalData, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (error) => {
        toast.error(error.message);
      }
    });
  }

  // Add a new social media entry
  const addSocialMedia = () => {
    setSocialSettings((prev) => [...prev, { name: "", link: "" }]);
  }

  // Remove a social media entry
  const removeSocialMedia = (index: number) => {
    if (socialSettings.length > 1) {
      setSocialSettings((prev) => prev.filter((_, i) => i !== index));
    }
  }

  // Update a social media entry
  const handleSocialMediaChange = (index: number, field: "name" | "link", value: string) => {
    setSocialSettings((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  const handleSocialSettingsSave = () => {
    const finalData = { ...generalSettings, socialSettings }
    console.log(finalData);
    createSettings(finalData, {
      onSuccess: (data) => {
        toast.success(data.message);
      },
      onError: (error) => {
        toast.error(error.message);
      }
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your organization's settings and preferences.</p>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="mb-8 rounded-full">
          <TabsTrigger value="general" className="rounded-full">
            General
          </TabsTrigger>
          <TabsTrigger value="social" className="rounded-full">
            Social Media
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Manage your organization's general information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="siteName">Site Name</Label>
                <Input
                  id="siteName"
                  value={generalSettings.siteName}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, siteName: e.target.value })}
                  className="rounded-full"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="siteDescription">Site Description</Label>
                <Textarea
                  id="siteDescription"
                  value={generalSettings.siteDescription}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, siteDescription: e.target.value })}
                  rows={3}
                  className="rounded-xl"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contactEmail">Contact Email</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={generalSettings.contactEmail}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, contactEmail: e.target.value })}
                  className="rounded-full"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contactPhone">Contact Phone</Label>
                <Input
                  id="contactPhone"
                  value={generalSettings.contactPhone}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, contactPhone: e.target.value })}
                  className="rounded-full"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={generalSettings.address}
                  onChange={(e) => setGeneralSettings({ ...generalSettings, address: e.target.value })}
                  rows={2}
                  className="rounded-xl"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleGeneralSettingsSave}
                className="ml-auto rounded-full bg-blue-600 hover:bg-blue-700"
                disabled={isPending}
              >
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="social">
          <Card>
            <CardHeader>
              <CardTitle>Social Media Settings</CardTitle>
              <CardDescription>Manage your organization's social media profiles.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {socialSettings.map((social, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`social-name-${index}`}>Platform Name</Label>
                    <Input
                      id={`social-name-${index}`}
                      value={social.name}
                      onChange={(e) => handleSocialMediaChange(index, "name", e.target.value)}
                      placeholder="e.g., Facebook, Twitter"
                      className="rounded-full"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label htmlFor={`social-link-${index}`}>Profile Link</Label>
                    <Input
                      id={`social-link-${index}`}
                      value={social.link}
                      onChange={(e) => handleSocialMediaChange(index, "link", e.target.value)}
                      placeholder="e.g., https://facebook.com/yourpage"
                      className="rounded-full"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSocialMedia(index)}
                    disabled={socialSettings.length === 1}
                    className="text-red-500 hover:text-red-600 mt-6"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addSocialMedia}
                className="rounded-full"
              >
                Add Social Media
              </Button>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleSocialSettingsSave}
                className="ml-auto rounded-full bg-blue-600 hover:bg-blue-700"
                disabled={isPending}
              >
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
