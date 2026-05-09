import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Auth from "./pages/Auth.tsx";
import Setup from "./pages/Setup.tsx";
import EpisodeIntro from "./pages/EpisodeIntro.tsx";
import PlayEpisode from "./pages/PlayEpisode.tsx";
import Hub from "./pages/Hub.tsx";
import Shop from "./pages/Shop.tsx";
import Ranking from "./pages/Ranking.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/setup" element={<Setup />} />
          <Route path="/hub" element={<Hub />} />
          <Route path="/episode/:id" element={<EpisodeIntro />} />
          <Route path="/play/:id" element={<PlayEpisode />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/ranking" element={<Ranking />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
