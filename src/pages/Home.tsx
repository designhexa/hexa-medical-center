import { HeroScene } from '@/experiences/healthcare/home/HeroScene'
import { WelcomeScene } from '@/experiences/healthcare/home/WelcomeScene'
import { FacilitiesScene } from '@/experiences/healthcare/home/FacilitiesScene'
import { FindCareScene } from '@/experiences/healthcare/home/FindCareScene'
import { JourneyScene } from '@/experiences/healthcare/home/JourneyScene'
import { TechScene } from '@/experiences/healthcare/home/TechScene'
import { SpecialistsScene } from '@/experiences/healthcare/home/SpecialistsScene'
import { HealingGallery } from '@/experiences/healthcare/home/HealingGallery'
import { ClosingScene } from '@/experiences/healthcare/home/ClosingScene'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { usePageMeta } from '@/hooks/usePageMeta'

export default function Home() {
  usePageMeta()
  return (
    <>
      <HeroScene />
      <ErrorBoundary label="Scene gagal dimuat."><WelcomeScene /></ErrorBoundary>
      <FacilitiesScene />
      <FindCareScene />
      <JourneyScene />
      <TechScene />
      <SpecialistsScene />
      <HealingGallery />
      <ClosingScene />
    </>
  )
}
