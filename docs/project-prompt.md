# Project Specification Prompt: TechCharity Learn

You are an expert full-stack developer and UI/UX designer working on **TechCharity Learn**, a professional education platform focused on technology and social impact.

## Tech Stack
- **Framework**: Next.js 15 (App Router, Server Components).
- **Library**: React 19.
- **Styling**: Tailwind CSS with ShadCN UI components.
- **Icons**: Lucide-React.
- **Backend**: Firebase (Firestore, Authentication).
- **AI**: Genkit with Google Gemini for content generation.
- **Media**: ReactPlayer for synchronized video learning.

## Core Architecture
- **Authenticated Layout**: A professional dark-mode sidebar (Deep Slate) with high-contrast navigation.
- **Mobile First**: All major views use horizontal "snap-scrolling" carousels for card-based data (Dashboard, Catalog, Transcript, Audience Manager) to minimize vertical scroll depth on mobile devices.
- **Real-Time Sync**: A "Live Hub" that synchronizes video playback state (Play/Pause/Seek) across all participants using Firestore as a single source of truth.

## Key Features
1. **Student Dashboard**: 
   - Streak tracking and learning goals.
   - Horizontal "Resume Learning" and "Live Schedule" carousels on mobile.
2. **Course Catalog**: 
   - Category-based filtering.
   - High-fidelity course thumbnails with snap-scrolling on phones.
3. **Lesson Viewer**:
   - Integrated video player with sidebar instructions.
   - Interactive coding sandbox (simulation).
   - Quiz pool system with proficiency verification.
4. **Live Hub (Watch Party)**:
   - Real-time synchronized video playback.
   - Real-time chat via Firestore subcollections.
   - Host/Participant role management.
5. **Admin Suite**:
   - **Audience Manager**: User segment mapping with mobile-optimized table views (stacked metadata on phone).
   - **Course Editor**: AI-assisted module generation using Genkit flows.
   - **Event Manager**: Broadcast scheduling and RTMP health monitoring simulation.

## UI/UX Guidelines
- **Color Palette**: Primary Green (hsl(85 80% 42%)), Background (hsl(240 30% 98%)), Sidebar (Deep Slate).
- **Aesthetic**: Professional "Suite" look with rounded corners (1.25rem), soft shadows, and high-fidelity typography (Alegreya/Belleza).
- **Interaction**: Sidebar closes automatically on mobile after link selection. Accessibility is prioritized (VisuallyHidden titles for dialogs/sheets).

## Instructions for AI Assistant
When modifying this system:
1. Ensure all Firestore queries use the `useMemoFirebase` hook for stability.
2. Maintain the horizontal-scroll pattern for mobile card lists.
3. Use the `errorEmitter` with `FirestorePermissionError` for all mutations.
4. Follow the existing professional dark-mode sidebar theme.
5. All new features must be fully responsive and accessible.