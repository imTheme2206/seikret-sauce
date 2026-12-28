import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-layout";
import { Crosshair } from "lucide-react";
import { MonsterBrowser } from "../components/monster-browser";
import { useHuntTarget } from "../hooks/use-hunt-target";
import { useMonsterBrowser } from "../hooks/use-monster-browser";

/** `/monsters`: choose a monster and study its part hitzones and weaknesses. */
export const MonstersPage = () => {
  const { target, selectMonster } = useHuntTarget();
  const browser = useMonsterBrowser(target?.monsterId ?? null);

  return (
    <>
      <PageHeader
        icon={Crosshair}
        eyebrow="Hunt intel"
        title="Monster hitzones"
        description="Choose a monster to see how each part takes slash, blunt, pierce, elemental and stun damage, plus base part HP and weaknesses. Your monster is remembered with your working build."
      />
      <PageContainer>
        <main className="py-5 md:py-10">
          <MonsterBrowser state={browser} onMonsterChange={selectMonster} />
        </main>
      </PageContainer>
    </>
  );
};
