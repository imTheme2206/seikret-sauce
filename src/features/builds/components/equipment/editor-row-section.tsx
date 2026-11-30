import { Typography } from "@/components/ui/typography";

type EditorRowSectionProps = React.PropsWithChildren<{
  /** Accessible name, specific to the row, e.g. "Head decoration slots". */
  label: string;
  title: string;
  className?: string;
}>;

/** A titled block inside the detail half of an editor row. */
export const EditorRowSection = ({
  label,
  title,
  className,
  children,
}: EditorRowSectionProps) => (
  <section aria-label={label} className={className}>
    <Typography
      as="h3"
      className="mb-2.5 text-sm font-semibold text-foreground"
    >
      {title}
    </Typography>
    {children}
  </section>
);
