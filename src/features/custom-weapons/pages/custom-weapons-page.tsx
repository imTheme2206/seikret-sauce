import { AccountPage } from "@/components/layout/account-page";
import { useWeaponCatalog } from "@/features/builds/hooks/use-catalog";
import { Swords } from "lucide-react";
import { useState } from "react";
import { ForgeWeaponDialog } from "../components/forge-weapon-dialog";
import { SavedWeaponsSection } from "../components/saved-weapons-section";
import { useCustomWeapons } from "../hooks/use-custom-weapons";
import { useForgeWeapon } from "../hooks/use-forge-weapon";
import { MAX_CUSTOM_WEAPONS_PER_USER } from "../types";

/** `/custom-weapons`: forge and manage saved Artian / Gogma Artian rolls. */
export const CustomWeaponsPage = () => {
  const catalog = useWeaponCatalog();
  const saved = useCustomWeapons();
  const [isForgeOpen, setIsForgeOpen] = useState(false);
  const isAtLimit = saved.weapons.length >= MAX_CUSTOM_WEAPONS_PER_USER;
  const forge = useForgeWeapon({
    catalog,
    isAtLimit,
    create: saved.create,
    onCreated: () => setIsForgeOpen(false),
  });
  const canForge =
    !isAtLimit &&
    !saved.isLoading &&
    !saved.error &&
    !catalog.isLoading &&
    !catalog.error;

  return (
    <AccountPage
      icon={Swords}
      eyebrow="Custom equipment"
      title="Artian Weapons"
      description="Save your Artian and Gogma Artian rolls once, then equip them in any build."
      gate={{
        title: "Your weapon forge is sealed",
        description:
          "Sign in with Discord to save custom Artian and Gogma Artian rolls for your builds.",
      }}
    >
      <SavedWeaponsSection
        catalog={catalog}
        saved={saved}
        canForge={canForge}
        onForge={() => setIsForgeOpen(true)}
      />
      <ForgeWeaponDialog
        open={isForgeOpen}
        onOpenChange={setIsForgeOpen}
        forge={forge}
        setBonusOptions={catalog.skillCatalog?.bonuses.set ?? []}
        groupBonusOptions={catalog.skillCatalog?.bonuses.group ?? []}
      />
    </AccountPage>
  );
};
