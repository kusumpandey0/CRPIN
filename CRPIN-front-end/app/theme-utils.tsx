"use client"

import { useTheme } from "@/components/theme-provider"

// Helper component to get theme-based gradient classes
export function useThemeGradient() {
  const { theme } = useTheme()

  // Return different gradient classes based on the current theme
  return {
    // Hero section gradient that adapts to the current theme
    heroGradient: "bg-gradient-to-r from-primary/10 to-primary/5",

    // CTA section gradient that adapts to the current theme
    ctaGradient: "bg-gradient-to-br from-primary to-primary/80",

    // Card hover effect that adapts to the current theme
    cardHoverEffect: "hover:border-primary/20 hover:shadow-md hover:shadow-primary/5",

    // Badge background that adapts to the current theme
    badgeBg: "bg-primary/10 text-primary",

    // Icon container that adapts to the current theme
    iconContainer: "bg-primary/10 text-primary",
  }
}

// Helper function to get theme-based classes
export function getThemeClasses() {
  return {
    // Primary button
    primaryButton: "bg-primary hover:bg-primary/90 text-primary-foreground",

    // Secondary button
    secondaryButton: "bg-secondary hover:bg-secondary/80 text-secondary-foreground",

    // Outline button with theme-colored hover
    outlineButton: "border border-input hover:bg-primary/10 hover:text-primary",

    // Link style
    link: "text-primary hover:text-primary/80 hover:underline",

    // Badge style
    badge: "bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-xs font-medium",

    // Icon style
    icon: "text-primary",

    // Icon container
    iconContainer: "bg-primary/10 text-primary rounded-full p-2",
  }
}
