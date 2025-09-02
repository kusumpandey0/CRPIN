"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { useThemeGradient, getThemeClasses } from "@/app/theme-utils"
import { partnerHooks } from "@/react-query/usePartner"

export default function AboutPage() {
  const partnerHook=partnerHooks();
  const {data}=partnerHook.useFetchPartner();
 
const defaultPartners=data?.data;
console.log(defaultPartners);
  const { heroGradient, iconContainer } = useThemeGradient()
  const themeClasses = getThemeClasses()

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className={`${heroGradient} py-16 md:py-24`}>
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 md:text-5xl">About CRPIN</h1>
            <p className="mt-6 text-lg text-gray-600">
              The Center for Research and Policy Innovation (CRPIN) is dedicated to advancing research and innovation in
              policy development and implementation for sustainable development and social impact.
            </p>
          </div>
        </div>
      </section>

      {/* History Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">Our History</h2>
              <div className="mt-2 h-1 w-20 bg-primary"></div>
              <div className="mt-6 space-y-4 text-gray-600">
                <p>
                  Founded in 2010, CRPIN began as a small group of researchers and policy experts committed to bridging
                  the gap between academic research and practical policy implementation in the healthcare sector.
                </p>
                <p>
                  Over the years, we have grown into a leading research institution with a diverse team of experts
                  working across multiple policy domains, including healthcare access, medical innovation, global health
                  initiatives, digital health governance, and medical humanitarian response.
                </p>
                <p>
                  Our collaborative approach has enabled us to partner with hospitals, international health
                  organizations, academic medical institutions, and healthcare NGOs to develop evidence-based policy
                  solutions that address complex healthcare challenges around the world.
                </p>
                <p>
                  From our initial focus on domestic healthcare policy, we've expanded to address global health
                  inequities, pandemic preparedness, and innovative healthcare delivery models for underserved
                  populations.
                </p>
              </div>
            </div>
            <div className="relative h-[400px] md:h-full rounded-lg overflow-hidden shadow-md">
              <Image
                src="/images/about-history.jpg"
                alt="CRPIN team working together on healthcare policy research"
                width={800}
                height={600}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, and Goals Section */}
      <section className="bg-gray-50 py-16 md:py-24 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-br from-transparent to-gray-100/50 pointer-events-none"></div>
        <div className="container relative z-10">
          <div className="mx-auto max-w-3xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
              Our Mission, Vision, and Goals
            </h2>
            <div className="mx-auto mt-3 h-1.5 w-24 bg-primary rounded-full"></div>
            <p className="mt-6 text-lg text-gray-600">
              Guiding principles that drive our work in healthcare policy and research
            </p>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {/* Mission Card */}
            <div className="group relative bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
              <div className="p-8">
                <div
                  className={`mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full ${iconContainer} transition-transform group-hover:scale-110`}
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M19.8301 8.96997C19.9401 9.28997 20.0001 9.63997 20.0001 9.99997C20.0001 11.0499 19.5001 11.9999 18.7001 12.6999C19.5001 13.3999 20.0001 14.3499 20.0001 15.3999C20.0001 17.3899 18.3901 18.9999 16.4001 18.9999C15.4501 18.9999 14.5901 18.5999 13.9401 17.9499C13.2901 18.5999 12.4301 18.9999 11.4801 18.9999C10.5301 18.9999 9.67008 18.5999 9.02008 17.9499C8.37008 18.5999 7.51008 18.9999 6.56008 18.9999C4.57008 18.9999 2.96008 17.3899 2.96008 15.3999C2.96008 14.3499 3.46008 13.3999 4.26008 12.6999C3.46008 11.9999 2.96008 11.0499 2.96008 9.99997C2.96008 8.94997 3.46008 7.99997 4.26008 7.29997C3.46008 6.59997 2.96008 5.64997 2.96008 4.59997C2.96008 2.60997 4.57008 0.999969 6.56008 0.999969C7.51008 0.999969 8.37008 1.39997 9.02008 2.04997C9.67008 1.39997 10.5301 0.999969 11.4801 0.999969C12.4301 0.999969 13.2901 1.39997 13.9401 2.04997C14.5901 1.39997 15.4501 0.999969 16.4001 0.999969C18.3901 0.999969 20.0001 2.60997 20.0001 4.59997C20.0001 5.64997 19.5001 6.59997 18.7001 7.29997C19.3801 7.89997 19.7201 8.42997 19.8301 8.96997Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M9.5 10C9.5 10.2761 9.27614 10.5 9 10.5C8.72386 10.5 8.5 10.2761 8.5 10C8.5 9.72386 8.72386 9.5 9 9.5C9.27614 9.5 9.5 9.72386 9.5 10Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M14.5 10C14.5 10.2761 14.2761 10.5 14 10.5C13.7239 10.5 13.5 10.2761 13.5 10C13.5 9.72386 13.7239 9.5 14 9.5C14.2761 9.5 14.5 9.72386 14.5 10Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M14 15H9C9 15 9.5 17 11.5 17C13.5 17 14 15 14 15Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Mission</h3>
                <div className="w-12 h-0.5 bg-gray-200 mb-5"></div>
                <p className="text-gray-600 leading-relaxed">
                  To conduct high-quality research and develop innovative policy solutions that address critical
                  healthcare challenges, improve medical access for underserved populations, and build capacity for
                  effective health policy implementation in both developed and developing regions.
                </p>
              </div>
            </div>

            {/* Vision Card */}
            <div className="group relative bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
              <div className="p-8">
                <div
                  className={`mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full ${iconContainer} transition-transform group-hover:scale-110`}
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 18C15.3137 18 18 15.3137 18 12C18 8.68629 15.3137 6 12 6C8.68629 6 6 8.68629 6 12C6 15.3137 8.68629 18 12 18Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 14C13.1046 14 14 13.1046 14 12C14 10.8954 13.1046 10 12 10C10.8954 10 10 10.8954 10 12C10 13.1046 10.8954 14 12 14Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Vision</h3>
                <div className="w-12 h-0.5 bg-gray-200 mb-5"></div>
                <p className="text-gray-600 leading-relaxed">
                  A world where evidence-based health policies drive equitable healthcare access, improved medical
                  outcomes, and enhanced quality of life for all communities, regardless of geographic location or
                  socioeconomic status.
                </p>
              </div>
            </div>

            {/* Goals Card */}
            <div className="group relative bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
              <div className="p-8">
                <div
                  className={`mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full ${iconContainer} transition-transform group-hover:scale-110`}
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Goals</h3>
                <div className="w-12 h-0.5 bg-gray-200 mb-5"></div>
                <p className="text-gray-600 leading-relaxed">
                  To establish global healthcare policy frameworks, foster international collaboration among medical
                  institutions, develop sustainable healthcare solutions for underserved communities, and train the next
                  generation of healthcare policy leaders to address emerging global health challenges.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -top-16 -left-16 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
      </section>

      {/* Values Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Our Core Values</h2>
            <div className="mx-auto mt-2 h-1 w-20 bg-primary"></div>
            <p className="mt-6 text-lg text-gray-600">
              These principles guide our work and shape our organizational culture
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Excellence",
                description:
                  "We strive for excellence in all our health research and policy work, maintaining the highest standards of quality and scientific rigor.",
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M12 15L8.5359 18.7553C8.2188 19.0934 7.6547 18.9797 7.48587 18.5433L6 15M12 15L15.4641 18.7553C15.7812 19.0934 16.3453 18.9797 16.5141 18.5433L18 15M12 15L12 9M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ),
              },
              {
                title: "Innovation",
                description:
                  "We embrace innovative approaches to health research and policy development, constantly seeking new solutions to complex medical challenges.",
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M9.66347 17H14.3364M11.9999 3V4M18.3639 5.63604L17.6568 6.34315M21 11.9999H20M4 11.9999H3M6.34309 6.34315L5.63599 5.63604M8.46441 15.5356C6.51179 13.5829 6.51179 10.4171 8.46441 8.46449C10.417 6.51187 13.5829 6.51187 15.5355 8.46449C17.4881 10.4171 17.4881 13.5829 15.5355 15.5356L14.9884 16.0827C14.3555 16.7155 13.9999 17.5739 13.9999 18.469V19C13.9999 20.1046 13.1045 21 11.9999 21C10.8954 21 9.99995 20.1046 9.99995 19V18.469C9.99995 17.5739 9.6444 16.7155 9.01151 16.0827L8.46441 15.5356Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ),
              },
              {
                title: "Collaboration",
                description:
                  "We believe in the power of collaboration and partnership with healthcare providers, researchers, and communities to achieve greater health impact.",
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M17 20H22V18C22 16.3431 20.6569 15 19 15C18.0444 15 17.1931 15.4468 16.6438 16.1429M17 20H7M17 20V18C17 17.3438 16.8736 16.717 16.6438 16.1429M7 20H2V18C2 16.3431 3.34315 15 5 15C5.95561 15 6.80686 15.4468 7.35625 16.1429M7 20V18C7 17.3438 7.12642 16.717 7.35625 16.1429M7.35625 16.1429C8.0935 14.301 9.89482 13 12 13C14.1052 13 15.9065 14.301 16.6438 16.1429M15 7C15 8.65685 13.6569 10 12 10C10.3431 10 9 8.65685 9 7C9 5.34315 10.3431 4 12 4C13.6569 4 15 5.34315 15 7ZM21 10C21 11.1046 20.1046 12 19 12C17.8954 12 17 11.1046 17 10C17 8.89543 17.8954 8 19 8C20.1046 8 21 8.89543 21 10ZM7 10C7 11.1046 6.10457 12 5 12C3.89543 12 3 11.1046 3 10C3 8.89543 3.89543 8 5 8C6.10457 8 7 8.89543 7 10Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ),
              },
              {
                title: "Integrity",
                description:
                  "We conduct our work with honesty, transparency, and ethical responsibility, building trust with patients, healthcare providers, and all our stakeholders.",
                icon: (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M9 12L11 14L15 10M20.6179 5.98434C20.4132 5.99472 20.2072 5.99997 20 5.99997C16.9265 5.99997 14.123 4.84453 11.9999 2.94434C9.87691 4.84446 7.07339 5.99985 4 5.99985C3.79277 5.99985 3.58678 5.9946 3.38213 5.98422C3.1327 6.94783 3 7.95842 3 9.00001C3 14.5915 6.82432 19.2898 12 20.622C17.1757 19.2898 21 14.5915 21 9.00001C21 7.95847 20.8673 6.94791 20.6179 5.98434Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ),
              },
            ].map((value, index) => (
              <div key={index} className="rounded-lg bg-white p-6 shadow-sm">
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${iconContainer}`}>
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900">{value.title}</h3>
                <p className="mt-4 text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Approach Section */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900">Our Approach</h2>
              <div className="mt-2 h-1 w-20 bg-primary"></div>
              <div className="mt-6 space-y-4 text-gray-600">
                <p>
                  At CRPIN, we take a holistic and interdisciplinary approach to health research and policy development.
                  We believe that effective healthcare policies must be grounded in rigorous research, informed by
                  diverse perspectives, and designed with practical implementation in mind.
                </p>
                <p>Our work follows a systematic process that includes:</p>
                <ul className="ml-6 list-disc space-y-2">
                  <li>Identifying critical healthcare challenges through community and stakeholder engagement</li>
                  <li>Conducting rigorous medical and health policy research using mixed methods approaches</li>
                  <li>Developing evidence-based healthcare policy recommendations</li>
                  <li>Building capacity for effective health policy implementation in diverse settings</li>
                  <li>Monitoring and evaluating health outcomes and policy effectiveness</li>
                </ul>
                <p>
                  This approach ensures that our work not only advances medical knowledge but also leads to practical
                  solutions that can be effectively implemented to address real-world healthcare challenges in both
                  developed and developing regions.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-white p-6 shadow-sm">
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${iconContainer}`}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M9 5H7C5.89543 5 5 5.89543 5 7V19C5 20.1046 5.89543 21 7 21H17C18.1046 21 19 20.1046 19 19V7C19 5.89543 18.1046 5 17 5H15M9 5C9 6.10457 9.89543 7 11 7H13C14.1046 7 15 6.10457 15 5M9 5C9 3.89543 9.89543 3 11 3H13C14.1046 3 15 3.89543 15 5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-bold">Research</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Conducting rigorous, evidence-based research on critical healthcare policy issues and medical
                  challenges
                </p>
              </div>
              <div className="rounded-lg bg-white p-6 shadow-sm">
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${iconContainer}`}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M12 16V12M12 8H12.01M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-bold">Analysis</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Analyzing health policy implications and developing evidence-based medical recommendations
                </p>
              </div>
              <div className="rounded-lg bg-white p-6 shadow-sm">
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${iconContainer}`}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M21 7L13 15L9 11L3 17M21 7H15M21 7V13"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-bold">Implementation</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Supporting effective healthcare policy implementation through capacity building and training
                </p>
              </div>
              <div className="rounded-lg bg-white p-6 shadow-sm">
                <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${iconContainer}`}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M15 17H20L18.5951 15.5951C18.2141 15.2141 18 14.6973 18 14.1585V11C18 8.38757 16.3304 6.16509 14 5.34142V5C14 3.89543 13.1046 3 12 3C10.8954 3 10 3.89543 10 5V5.34142C7.66962 6.16509 6 8.38757 6 11V14.1585C6 14.6973 5.78595 15.2141 5.40493 15.5951L4 17H9M15 17V18C15 19.6569 13.6569 21 12 21C10.3431 21 9 19.6569 9 18V17M15 17H9"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-bold">Evaluation</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Monitoring and evaluating health outcomes and policy effectiveness to inform future work
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Section - New */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Our Impact</h2>
            <div className="mx-auto mt-2 h-1 w-20 bg-primary"></div>
            <p className="mt-6 text-lg text-gray-600">
              Making a difference in healthcare policy and medical access worldwide
            </p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center">
              <div className={`flex h-20 w-20 items-center justify-center rounded-full ${iconContainer}`}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M9 12H15M12 9V15M3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="mt-6 text-2xl font-bold text-gray-900">50+</h3>
              <p className="mt-2 text-lg font-medium text-gray-600">Healthcare Policy Papers</p>
              <p className="mt-2 text-gray-600">
                Our research has informed healthcare policy decisions in over 20 countries, helping to shape more
                effective and equitable health systems.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className={`flex h-20 w-20 items-center justify-center rounded-full ${iconContainer}`}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M17 20H22V18C22 16.3431 20.6569 15 19 15C18.0444 15 17.1931 15.4468 16.6438 16.1429M17 20H7M17 20V18C17 17.3438 16.8736 16.717 16.6438 16.1429M7 20H2V18C2 16.3431 3.34315 15 5 15C5.95561 15 6.80686 15.4468 7.35625 16.1429M7 20V18C7 17.3438 7.12642 16.717 7.35625 16.1429M7.35625 16.1429C8.0935 14.301 9.89482 13 12 13C14.1052 13 15.9065 14.301 16.6438 16.1429M15 7C15 8.65685 13.6569 10 12 10C10.3431 10 9 8.65685 9 7C9 5.34315 10.3431 4 12 4C13.6569 4 15 5.34315 15 7Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="mt-6 text-2xl font-bold text-gray-900">100,000+</h3>
              <p className="mt-2 text-lg font-medium text-gray-600">Lives Impacted</p>
              <p className="mt-2 text-gray-600">
                Our healthcare initiatives and policy recommendations have directly improved medical access and health
                outcomes for over 100,000 people.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className={`flex h-20 w-20 items-center justify-center rounded-full ${iconContainer}`}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M21 14L12 18L3 14M21 10L12 14L3 10M21 6L12 10L3 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="mt-6 text-2xl font-bold text-gray-900">75+</h3>
              <p className="mt-2 text-lg font-medium text-gray-600">Global Partnerships</p>
              <p className="mt-2 text-gray-600">
                We've collaborated with over 75 healthcare organizations, hospitals, universities, and government
                agencies worldwide to drive positive change.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Overview - New */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Our Team</h2>
            <div className="mx-auto mt-2 h-1 w-20 bg-primary"></div>
            <p className="mt-6 text-lg text-gray-600">
              Led by experts in healthcare policy, medical research, and international development
            </p>
          </div>
          <div className="mt-12 flex flex-col items-center">
            <div className="relative h-[400px] w-full max-w-4xl rounded-lg overflow-hidden shadow-lg">
              <Image
                src="/images/about-team.jpg"
                alt="CRPIN team of healthcare policy experts"
                width={1200}
                height={600}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                <div className="p-6 text-white">
                  <h3 className="text-2xl font-bold">Diverse Expertise, Shared Mission</h3>
                  <p className="mt-2 text-white/80">
                    Our team brings together medical professionals, policy experts, researchers, and field workers from
                    diverse backgrounds, all united by a commitment to improving healthcare access worldwide.
                  </p>
                  <a href="/team" className="mt-4 inline-flex items-center text-white hover:text-blue-200">
                    Meet our full team
                    <svg className="ml-2 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partners Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">Our Partners</h2>
            <div className="mx-auto mt-2 h-1 w-20 bg-primary"></div>
            <p className="mt-6 text-lg text-gray-600">
              We collaborate with leading healthcare organizations to maximize our impact
            </p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-6">
            {defaultPartners?.map((partner:any) => (
                <div key={partner._id} className="flex items-center justify-center">
                  <a
                    href={partner.websiteURL || "#"}
                    target={partner.websiteURL ? "_blank" : "_self"}
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <Image
                      src={partner.logoURL || "/placeholder.svg"}
                      alt={partner.organizationName}
                      width={120}
                      height={60}
                      className="h-16 w-auto object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement
                        target.src = "/placeholder.svg?height=60&width=120"
                      }}
                    />
                  </a>
                </div>
              ))}
          </div>
        </div>
      </section>

      {/* CTA Section - New */}
      <section className="bg-primary py-16 md:py-24 text-primary-foreground">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Join Our Mission</h2>
            <p className="mt-6 text-lg text-blue-100">
              Whether you're a healthcare professional, researcher, policy expert, or simply passionate about improving
              global health, there are many ways to get involved with CRPIN.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/volunteer"
                className="inline-flex items-center justify-center rounded-md bg-white px-6 py-3 text-base font-medium text-blue-600 shadow-sm hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-600"
              >
                Volunteer With Us
              </a>
              <a
                href="/contact"
                className="inline-flex items-center justify-center rounded-md border border-white px-6 py-3 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-blue-600"
              >
                Contact Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
