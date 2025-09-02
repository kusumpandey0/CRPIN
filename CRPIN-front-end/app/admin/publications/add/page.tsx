'use client';

import type React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Save, Trash2, AlertCircle } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePublicationHooks } from '@/react-query/usePublication';
import toast from 'react-hot-toast';
import { publicationSchema } from '@/validator/publicationValidator';

export default function AddPublicationPage() {
  const router = useRouter();
  const { mutate: postPublication, isPending } = usePublicationHooks().useCreatePublication();

  const [formData, setFormData] = useState({
    title: '',
    types: '',
    category: '',
    authors: '',
    abstract: '',
    introduction: '',
    methodology: '',
    findings: '',
    discussion: '',
    conclusion: '',
    pdfUrl: '',
    doi: '',
    journal: '',
    volume: '',
    issue: '',
    pages: '',
    publisher: '',
    keywords: '',
  });

  const [references, setReferences] = useState<{ name: string }[]>([]);
  const [newReference, setNewReference] = useState('');
  const [tags, setTags] = useState<{ id: number; name: string }[]>([]);
  const [newTag, setNewTag] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear individual error when user starts typing
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const addReference = () => {
    if (newReference.trim() !== '') {
      setReferences((prev) => [...prev, { name: newReference.trim() }]);
      setNewReference('');
      setErrors((prev) => ({ ...prev, references: '' }));
    }
  };

  const removeReference = (index: number) => {
    setReferences((prev) => prev.filter((_, i) => i !== index));
  };

  const addTag = () => {
    if (newTag.trim() !== '') {
      setTags((prev) => [...prev, { id: prev.length + 1, name: newTag.trim() }]);
      setNewTag('');
      setErrors((prev) => ({ ...prev, tags: '' }));
    }
  };

  const removeTag = (id: number) => {
    setTags((prev) => prev.filter((tag) => tag.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Clear all errors before validation
    setErrors({});

    const finalFormData = {
      title: formData.title,
      abstract: formData.abstract,
      introduction: formData.introduction,
      methodology: formData.methodology,
      findings: formData.findings,
      discussion: formData.discussion,
      conclusion: formData.conclusion,
      pdfUrl: formData.pdfUrl,
      doi: formData.doi,
      journal: formData.journal,
      volume: formData.volume,
      issue: formData.issue,
      pages: formData.pages,
      publisher: formData.publisher,
      keywords: formData.keywords,
      authors: formData.authors,
      types: formData.types,
      category: formData.category,
      references,
      tags,
    };

    // Validate form data with Zod
    const validationResult = publicationSchema.safeParse(finalFormData);
    if (!validationResult.success) {
      // Collect individual field errors
      const fieldErrors: Record<string, string> = {};
      validationResult.error.errors.forEach((error) => {
        const field = error.path.join('.');
        fieldErrors[field] = error.message;
      });

      // Set individual errors
      setErrors(fieldErrors);

      // Show global error with all issues
      const errorMessages = validationResult.error.errors.map((err) => err.message).join('; ');
      toast.error(`Please correct the form errors before submitting`);
      return;
    }

    // Proceed with submission
    postPublication(finalFormData, {
      onSuccess: (data) => {
        toast.success(data.message);
        router.push('/admin/publications');
      },
      onError: (error) => {
        console.error('createPublication error', error);
        toast.error(error.message || 'Failed to create publication');
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Add Publication</h1>
        <Button
          variant="outline"
          onClick={() => router.push('/admin/publications')}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Publications
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">Basic Information</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="metadata">Metadata</TabsTrigger>
            <TabsTrigger value="references">References & Tags</TabsTrigger>
          </TabsList>

          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle>Publication Information</CardTitle>
                <CardDescription>Add basic information about your publication.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="title">
                      Publication Title <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                    {errors.title && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.title}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="types">
                      Type <span className="text-red-500">*</span>
                    </Label>
                    <Select value={formData.types} onValueChange={(value) => handleSelectChange('types', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="research paper">Research Paper</SelectItem>
                        <SelectItem value="policy brief">Policy Brief</SelectItem>
                        <SelectItem value="white paper">White Paper</SelectItem>
                        <SelectItem value="report">Report</SelectItem>
                        <SelectItem value="case study">Case Study</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.types && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.types}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">
                      Category <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                    />
                    {errors.category && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.category}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="authors">
                      Authors <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="authors"
                      name="authors"
                      value={formData.authors}
                      onChange={handleChange}
                      required
                    />
                    {errors.authors && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.authors}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content">
            <Card>
              <CardHeader>
                <CardTitle>Publication Content</CardTitle>
                <CardDescription>Add the detailed content of your publication.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="abstract">
                      Abstract <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="abstract"
                      name="abstract"
                      value={formData.abstract}
                      onChange={handleChange}
                      rows={4}
                      required
                    />
                    {errors.abstract && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.abstract}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="introduction">Introduction</Label>
                    <Textarea
                      id="introduction"
                      name="introduction"
                      value={formData.introduction}
                      onChange={handleChange}
                      rows={6}
                    />
                    {errors.introduction && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.introduction}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="methodology">Methodology</Label>
                    <Textarea
                      id="methodology"
                      name="methodology"
                      value={formData.methodology}
                      onChange={handleChange}
                      rows={6}
                    />
                    {errors.methodology && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.methodology}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="findings">Findings</Label>
                    <Textarea
                      id="findings"
                      name="findings"
                      value={formData.findings}
                      onChange={handleChange}
                      rows={6}
                    />
                    {errors.findings && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.findings}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="discussion">Discussion</Label>
                    <Textarea
                      id="discussion"
                      name="discussion"
                      value={formData.discussion}
                      onChange={handleChange}
                      rows={6}
                    />
                    {errors.discussion && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.discussion}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="conclusion">Conclusion</Label>
                    <Textarea
                      id="conclusion"
                      name="conclusion"
                      value={formData.conclusion}
                      onChange={handleChange}
                      rows={6}
                    />
                    {errors.conclusion && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.conclusion}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="metadata">
            <Card>
              <CardHeader>
                <CardTitle>Publication Metadata</CardTitle>
                <CardDescription>Add additional metadata about your publication.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="pdfUrl">PDF URL</Label>
                    <Input
                      id="pdfUrl"
                      name="pdfUrl"
                      value={formData.pdfUrl}
                      onChange={handleChange}
                      placeholder="https://example.com/publication.pdf"
                    />
                    {errors.pdfUrl && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.pdfUrl}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="doi">DOI</Label>
                    <Input
                      id="doi"
                      name="doi"
                      value={formData.doi}
                      onChange={handleChange}
                      placeholder="e.g., 10.1000/xyz123"
                    />
                    {errors.doi && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.doi}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="journal">Journal/Publication</Label>
                    <Input
                      id="journal"
                      name="journal"
                      value={formData.journal}
                      onChange={handleChange}
                    />
                    {errors.journal && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.journal}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="volume">Volume</Label>
                    <Input
                      id="volume"
                      name="volume"
                      value={formData.volume}
                      onChange={handleChange}
                    />
                    {errors.volume && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.volume}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="issue">Issue</Label>
                    <Input
                      id="issue"
                      name="issue"
                      value={formData.issue}
                      onChange={handleChange}
                    />
                    {errors.issue && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.issue}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pages">Pages</Label>
                    <Input
                      id="pages"
                      name="pages"
                      value={formData.pages}
                      onChange={handleChange}
                      placeholder="e.g., 123-145"
                    />
                    {errors.pages && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.pages}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="publisher">Publisher</Label>
                    <Input
                      id="publisher"
                      name="publisher"
                      value={formData.publisher}
                      onChange={handleChange}
                    />
                    {errors.publisher && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.publisher}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="keywords">Keywords</Label>
                    <Input
                      id="keywords"
                      name="keywords"
                      value={formData.keywords}
                      onChange={handleChange}
                      placeholder="e.g., healthcare, policy, innovation (comma separated)"
                    />
                    {errors.keywords && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {errors.keywords}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="references">
            <Card>
              <CardHeader>
                <CardTitle>References</CardTitle>
                <CardDescription>Add references cited in your publication.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {references.map((ref, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm"
                      >
                        {ref.name}
                        <button
                          type="button"
                          onClick={() => removeReference(index)}
                          className="ml-1 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {errors.references && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.references}
                    </p>
                  )}

                  <Card className="border-dashed">
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <Label htmlFor="newReference">Reference</Label>
                        <Input
                          id="newReference"
                          value={newReference}
                          onChange={(e) => setNewReference(e.target.value)}
                          placeholder="Add a reference citation"
                          className="rounded-full"
                        />
                      </div>
                      <Button
                        type="button"
                        onClick={addReference}
                        variant="outline"
                        className="mt-4 rounded-full"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Reference
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Tags</CardTitle>
                <CardDescription>Add tags to categorize your publication.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <div
                        key={tag.id}
                        className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm"
                      >
                        {tag.name}
                        <button
                          type="button"
                          onClick={() => removeTag(tag.id)}
                          className="ml-1 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                  {errors.tags && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {errors.tags}
                    </p>
                  )}

                  <Card className="border-dashed">
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <Label htmlFor="newTag">Tag</Label>
                        <Input
                          id="newTag"
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          placeholder="Add a tag (e.g., healthcare, policy)"
                          className="rounded-full"
                        />
                      </div>
                      <Button
                        type="button"
                        onClick={addTag}
                        variant="outline"
                        className="mt-4 rounded-full"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Tag
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/admin/publications')}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending} className="flex items-center gap-2">
            {isPending ? 'Saving...' : 'Save Publication'}
            {!isPending && <Save className="h-4 w-4" />}
          </Button>
        </div>
      </form>
    </div>
  );
}
