import { useBuildsHub, type BuildsView } from "../../hooks/use-builds-hub";
import { MyBuilds } from "./my-builds";
import { SharedBuilds } from "./shared-builds";

type BuildsHubProps = {
  view?: BuildsView;
  /** Resolve and display each build's equipment and calculated skills. */
  showFullSets?: boolean;
};

/** Reusable build feeds for route pages and embedded feature surfaces. */
export const BuildsHub = ({
  view = "mine",
  showFullSets = false,
}: BuildsHubProps) => {
  const controller = useBuildsHub(view);

  return view === "mine" ? (
    <MyBuilds controller={controller} />
  ) : (
    <SharedBuilds controller={controller} showFullSets={showFullSets} />
  );
};
