import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-layout";
import { FileQuestion, Hammer } from "lucide-react";
import { ScreenError, ScreenLoader } from "@/components/feedback/screen-states";
import { EditorDialogs } from "../components/editor/editor-dialogs";
import { EquipmentSection } from "../components/editor/equipment-section";
import { IdentityPanel } from "../components/editor/identity-panel";
import { MobileBuildSummary } from "../components/editor/mobile-build-summary";
import { MobileSaveBar, SavePanel } from "../components/editor/save-controls";
import { DamageDialog } from "@/features/damage/components/damage-dialog";
import { LiveEfrLine } from "@/features/damage/components/live-efr-line";
import { HunterStatusPanel } from "../components/status/hunter-status-panel";
import { useBuildEditor } from "../hooks/editor/use-build-editor";
import { useDamageSettings } from "@/features/damage/hooks/use-damage-settings";
import { useEditorSave } from "../hooks/editor/use-editor-save";

type BuildEditorPageProps = {
  buildId?: string;
};

/** `/builds/new` and `/builds/$buildId/edit`. */
export const BuildEditorPage = ({ buildId }: BuildEditorPageProps) => {
  const controller = useBuildEditor(buildId);
  const { save, nameInputRef, equipmentErrorRef } = useEditorSave(controller);
  const damageSettings = useDamageSettings();
  const weapon = controller.weaponRow.weapon;
  // Only an equipped weapon has damage; the line opens the full simulation.
  const liveDamage = weapon && (
    <DamageDialog
      weapon={weapon}
      skills={controller.hunterStatus.skills}
      subject={controller.draft.name.trim() || "Unsaved loadout"}
      settings={damageSettings}
      trigger={
        <LiveEfrLine
          weapon={weapon}
          skills={controller.hunterStatus.skills}
          settings={damageSettings}
        />
      }
    />
  );

  if (controller.isLoadingBuild) return <ScreenLoader />;
  if (controller.loadError) {
    return (
      <ScreenError
        icon={FileQuestion}
        title="Could not open this equipment record"
        body="The saved build or equipment catalog is unavailable. Try again later."
      />
    );
  }

  return (
    <div className="bg-background">
      <PageHeader
        icon={Hammer}
        eyebrow={controller.isEditing ? "Reforge equipment" : "Equipment forge"}
        title={controller.isEditing ? "Reforge loadout" : "Forge new loadout"}
        description="Equip a piece per slot, socket decorations, then save the record to your equipment box."
      />

      <PageContainer>
        <main className="grid gap-5 py-4 pb-28 lg:grid-cols-[minmax(0,1.3fr)_minmax(340px,.7fr)] lg:py-7">
          <div className="min-w-0 space-y-5">
            <IdentityPanel
              controller={controller}
              nameInputRef={nameInputRef}
            />
            <MobileBuildSummary
              controller={controller}
              highlight={liveDamage}
            />
            <EquipmentSection
              controller={controller}
              errorRef={equipmentErrorRef}
            />
          </div>

          <aside className="hidden h-fit space-y-4 lg:sticky lg:top-4 lg:block">
            <SavePanel controller={controller} onSave={save} />
            <HunterStatusPanel
              status={controller.hunterStatus}
              subtitle="Live equipment totals"
              weapon={controller.weaponRow.weapon}
              highlight={liveDamage}
            />
          </aside>
        </main>
      </PageContainer>

      <MobileSaveBar controller={controller} onSave={save} />
      <EditorDialogs controller={controller} />
    </div>
  );
};
