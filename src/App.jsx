import { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import ServicesSection from './components/ServicesSection';
import BeforeAfterSection from './components/BeforeAfterSection';
import CasesAndProcessSection from './components/CasesAndProcessSection';
import QuoteSectionAndFooter from './components/QuoteSectionAndFooter';
import EstimateModal from './components/EstimateModal';
import CrmDashboard from './components/CrmDashboard';
import { calculateEstimate } from './utils/calculator';

function isCrmLocation() {
  return (
    window.location.pathname.startsWith('/crm') ||
    window.location.hash.startsWith('#/crm') ||
    window.location.hash === '#crm'
  );
}

export default function App() {
  const [isCrmRoute, setIsCrmRoute] = useState(isCrmLocation);

  const [calcState, setCalcState] = useState({
    segment: 'b2b',
    city: 'kazan',
    b2bObject: 'warehouse',
    b2bArea: '1000-3000',
    b2bUrgency: 'planned',
    homePlace: 'apartment',
    homeArea: '70-120',
    homeClean: 'post-repair',
  });

  const [serviceTab, setServiceTab] = useState('b2b');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const syncRoute = () => setIsCrmRoute(isCrmLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const estimate = useMemo(() => calculateEstimate(calcState), [calcState]);

  const handleCalcChange = (patch) => {
    setCalcState((prev) => {
      const next = { ...prev, ...patch };
      if (patch.segment === 'b2b') {
        setServiceTab('b2b');
      } else if (patch.segment === 'home') {
        setServiceTab('home');
      }
      return next;
    });
  };

  const handleSelectService = (preset) => {
    setCalcState((prev) => ({
      ...prev,
      segment: preset.segment || prev.segment,
      b2bObject: preset.objectType || prev.b2bObject,
      b2bArea: preset.segment === 'b2b' && preset.area ? preset.area : prev.b2bArea,
      b2bUrgency: preset.urgency || prev.b2bUrgency,
      homePlace: preset.placeType || prev.homePlace,
      homeArea: preset.segment === 'home' && preset.area ? preset.area : prev.homeArea,
      homeClean: preset.cleanType || prev.homeClean,
    }));
    setModalOpen(true);
  };

  if (isCrmRoute) {
    return (
      <CrmDashboard
        onBackToSite={() => {
          window.history.pushState({}, '', '/');
          setIsCrmRoute(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#162334]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[10px] focus:bg-[#FFE01B] focus:text-[#162334] focus:font-bold"
      >
        Перейти к основному содержанию
      </a>

      <Header
        cityId={calcState.city}
        onCityChange={(city) => handleCalcChange({ city })}
        onOpenModal={() => setModalOpen(true)}
      />

      <main id="main-content">
        <HeroSection
          calcState={calcState}
          onCalcChange={handleCalcChange}
          estimate={estimate}
          onSubmitCalc={() => setModalOpen(true)}
        />

        <ServicesSection
          activeTab={serviceTab}
          onTabChange={setServiceTab}
          onSelectService={handleSelectService}
        />

        <BeforeAfterSection />

        <CasesAndProcessSection />

        <QuoteSectionAndFooter
          cityId={calcState.city}
          onCityChange={(city) => handleCalcChange({ city })}
          estimate={estimate}
        />
      </main>

      <EstimateModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        estimate={estimate}
      />
    </div>
  );
}
