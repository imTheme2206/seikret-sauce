import { SignInGate } from "@/components/feedback/sign-in-gate";
import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-layout";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import type { LucideIcon } from "lucide-react";

type AccountPageProps = React.PropsWithChildren<{
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  /** What the sign-in gate says the hunter unlocks. */
  gate: { title: string; description: string };
}>;

/**
 * Shell for a page that only exists for a signed-in hunter (their talisman box,
 * their weapon box): header always, then a skeleton, the sign-in gate, or the page.
 */
export const AccountPage = ({
  icon,
  eyebrow,
  title,
  description,
  gate,
  children,
}: AccountPageProps) => {
  const { session, isLoading, signInWithDiscord } = useAuth();

  return (
    <>
      <PageHeader
        icon={icon}
        eyebrow={eyebrow}
        title={title}
        description={description}
      />
      <PageContainer>
        <main className="py-5 md:py-8">
          {isLoading ? (
            <Skeleton className="h-96 rounded-sm" aria-busy="true" />
          ) : session ? (
            children
          ) : (
            <SignInGate
              title={gate.title}
              description={gate.description}
              onSignIn={() => void signInWithDiscord()}
            />
          )}
        </main>
      </PageContainer>
    </>
  );
};
