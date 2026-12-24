import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { SiteLayout } from "./layouts/SiteLayout";

const HomePage = lazy(() => import("./pages/HomePage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage"));
const NotesPage = lazy(() => import("./pages/NotesPage"));
const NoteDetailPage = lazy(() => import("./pages/NoteDetailPage"));
const EssaysPage = lazy(() => import("./pages/EssaysPage"));
const EssayDetailPage = lazy(() => import("./pages/EssayDetailPage"));
const StudioPage = lazy(() => import("./pages/StudioPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:slug" element={<ProjectDetailPage />} />
          <Route path="notes" element={<NotesPage />} />
          <Route path="notes/:slug" element={<NoteDetailPage />} />
          <Route path="essays" element={<EssaysPage />} />
          <Route path="essays/:slug" element={<EssayDetailPage />} />
          <Route path="studio" element={<StudioPage />} />
          <Route path="404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
