// CHG-0001: Root layout with global providers placeholder
import type { ReactNode } from 'react';
import { AppShell } from '../components/app-shell';
import { FeedbackProvider } from '../components/providers/feedback-provider';
import { I18nProvider } from '../components/providers/i18n-provider';
import { QueryProvider } from '../components/providers/query-provider';
import { ActiveCaseProviderWrapper } from '@/components/providers/active-case-provider-wrapper';
import { RoleProvider } from '../components/providers/role-provider';
import { GuideProvider } from '../components/providers/guide-provider';
import { GuideModal } from '../components/guide/guide-modal';
import { HelpButton } from '../components/guide/help-button';
import { CaseArrivalNotifier } from '../components/cases/case-arrival-notifier';
import { VersionBadge } from '../components/design-system/version-badge';
import './globals.css';

export const metadata = {
  title: 'Coagulation Buddy',
  description: 'Clinical workflow support portal for coagulation decision support.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <I18nProvider>
          <RoleProvider>
            <QueryProvider>
              <ActiveCaseProviderWrapper>
                <FeedbackProvider>
                  <GuideProvider>
                    <AppShell>{children}</AppShell>
                    <GuideModal />
                    <HelpButton />
                    <CaseArrivalNotifier />
                    <VersionBadge />
                  </GuideProvider>
                </FeedbackProvider>
              </ActiveCaseProviderWrapper>
            </QueryProvider>
          </RoleProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
