import { AccountPage } from "@/components/layout/account-page";
import { useSkillCatalog } from "@/features/skills/skill-catalog";
import { toast } from "@/hooks/use-toast";
import { Sparkles } from "lucide-react";
import { SavedTalismansSection } from "../components/saved-talismans-section";
import { TalismanForm } from "../components/talisman-form";
import { useTalismans } from "../hooks/use-talismans";
import { MAX_TALISMANS_PER_USER, type CreateTalismanInput } from "../types";

/** `/talismans`: forge and manage the signed-in hunter's custom talismans. */
export const TalismansPage = () => {
  const { catalog, isLoading: isLoadingSkills } = useSkillCatalog();
  const talismans = useTalismans();

  // Failures propagate to the form, which shows them inline and keeps the input.
  const handleCreate = async (input: CreateTalismanInput) => {
    await talismans.create(input);
    toast({
      variant: "success",
      title: "Talisman forged",
      description: `${input.name} is ready for your loadouts.`,
    });
  };

  return (
    <AccountPage
      icon={Sparkles}
      eyebrow="Custom equipment"
      title="Talismans"
      description="Forge the talismans you own so the optimizer and the set builder can equip them."
      gate={{
        title: "Your talisman box is sealed",
        description:
          "Sign in with Discord to forge custom talismans and use them in your saved loadouts.",
      }}
    >
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(360px,420px)_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-6">
          <TalismanForm
            catalog={catalog}
            isLoadingSkills={isLoadingSkills}
            isAtLimit={talismans.talismans.length >= MAX_TALISMANS_PER_USER}
            onCreate={handleCreate}
          />
        </aside>
        <SavedTalismansSection talismans={talismans} catalog={catalog} />
      </div>
    </AccountPage>
  );
};
