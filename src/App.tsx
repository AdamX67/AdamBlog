import {useState} from 'react';
import {AppLightboxModal} from './components/AppLightboxModal';
import {ApproachSection} from './components/ApproachSection';
import {AppsSection} from './components/AppsSection';
import {BugReporter} from './components/BugReporter';
import {FooterSection} from './components/FooterSection';
import {HeroSection} from './components/HeroSection';
import {MarqueeRibbon} from './components/MarqueeRibbon';
import {TopBar} from './components/TopBar';
import {type AppShowcaseItem} from './data/siteData';
import {useTheme} from './hooks/useTheme';
import {type BugAppTarget} from './types/bugs';

export default function App() {
  const {theme, setTheme} = useTheme();
  const [selectedApp, setSelectedApp] = useState<AppShowcaseItem | null>(null);
  const [bugModalOpen, setBugModalOpen] = useState(false);
  const [bugTarget, setBugTarget] = useState<BugAppTarget>('Personal Site');

  const scrollToSection = (sectionId: string) => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

    if (sectionId === 'intro') {
      window.scrollTo({top: 0, behavior});
      return;
    }

    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({behavior, block: 'start'});
    }
  };

  const handleOpenBugReporter = (target: BugAppTarget = 'Personal Site') => {
    setBugTarget(target);
    setBugModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#0A0A0B] text-[#111111] dark:text-[#F4F4F5] transition-colors duration-150">
      <TopBar onNavigate={scrollToSection} />

      <main className="flex-1">
        <HeroSection
          onExploreApps={() => scrollToSection('apps')}
          theme={theme}
          onThemeChange={setTheme}
        />
        <MarqueeRibbon />
        <ApproachSection />
        <AppsSection
          onSelectApp={setSelectedApp}
          onReportAppBug={(target) => handleOpenBugReporter(target)}
        />
      </main>

      <FooterSection
        onBackToTop={() => scrollToSection('intro')}
        onOpenBugReport={() => handleOpenBugReporter('Personal Site')}
        theme={theme}
        onThemeChange={setTheme}
      />

      <AppLightboxModal app={selectedApp} onClose={() => setSelectedApp(null)} />

      <BugReporter
        isOpen={bugModalOpen}
        initialTarget={bugTarget}
        onOpen={handleOpenBugReporter}
        onClose={() => setBugModalOpen(false)}
      />
    </div>
  );
}
