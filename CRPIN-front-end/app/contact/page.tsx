// src/app/contact/page.tsx
"use client";

import type React from "react";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTheme } from "@/components/theme-provider";
import toast from "react-hot-toast";
import { contactHooks } from "@/react-query/useContact";
import { z } from "zod";
import { ContactFormData, contactFormSchema } from "@/validator/contactValidator";

export default function ContactPage() {
  const contactHook = contactHooks();
  const { mutate: postContact } = contactHook.usePostContact();
  const { theme } = useTheme();

  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate form data
      contactFormSchema.parse(formData);

      postContact(formData, {
        onSuccess: () => {
          setIsSubmitted(true);
          setFormData({ name: "", email: "", subject: "", message: "" });
          toast.success('Contact message sent successfully!');
        },
        onError: (error: Error) => {
          toast.error(`Failed to create contact message: ${error.message}`);
        },
        onSettled: () => {
          setIsSubmitting(false);
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        setErrors({
          name: fieldErrors.name?.[0],
          email: fieldErrors.email?.[0],
          subject: fieldErrors.subject?.[0],
          message: fieldErrors.message?.[0],
        });
      } else {
        toast.error("An unexpected error occurred");
      }
      setIsSubmitting(false);
    }
  };

  const heroGradient = "bg-gradient-to-r from-primary/10 to-primary/5";

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={heroGradient + " py-16 md:py-24"}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">Contact Us</h1>
            <p className="mt-6 text-lg text-gray-600">
              Get in touch with our team for inquiries, collaborations, or more information about our work
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-2">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold">Send Us a Message</h2>
                <p className="mt-2 text-gray-600">
                  Fill out the form below and we'll get back to you as soon as possible
                </p>

                {isSubmitted ? (
                  <div className="mt-6 rounded-lg bg-green-50 p-4 text-green-800">
                    <h3 className="text-lg font-medium">Thank you for your message!</h3>
                    <p className="mt-2">
                      We've received your inquiry and will respond shortly. If you need immediate assistance, please
                      call us at the number listed on this page.
                    </p>
                    <Button className="mt-4 bg-green-600 hover:bg-green-700" onClick={() => setIsSubmitted(false)}>
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="Your name"
                        aria-invalid={!!errors.name}
                        aria-describedby={errors.name ? "name-error" : undefined}
                      />
                      {errors.name && (
                        <p id="name-error" className="text-sm text-red-500">
                          {errors.name}
                        </p>
                      )}
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="Your email"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "email-error" : undefined}
                      />
                      {errors.email && (
                        <p id="email-error" className="text-sm text-red-500">
                          {errors.email}
                        </p>
                      )}
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                        placeholder="Subject"
                        aria-invalid={!!errors.subject}
                        aria-describedby={errors.subject ? "subject-error" : undefined}
                      />
                      {errors.subject && (
                        <p id="subject-error" className="text-sm text-red-500">
                          {errors.subject}
                        </p>
                      )}
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="message">Message</Label>
                      <Textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        placeholder="Your message"
                        rows={4}
                        aria-invalid={!!errors.message}
                        aria-describedby={errors.message ? "message-error" : undefined}
                      />
                      {errors.message && (
                        <p id="message-error" className="text-sm text-red-500">
                          {errors.message}
                        </p>
                      )}
                    </div>
                    <Button
                      type="submit"
                      className="mt-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col gap-6">
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-2xl font-bold">Contact Information</h2>
                  <div className="mt-6 grid gap-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-1 h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Address</p>
                        <p className="text-gray-600">123 Research Avenue, Innovation District, Washington, DC 20001</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="mt-1 h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Phone</p>
                        <p className="text-gray-600">+1 (202) 555-0123</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="mt-1 h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">Email</p>
                        <p className="text-gray-600">info@crpin.org</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="h-[300px] overflow-hidden rounded-lg border bg-gray-100">
                <div className="flex h-full items-center justify-center bg-gray-50 p-4 text-center text-gray-500">
                  <div>
                    <MapPin className="mx-auto mb-2 h-8 w-8 text-blue-600" />
                    <p>Google Maps Would Be Embedded Here</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Frequently Asked Questions</h2>
            <p className="mt-4 text-lg text-gray-600">Find answers to common questions about CRPIN and our work</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {[
              {
                question: "How can I collaborate with CRPIN on research projects?",
                answer:
                  "We welcome collaboration opportunities with researchers, organizations, and institutions that share our mission. Please contact us with details about your proposed collaboration, and our team will get back to you to discuss potential partnership opportunities.",
              },
              {
                question: "Does CRPIN offer internship or volunteer opportunities?",
                answer:
                  "Yes, we offer internship opportunities for students and recent graduates interested in policy research and implementation. We also welcome volunteers who can contribute to our work. Please check our Careers page for current openings.",
              },
              {
                question: "How can I access CRPIN's research publications?",
                answer:
                  "Most of our research publications are available for free download on our Research page. Some specialized reports may require registration. If you're looking for a specific publication that you can't find, please contact us.",
              },
              {
                question: "Does CRPIN provide consulting services?",
                answer:
                  "Yes, CRPIN offers consulting services to governments, international organizations, and other entities seeking expertise in policy development and implementation. Please contact us with details about your needs for more information.",
              },
            ].map((faq, index) => (
              <div key={index} className="rounded-lg bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold">{faq.question}</h3>
                <p className="mt-2 text-gray-600">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}