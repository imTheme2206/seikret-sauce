import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-layout";
import { Crosshair } from "lucide-react";
import { MonsterBrowser } from "../components/monster-browser";
import { useHuntTarget } from "../hooks/use-hunt-target";
import { useMonsterBrowser } from "../hooks/use-monster-browser";

const COPY = {
  emptyTitle: "No target chosen",
  emptyDescription: "Pick a monster above to see its hitzones and weaknesses.",
  hitzoneDescription:
    "Damage multipliers per part (0 to 1). Target a part to remember it for damage calculations.",
};

/** `/monsters`: pick a target monster and study its part hitzones and weaknesses. */
export const MonstersPage = () => {
  const { target, selectMonster, selectPart } = useHuntTarget();
  const browser = useMonsterBrowser(target?.monsterId ?? null);

  return (
    <>
      <PageHeader
        icon={Crosshair}
        eyebrow="Hunt intel"
        title="Monster hitzones"
        description="Choose a target to see how each part takes slash, blunt, pierce, elemental and stun damage, plus part HP and weaknesses. Your target is remembered with your working build."
      />
      <PageContainer>
        <main className="py-5 md:py-10">
          <MonsterBrowser
            state={browser}
            onMonsterChange={selectMonster}
            selectedPartId={target?.partId ?? null}
            onSelectPart={selectPart}
            copy={COPY}
          />
        </main>
      </PageContainer>
    </>
  );
};
