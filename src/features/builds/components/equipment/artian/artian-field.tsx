import { Typography } from "@/components/ui/typography";

type ArtianFieldProps = React.PropsWithChildren<{ label: string }>;

/** A labelled control group inside the Artian settings panel. */
export const ArtianField = ({ label, children }: ArtianFieldProps) => (
  <div className="min-w-0 space-y-1.5">
    <Typography
      as="div"
      className="text-[11px] uppercase tracking-widest text-muted-foreground"
    >
      {label}
    </Typography>
    {children}
  </div>
);
